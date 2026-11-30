/**
 * Displays the user's current subscription status and the available SafeBite+ membership plan.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, Text, View } from 'react-native';
import { Colours } from '../constants/colours';
import { useAuth } from '../context/AuthContext';
import { createCheckoutSession, createPortalSession, refreshSubscription } from '../services/subscriptionService';
import { styles } from '../styles/subscription.styles';

//Proposed benefits included in the premium subscription.
const PREMIUM_FEATURES = [
    'Advanced product filtering',
    'Personalised product alternatives',
    'Extended scan history',
    'Enhanced shopping list features',
];

export default function SubscriptionScreen() {

    //Retrieve the authenticated user's profile
    const { userProfile } = useAuth();

    //Track the checkout request and any errors.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    //Determine whether the user has an active subscription
    const isSubscribed =
        userProfile?.subscriptionStatus === 'active';

    // Retrieves the Checkout result from the redirect URL.
    const { checkout } = useLocalSearchParams<{
        checkout?: string;
    }>();

    /**
     * Refreshes the subscription status whenever
     * the subscription screen receives focus.
     */
    useFocusEffect(
        useCallback(() => {

            //Sync the latest subscription status
            refreshSubscription().catch(error => {

                //Log synchronisation failures
                console.error('Subscription refresh failed:', error);
            });

        }, [])
    );

    /**
     * Creates a Stripe Checkout session and opens the secure subscription payment page.
     */
    const handleSubscribe = async () => {
        // Prevents duplicate requests.
        if (loading) return;

        setError('');
        setLoading(true);

        try {

            //Request a Checkout session from the backend
            const checkoutUrl = await createCheckoutSession();

            //Open the Stripe hosted payment page
            await Linking.openURL(checkoutUrl);
        } catch (err: unknown) {
            //Display an error if checkout cannot be opened.
            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to start checkout. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    /**
 * Opens the Stripe Customer Portal, allowing the user
 * to manage their existing subscription.
 */
    async function handleManageSubscription() {

        // Prevents multiple requests while loading.
        if (loading) {
            return;
        }

        // Clears previous errors and enables the loading state.
        setError('');
        setLoading(true);

        try {

            //Request a secure Customer Portal session.
            const portalUrl = await createPortalSession();

            //Open the Stripe Customer Portal
            await Linking.openURL(portalUrl);

        } catch (error) {

            //Display an appropriate error message
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to open subscription management.'
            );

        } finally {

            //Restore the button to its normal state.
            setLoading(false);
        }
    }

    return (
        <ScreenContainer>

            {/* Returns the user to their profile. */}
            <BackLink
                label="‹ Back to Profile"
                destination="/profile"
            />

            {/* Displays the screen heading. */}
            <ScreenHeader
                title="Subscription"
                description="View and manage your SafeBite membership."
            />
            {/* Displays feedback after returning from Stripe Checkout. */}
            {checkout === 'success' && (
                <FeedbackMessage
                    type="success"
                    message={
                        isSubscribed
                            ? 'Your SafeBite+ subscription is now active.'
                            : 'Waiting for subscription confirmation.'
                    }
                />
            )}

            {checkout === 'cancelled' && (
                <FeedbackMessage
                    message="Checkout was cancelled. You can try again."
                />
            )}

            {/* Displays an error if the user profile is unavailable. */}
            {!userProfile ? (
                <FeedbackMessage
                    message="Unable to load your subscription information."
                />
            ) : (
                <>
                    {/* Displays the user's current membership. */}
                    <View style={styles.currentPlanCard}>

                        <Text style={styles.sectionLabel}>
                            CURRENT PLAN
                        </Text>

                        <Text style={styles.currentPlanTitle}>
                            {isSubscribed ? 'SafeBite+' : 'Free Plan'}
                        </Text>

                        <Text style={styles.description}>
                            {isSubscribed
                                ? 'Your SafeBite+ subscription is active.'
                                : 'You are currently using the free version of SafeBite.'}
                        </Text>

                    </View>

                    {/* Displays the premium membership details. */}
                    <View style={styles.premiumCard}>

                        <Text style={styles.premiumTitle}>
                            SafeBite+
                        </Text>

                        {/* Monthly subscription price. */}
                        <View style={styles.priceContainer}>

                            <Text style={styles.price}>
                                €3.99
                            </Text>

                            <Text style={styles.billingPeriod}>
                                / month
                            </Text>

                        </View>

                        <View style={styles.divider} />

                        {/* Displays the premium membership benefits. */}
                        {PREMIUM_FEATURES.map(feature => (
                            <View
                                key={feature}
                                style={styles.featureRow}
                            >
                                <Ionicons
                                    name="checkmark-circle-outline"
                                    size={22}
                                    color={Colours.primary}
                                />

                                <Text style={styles.featureText}>
                                    {feature}
                                </Text>
                            </View>
                        ))}

                        {/* Displays checkout errors. */}
                        <FeedbackMessage message={error} />

                        {/* Displays the appropriate subscription action. */}
                        {isSubscribed ? (
                            <PrimaryButton
                                title="Manage Subscription"
                                onPress={handleManageSubscription}
                                loading={loading}
                            />
                        ) : (
                            <PrimaryButton
                                title="Upgrade to SafeBite+"
                                onPress={handleSubscribe}
                                loading={loading}
                            />
                        )}

                        <Text style={styles.paymentNote}>
                            Secure subscription payments powered by Stripe.
                        </Text>

                    </View>
                </>
            )}
        </ScreenContainer>
    );
}