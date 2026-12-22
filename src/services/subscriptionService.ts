/**
 * Handles communication between the SafeBite
 * application and the subscription backend.
 */

import { auth } from '../config/firebase';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Only opt in for native development. Keep browser and release defaults.
const expoAddress = __DEV__ && Platform.OS !== 'web' && process.env.EXPO_PUBLIC_MOBILE_PROXY === '1'
    ? Constants.expoConfig?.hostUri
    : undefined;
const mobileUrl = expoAddress && /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)[\d.]+:\d+$/.test(expoAddress)
    ? `http://${expoAddress}/safebite-dev`
    : undefined;
const BACKEND_URL = mobileUrl || 'http://localhost:3000';
const API_BASE_URL = mobileUrl || 'http://127.0.0.1:3000';

/**
 * Tests whether the backend can authenticate
 * the currently logged-in Firebase user.
 */
export async function testBackendAuthentication(): Promise<void> {

    //Retrieve the currently authenticated user.
    const user = auth.currentUser;

    if (!user) {
        throw new Error('You must be logged in.');
    }

    //Retrieve the Firebase authentication token
    const token = await user.getIdToken();

    //Send an authenticated request to the backend
    const response = await fetch(`${API_BASE_URL}/auth-test`, {
        method: 'GET',
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    //Check whether authentication was successful
    if (!response.ok) {
        throw new Error('Backend authentication failed.');
    }

    //Retrieve the backend response
    const result = await response.json();

    //Confirm that the backend identified the correct user
    if (result.uid !== user.uid) {
        throw new Error('User identity could not be verified.');
    }
}

/**
 * Creates a Stripe Checkout session for the
 * authenticated SafeBite user.
 *
 * Returns the Stripe-hosted payment page URL.
 */
export async function createCheckoutSession(): Promise<string> {

    //etrieve the currently authenticated user
    const user = auth.currentUser;

    //Ensure that the user is authenticated
    if (!user) {
        throw new Error('You must be logged in to subscribe.');
    }

    //Retrieve the Firebase authentication token
    const token = await user.getIdToken();

    //Send an authenticated request to the backend
    const response = await fetch(
        `${BACKEND_URL}/create-checkout-session`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
        }
    );

    //Retrieve the backend response
    const data = await response.json();

    //Handle unsuccessful requests
    if (!response.ok) {
        throw new Error(
            data.error || 'Unable to start subscription checkout.'
        );
    }

    //Ensure that a valid Checkout URL was returned
    if (typeof data.url !== 'string' || !data.url) {
        throw new Error('Checkout URL was not received.');
    }

    //Return the Stripe Checkout page URL
    return data.url;
}

/**
 * Requests a secure Stripe Customer Portal session
 * for the authenticated SafeBite user.
 */
export async function createPortalSession(): Promise<string> {

    // Retrieves the currently authenticated Firebase user.
    const user = auth.currentUser;

    //Ensure that the user is authenticated
    if (!user) {
        throw new Error('You must be logged in.');
    }

    //Retrieve the Firebase authentication token
    const token = await user.getIdToken();

    //Send an authenticated request to the backend.
    const response = await fetch(
        `${BACKEND_URL}/create-portal-session`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`
            }
        }
    );

    //Retrieve the backend response
    const data = await response.json();

    //Handle unsuccessful requests
    if (!response.ok) {
        throw new Error(
            data.error || 'Unable to open subscription management.'
        );
    }

    //Ensure that a valid portal URL was returned.
    if (typeof data.url !== 'string' || !data.url) {
        throw new Error('Invalid Customer Portal URL.');
    }

    //Return the Stripe Customer Portal URL.
    return data.url;
}

/**
 * Refreshes the user's subscription status directly from Stripe.
 */
export async function refreshSubscription(): Promise<void> {

    //Retrieve the authenticated user
    const user = auth.currentUser;

    if (!user) {
        throw new Error('You must be logged in.');
    }

    //Retrieves the Firebase authentication token
    const token = await user.getIdToken();

    //Requests subscription sync
    const response = await fetch(
        `${BACKEND_URL}/refresh-subscription`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    //Handle unsuccessful requests
    if (!response.ok) {
        const data = await response.json();

        throw new Error(
            data.error || 'Unable to refresh subscription status.'
        );
    }
}
