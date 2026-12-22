/**
 * Handles secure Stripe operations and subscription
 * management for the SafeBite application.
 */

//Load private environment variables.
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const Stripe = require('stripe');
// Generates unique identifiers for Checkout requests.
const { randomUUID } = require('node:crypto');

// Imports the Firebase Admin SDK modules.
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

// Loads the private Firebase service account credentials.
const serviceAccount = require('./serviceAccountKey.json');

// Initialises Firebase Admin SDK.
const firebaseApp = initializeApp({
    credential: cert(serviceAccount)
});

// Provides server-side access to Firebase Authentication.
const adminAuth = getAuth(firebaseApp);

// Provides server-side access to Firestore.
const db = getFirestore(firebaseApp);

//Ensure the required environment variables exist.
if (!process.env.STRIPE_SECRET_KEY || !process.env.STRIPE_PRICE_ID) {
    throw new Error('Missing Stripe environment variables.');
}

//Prevent accidental use of live Stripe payments.
if (!process.env.STRIPE_SECRET_KEY.startsWith('sk_test_')) {
    throw new Error('A Stripe test secret key is required.');
}

//Initialise the Express application.
const app = express();

//Initialise the Stripe client.
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

//track users who currently have a Checkout request in progress.
const checkoutRequests = new Set();

//Track pending subscription synchronisation requests per user.
const subscriptionSyncQueue = new Map();

//Define the backend server port.
const PORT = process.env.PORT || 3000;

// Defines the frontend URL for Stripe Checkout redirects.
const FRONTEND_URL = process.env.FRONTEND_URL;

// Only accept a local Expo return address from the development proxy.
function returnBase(req) {
    const address = req.get('x-safebite-expo');
    if (!address || process.env.NODE_ENV === 'production' ||
        req.socket.remoteAddress !== '127.0.0.1') return FRONTEND_URL;

    const match = /^(\d+\.\d+\.\d+\.\d+):(\d{1,5})$/.exec(address);
    if (!match || Number(match[2]) > 65535) return FRONTEND_URL;
    const local = Object.values(require('node:os').networkInterfaces()).flat()
        .some(entry => entry.address === match[1] && !entry.internal);
    return local ? `http://${address}/safebite-dev` : FRONTEND_URL;
}

//Retrieve the private Stripe webhook signing secret
const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET;

//Ensure that the webhook signing secret is configured
if (!STRIPE_WEBHOOK_SECRET) {
    throw new Error('Missing Stripe webhook signing secret.');
}

// Ensures that the frontend URL has been configured.
if (!FRONTEND_URL) {
    throw new Error('Missing frontend URL.');
}

//Allow requests from the local Expo web application.
app.use(cors({
    origin: 'http://localhost:8081'
}));

/**
 * Receives and verifies webhook events sent by Stripe.
 */
app.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    async (req, res) => {

        //Retrieve the Stripe signature from the request headers
        const signature = req.headers['stripe-signature'];

        let event;

        try {

            //Verify the authenticity of the incoming Stripe event.
            event = stripe.webhooks.constructEvent(
                req.body,
                signature,
                STRIPE_WEBHOOK_SECRET
            );
        } catch (error) {

            //Reject events with invalid signatures.
            console.error(
                'Webhook verification failed:',
                error.message
            );

            return res.status(400).json({
                error: 'Invalid webhook signature.'
            });
        }

        //Log the verified event type for testing
        console.log('Verified Stripe event:', event.type);

        try {

            //Process supported Stripe subscription events.
            switch (event.type) {
                case 'checkout.session.completed':
                    // Processes completed Checkout sessions.
                    await handleCompletedCheckout(event.data.object);
                    break;
                case 'customer.subscription.created':
                case 'customer.subscription.updated':
                case 'customer.subscription.deleted':

                    //Sync the latest subscription status.
                    await syncSubscription(event.data.object.id);
                    break;

                default:

                    //Other verified events require no action yet.
                    console.log('No action required:', event.type);
            }

            //Acknowledge successful event processing.
            return res.status(200).json({
                received: true
            });

        } catch (error) {

            //Log processing errors and allows Stripe to retry.
            console.error('Webhook processing failed:', error.message);

            return res.status(500).json({
                error: 'Webhook processing failed.'
            });
        }
    }
);

//Allows the serve to process JSON requests.
app.use(express.json());

// Checks whether the backend server is running.
app.get('/health', (req, res) => {
    res.json({
        status: 'success',
        message: 'SafeBite backend is running.'
    });
});

/**
 * Verifies the Firebase authentication token
 * before allowing access to protected endpoints.
 */
async function authenticateUser(req, res, next) {

    // Retrieves the authentication header.
    const authHeader = req.headers.authorization;

    // Ensures that a Bearer token is provided.
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
            error: 'Authentication required.'
        });
    }

    // Extracts the Firebase ID token.
    const token = authHeader.slice(7);

    try {

        // Verifies the token and checks whether it has been revoked.
        const decodedToken = await adminAuth.verifyIdToken(
            token,
            true
        );

        // Makes the authenticated user available to the endpoint.
        req.user = decodedToken;

        next();

    } catch (error) {

        // Rejects invalid, expired or revoked authentication tokens.
        return res.status(401).json({
            error: 'Invalid or expired authentication token.'
        });

    }
}

/**
 * Queues subscription synchronisation requests to prevent
 * simultaneous updates for the same SafeBite user.
 */
async function syncSubscription(subscriptionId) {

    //Retriev the subscription to identify the associated user
    const subscription = await stripe.subscriptions.retrieve(
        subscriptionId
    );

    const userId = subscription.metadata?.firebaseUid;

    //Ignore unrelated subscriptions and live payments
    if (!userId || subscription.livemode) {
        return;
    }

    //Retrieve the previous synchronisation request
    const previousSync =
        subscriptionSyncQueue.get(userId) || Promise.resolve();

    //Wait for the previous request before starting another.
    const currentSync = previousSync
        .catch(() => {
            // Allows subsequent requests to proceed after a failure.
        })
        .then(() => performSubscriptionSync(subscriptionId));

    //Store the latest pending synchronisation request
    subscriptionSyncQueue.set(userId, currentSync);

    try {

        //Wait for the current synchronisation to finish
        await currentSync;

    } finally {

        //Remove the queue entry only if no newer request exists.
        if (subscriptionSyncQueue.get(userId) === currentSync) {
            subscriptionSyncQueue.delete(userId);
        }
    }
}

/**
 * Synchronises the user's current Stripe subscriptions
 * with their SafeBite subscription status.
 */
async function performSubscriptionSync(subscriptionId) {

    // Retrieves the subscription associated with the webhook.
    const subscription = await stripe.subscriptions.retrieve(
        subscriptionId
    );

    // Retrieves the associated Firebase user ID.
    const userId = subscription.metadata?.firebaseUid;

    // Ignores unrelated subscriptions and live payments.
    if (!userId || subscription.livemode) {
        return;
    }

    // References the user's profile and private billing document.
    const userRef = db.collection('users').doc(userId);
    const billingRef = db.collection('billing').doc(userId);

    // Retrieves the user's saved information.
    const userDoc = await userRef.get();
    const billingDoc = await billingRef.get();

    // Ensures that both documents exist.
    if (!userDoc.exists || !billingDoc.exists) {
        return;
    }

    const billingData = billingDoc.data();

    // Verifies that the subscription belongs to the stored customer.
    if (billingData.stripeCustomerId !== subscription.customer) {
        console.log('Stripe customer mismatch. Skipping.');
        return;
    }

    // Retrieves the customer's currently active subscriptions.
    const subscriptions = await stripe.subscriptions.list({
        customer: billingData.stripeCustomerId,
        status: 'active',
        limit: 100
    });

    // Finds an active subscription belonging to the SafeBite+ plan.
    const activeSubscription = subscriptions.data.find(
        item =>
            !item.livemode &&
            item.metadata?.firebaseUid === userId &&
            item.items.data.some(
                product =>
                    product.price.id === process.env.STRIPE_PRICE_ID
            )
    );

    // Avoids deactivating access when the results are incomplete.
    if (!activeSubscription && subscriptions.has_more) {
        throw new Error('Subscription results require pagination.');
    }

    // Determines whether premium access should be enabled.
    const subscriptionStatus = activeSubscription
        ? 'active'
        : 'inactive';

    // Updates both Firestore documents together.
    const batch = db.batch();

    // Updates the subscription status available to the application.
    batch.update(userRef, {
        subscriptionStatus: subscriptionStatus,
        updatedAt: FieldValue.serverTimestamp()
    });

    // Stores private subscription information.
    batch.set(
        billingRef,
        {
            stripeSubscriptionId: activeSubscription
                ? activeSubscription.id
                : null,
            subscriptionStatus: subscriptionStatus,
            updatedAt: FieldValue.serverTimestamp()
        },
        {
            merge: true
        }
    );

    // Commits both updates atomically.
    await batch.commit();

    console.log('Subscription synchronised:', subscriptionStatus);
}

/**
 * Tests whether the backend can identify an authenticated SafeBite user.
 */
app.get('/auth-test', authenticateUser, (req, res) => {

    res.json({
        status: 'success',
        message: 'Authentication successful.',
        uid: req.user.uid
    });

});

/**
 * Creates a Stripe Checkout session for an authenticated
 * user purchasing the SafeBite+ monthly subscription.
 */
app.post('/create-checkout-session', authenticateUser, async (req, res) => {

    //Retrieve the authenticated user's Firebase ID
    const userId = req.user.uid;

    //Prevent simultaneous Checkout requests from the same user
    if (checkoutRequests.has(userId)) {
        return res.status(409).json({
            error: 'A checkout request is already in progress.'
        });
    }

    //Lock Checkout requests for this user
    checkoutRequests.add(userId);

    try {

        // Retrieves the user's saved Firestore profile.
        const userDoc = await db.collection('users').doc(userId).get();

        // Ensures that the user profile exists.
        if (!userDoc.exists) {
            return res.status(404).json({
                error: 'User profile not found.'
            });
        }

        // Retrieves the user's profile information.
        const userProfile = userDoc.data();

        // Prevents users with an active subscription from upgrading again.
        if (userProfile.subscriptionStatus === 'active') {
            return res.status(409).json({
                error: 'You already have an active subscription.'
            });
        }

        //Retrieve or create the user's Stripe customer.
        const customerId = await getOrCreateStripeCustomer(
            userId,
            req.user.email
        );

        //Retrieve the customer's existing Stripe subscriptions
        const subscriptions = await stripe.subscriptions.list({
            customer: customerId,
            status: 'all',
            limit: 100
        });

        //Check whether an existing subscription has not ended
        const existingSubscription = subscriptions.data.find(
            subscription =>
                subscription.status !== 'canceled' &&
                subscription.status !== 'incomplete_expired'
        );

        //Prevent the creation of another subscription
        if (existingSubscription) {
            return res.status(409).json({
                error: 'You already have an existing subscription.'
            });
        }

        //Retriev the customer's open Checkout sessions.
        const openSessions = await stripe.checkout.sessions.list({
            customer: customerId,
            status: 'open',
            limit: 100
        });
        // Retrieves all matching SafeBite Checkout sessions.
        const matchingSessions = openSessions.data.filter(
            session =>
                session.mode === 'subscription' &&
                session.metadata?.firebaseUid === userId &&
                session.url
        );

        // Sorts sessions from newest to oldest.
        matchingSessions.sort((a, b) => b.created - a.created);

        //Retain the most recently created Checkout session.
        const existingSession = matchingSessions[0];

        //Retrieve any aditional duplicate sessions
        const duplicateSessions = matchingSessions.slice(1);

        //Expire unnecessary Checkout sessions
        for (const duplicateSession of duplicateSessions) {

            await stripe.checkout.sessions.expire(
                duplicateSession.id
            );

            console.log('Duplicate Checkout session expired.');
        }

        // Reuses an existing Checkout session.
        if (existingSession) {

            // Retrieves the reservation associated with the Stripe session.
            const existingReservationId =
                existingSession.metadata?.checkoutReservationId;

            //Retrieve the user's private billing information.
            const billingDoc = await db.collection('billing').doc(userId).get();
            const billingData = billingDoc.data();

            //Recover the session if it belongs to the current reservation.
            if (
                existingReservationId &&
                billingData?.checkoutReservationId === existingReservationId
            ) {

                await saveCheckoutSession(
                    userId,
                    existingReservationId,
                    existingSession
                );

                console.log('Checkout reservation recovered.');
            }

            console.log('Reusing existing Checkout session.');

            return res.json({
                url: existingSession.url
            });
        }

        // Logs when a new Checkout session is required.
        console.log('Creating new Checkout session.');

        //Validate any previously stored Checkout reservation
        await validateCheckoutReservation(userId);

        //Retrieve a persistent reservation for this Checkout attempt
        const reservationId = await getCheckoutReservation(userId);

        //Log the number of open sessions for testing
        console.log('Open Checkout sessions:', openSessions.data.length);
        //Create a Stripe Checkout session
        const session = await stripe.checkout.sessions.create({

            //Configure Checkout for recurring payments
            mode: 'subscription',

            //Associate Checkout session with the Firebase user
            client_reference_id: userId,

            // Associate Checkout with the existing Stripe customer
            customer: customerId,

            //Define the subscription being purchased.
            line_items: [
                {
                    price: process.env.STRIPE_PRICE_ID,
                    quantity: 1
                }
            ],

            //Associate the Checkout session with the user
            metadata: {
                firebaseUid: userId,
                checkoutReservationId: reservationId
            },
            //Associat the resulting Stripe subscription with the user
            subscription_data: {
                metadata: {
                    firebaseUid: userId
                }
            },

            //Redirect the user after successful checkout
            success_url:
                `${returnBase(req)}/subscription?checkout=success&session_id={CHECKOUT_SESSION_ID}`,

            // Redirects the user if checkout is cancelled.
            cancel_url:
                `${returnBase(req)}/subscription?checkout=cancelled`

        }, {
            //Prevent repeated requests for the same Checkout attempt from creating multiple Stripe sessions.
            idempotencyKey: `safebite-checkout-${reservationId}`
        });

        // Associates the created Stripe session with its reservation.
        await saveCheckoutSession(
            userId,
            reservationId,
            session
        );

        //Prevent returning an expired or completed Checkout sessio
        if (session.status !== 'open' || !session.url) {

            return res.status(409).json({
                error: 'This Checkout session is no longer available. Please try again.'
            });
        }

        // Confirms that the Checkout session has been stored.
        console.log('Checkout reservation saved successfully.');

        // Returns the secure Stripe Checkout URL.
        return res.json({
            url: session.url
        });

    } catch (error) {

        // Logs backend errors without exposing them to the client.
        console.error('Checkout session creation failed:', error.message);

        return res.status(500).json({
            error: 'Unable to create checkout session.'
        });

    } finally {

        // Releases the lock after success or failure.
        checkoutRequests.delete(userId);

    }
});

/**
 * Creates a secure Stripe Customer Portal session
 * for an authenticated SafeBite user.
 */
app.post('/create-portal-session', authenticateUser, async (req, res) => {

    //Retrieve the authenticated user's Firebase ID
    const userId = req.user.uid;

    try {

        //Retrieve the user's private billing info
        const billingDoc = await db
            .collection('billing')
            .doc(userId)
            .get();

        //Ensures that billing info exists
        if (!billingDoc.exists) {
            return res.status(404).json({
                error: 'Billing information not found.'
            });
        }

        const billingData = billingDoc.data();

        //Retrieve the user's associated Stripe customer ID
        const customerId = billingData.stripeCustomerId;

        //Ensure that a Stripe customer exists
        if (!customerId) {
            return res.status(404).json({
                error: 'Stripe customer not found.'
            });
        }

        //Retrieve the customer from Stripe
        const customer = await stripe.customers.retrieve(
            customerId
        );

        //Verify that the customer belongs to the authenticated user.
        if (
            customer.deleted ||
            customer.livemode ||
            customer.metadata?.firebaseUid !== userId
        ) {
            return res.status(403).json({
                error: 'Unable to verify billing account.'
            });
        }

        //Create  secure Customer Portal session
        const session = await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: `${returnBase(req)}/subscription`
        });

        //Return the Customer Portal URL to the application.
        return res.json({
            url: session.url
        });

    } catch (error) {

        //Log backend errors without exposing sensitive information.
        console.error(
            'Customer Portal creation failed:',
            error.message
        );

        return res.status(500).json({
            error: 'Unable to open subscription management.'
        });
    }
});

/**
 * Refreshes the user's subscription status directly from Stripe.
 */
app.post('/refresh-subscription', authenticateUser, async (req, res) => {

    const userId = req.user.uid;

    try {
        //Retrieve the user's private billing info
        const billingDoc = await db.collection('billing').doc(userId).get();
        const customerId = billingDoc.data()?.stripeCustomerId;

        //User without a Stripe customer have no subscription to refresh
        if (!customerId) {
            return res.json({ success: true });
        }

        //Retrieve subscriptions associated with the customer
        const subscriptions = await stripe.subscriptions.list({
            customer: customerId,
            status: 'all',
            limit: 100
        });

        //Find a subscription belonging to the authenticated user
        const subscription = subscriptions.data.find(
            item =>
                !item.livemode &&
                item.metadata?.firebaseUid === userId &&
                item.items.data.some(
                    product => product.price.id === process.env.STRIPE_PRICE_ID
                )
        );

        //Reuse the existing subscription synchronisation function.
        if (subscription) {
            await syncSubscription(subscription.id);
        } else {
            return res.status(409).json({
                error: 'Unable to verify subscription history.'
            });
        }

        return res.json({ success: true });

    } catch (error) {

        console.error('Subscription refresh failed:', error.message);

        return res.status(500).json({
            error: 'Unable to refresh subscription status.'
        });
    }
});

/**
* Creates or retrieves a persistent Checkout reservation
* for the authenticated SafeBite user.
*/
async function getCheckoutReservation(userId) {
    //Reference the user's private billing document.
    const billingRef = db.collection('billing').doc(userId);

    //Use a transaction to prevent conflicting reservations.
    return db.runTransaction(async transaction => {

        const billingDoc = await transaction.get(billingRef);
        const billingData = billingDoc.data();

        //Reuse an existing pending reservation
        if (billingData?.checkoutReservationId) {
            return billingData.checkoutReservationId;
        }

        //Generate a unique reservation identifier
        const reservationId = randomUUID();

        //Store the reservation in Firestore
        transaction.set(
            billingRef,
            {
                checkoutReservationId: reservationId,
                updatedAt: FieldValue.serverTimestamp()
            },
            {
                merge: true
            }
        );

        return reservationId;
    });
}

/**
 * Associates a Stripe Checkout session with its
 * persistent Firestore reservation.
 */
async function saveCheckoutSession(userId, reservationId, session) {

    //Reference the user's private billing document.
    const billingRef = db.collection('billing').doc(userId);

    //Prevent an outdated request from overwriting a newer reservation.
    await db.runTransaction(async transaction => {

        const billingDoc = await transaction.get(billingRef);
        const billingData = billingDoc.data();

        //Ensure that the reservation is still valid
        if (billingData?.checkoutReservationId !== reservationId) {
            throw new Error('Checkout reservation no longer matches.');
        }

        //Store the Stripe Checkout session information
        transaction.set(
            billingRef,
            {
                checkoutSessionId: session.id,
                checkoutSessionStatus: session.status,
                checkoutSessionExpiresAt: session.expires_at,
                updatedAt: FieldValue.serverTimestamp()
            },
            {
                merge: true
            }
        );
    });
}

/**
 * Clears a Checkout reservation when its associated
 * Stripe session has ended.
 */
async function clearCheckoutReservation(userId, reservationId) {

    //Ref the user's private billing document
    const billingRef = db.collection('billing').doc(userId);

    await db.runTransaction(async transaction => {

        const billingDoc = await transaction.get(billingRef);
        const billingData = billingDoc.data();

        //Prevet an older request from clearing a newer reservation.
        if (billingData?.checkoutReservationId !== reservationId) {
            return;
        }

        //Remove the completed or expired reservation information.
        transaction.update(billingRef, {
            checkoutReservationId: FieldValue.delete(),
            checkoutSessionId: FieldValue.delete(),
            checkoutSessionStatus: FieldValue.delete(),
            checkoutSessionExpiresAt: FieldValue.delete(),
            updatedAt: FieldValue.serverTimestamp()
        });
    });

    console.log('Checkout reservation cleanup processed.');
}

/**
 * Checks whether a saved Checkout reservation
 * is still associated with a valid Stripe session.
 */
async function validateCheckoutReservation(userId) {

    // Retrieves the user's private billing information.
    const billingRef = db.collection('billing').doc(userId);
    const billingDoc = await billingRef.get();
    const billingData = billingDoc.data();

    //No saved reservation requires validation.
    if (!billingData?.checkoutReservationId) {
        return;
    }

    //Retain interrupted reservations for recovery.
    if (!billingData.checkoutSessionId) {
        return;
    }

    //Retrieve the latest Checkout session information from Stripe.
    const session = await stripe.checkout.sessions.retrieve(
        billingData.checkoutSessionId
    );

    //Clear reservations associated with expired sessions
    if (session.status === 'expired') {

        await clearCheckoutReservation(
            userId,
            billingData.checkoutReservationId
        );
    }

    //Recover completed Checkout sessions when a webhook was missed
    if (session.status === 'complete') {

        //Verifies that the session belongs to the saved billing account
        if (
            session.customer !== billingData.stripeCustomerId ||
            session.metadata?.firebaseUid !== userId ||
            session.metadata?.checkoutReservationId !== billingData.checkoutReservationId ||
            session.livemode ||
            session.mode !== 'subscription' ||
            !session.subscription
        ) {
            throw new Error('Invalid Checkout reservation.');
        }

        //Sync the latest subscription status
        await syncSubscription(session.subscription);

        //Remove the completed reservation
        await clearCheckoutReservation(
            userId,
            billingData.checkoutReservationId
        );

        // Prevents another purchase if an existing subscription remains.
        const subscriptions = await stripe.subscriptions.list({
            customer: billingData.stripeCustomerId,
            status: 'all',
            limit: 100
        });

        if (
            subscriptions.has_more ||
            subscriptions.data.some(subscription =>
                subscription.status !== 'canceled' &&
                subscription.status !== 'incomplete_expired'
            )
        ) {
            throw new Error('An existing subscription requires attention.');
        }
    }
}

/**
 * Clears the reservation associated with a completed
 * Stripe Checkout session.
 */
async function handleCompletedCheckout(session) {

    // Retrieves the user and reservation identifiers.
    const userId = session.metadata?.firebaseUid;
    const reservationId = session.metadata?.checkoutReservationId;

    // Ignores unrelated Checkout sessions.
    if (
        !userId ||
        !reservationId ||
        session.mode !== 'subscription' ||
        session.livemode ||
        session.status !== 'complete' ||
        !session.subscription
    ) {
        return;
    }

    //Retrieve the user's private billing info
    const billingDoc = await db.collection('billing').doc(userId).get();
    const billingData = billingDoc.data();

    //Verify that the Checkout session belongs to the user
    if (
        !billingData ||
        billingData.stripeCustomerId !== session.customer
    ) {
        return;
    }

    //Sync the subscription before clearing the reservation
    await syncSubscription(session.subscription);

    //Remove the completed reservation
    await clearCheckoutReservation(userId, reservationId);

    console.log('Completed Checkout reservation processed.');
}

/**
 * Retrieves an existing Stripe customer or creates
 * a new customer for the authenticated SafeBite user.
 */
async function getOrCreateStripeCustomer(userId, email) {

    //Reference the user's private billing document
    const billingRef = db.collection('billing').doc(userId);

    //Retrieve existing billing information
    const billingDoc = await billingRef.get();

    //Reuses the existing Stripe customer if available
    if (billingDoc.exists) {

        const billingData = billingDoc.data();

        if (billingData.stripeCustomerId) {
            return billingData.stripeCustomerId;
        }
    }

    //Create a Stripe customer associated with the Firebase user
    const customer = await stripe.customers.create(
        {
            email: email,
            metadata: {
                firebaseUid: userId
            }
        },
        {
            //Reduce duplicate customer creation during repeated requests
            idempotencyKey: `safebite-customer-${userId}`
        }
    );

    //Store the Stripe customer ID in the private billing collection
    await billingRef.set(
        {
            stripeCustomerId: customer.id,
            updatedAt: FieldValue.serverTimestamp()
        },
        {
            merge: true
        }
    );

    //Return the Stripe customer ID
    return customer.id;
}

/**
 * Verifies the Stripe connection and retrieves
 * the configured SafeBite+ subscription price.
 */
async function startServer() {

    try {

        //Retrieve the subscription price from Stripe.
        const price = await stripe.prices.retrieve(
            process.env.STRIPE_PRICE_ID
        );

        //Validate the configured subscription price.
        if (
            !price.active ||
            price.livemode ||
            price.currency !== 'eur' ||
            price.unit_amount !== 399 ||
            price.recurring?.interval !== 'month' ||
            price.recurring?.interval_count !== 1
        ) {
            throw new Error('Invalid SafeBite+ subscription price.');
        }

        console.log('Stripe connection successful.');
        console.log('SafeBite+ subscription price verified.');

        //Start the local backend server.
        app.listen(PORT, '127.0.0.1', () => {
            console.log(
                `SafeBite backend running on http://localhost:${PORT}`
            );
        });

    } catch (error) {

        console.error('Backend startup failed:', error.message);
        process.exitCode = 1;

    }
}

//Start the backend application.
startServer();
