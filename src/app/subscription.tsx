/**
 * Displays the user's current subscription status and the available SafeBite+ membership plan.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { createCheckoutSession, createPortalSession, refreshSubscription } from '../services/subscriptionService';
import { styles } from '../styles/subscription.styles';
import { Linking, View } from 'react-native';
import { Card, Chip, Divider, List, Text, useTheme } from 'react-native-paper';

//Proposed benefits included in the premium subscription.
const PREMIUM_FEATURES = [
    'Advanced product filtering',
    'Personalised product alternatives',
    'Extended scan history',
    'Enhanced shopping list features',
];

export default function SubscriptionScreen() {
    // Retrieves the central Material Design 3 theme.
    const theme = useTheme();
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
                label="Back to Profile"
                destination="/profile"
            />

            {/* Displays the screen heading. */}
            <ScreenHeader
                title="Subscription"
                description="View and manage your SafeBite membership."
            />

            {/* Displays feedback after returning from Stripe. */}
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

            {/* Prevents subscription actions if the profile is unavailable. */}
            {!userProfile ? (
                <FeedbackMessage
                    message="Unable to load your subscription information."
                />
            ) : (
                <>
                    {/* Displays the user's current membership. */}
                    <Card
                        mode="contained"
                        style={[
                            styles.currentPlanCard,
                            {
                                backgroundColor:
                                    theme.colors.secondaryContainer
                            }
                        ]}
                    >
                        <Card.Content>

                            <Text
                                variant="labelMedium"
                                style={{
                                    color: theme.colors.onSecondaryContainer
                                }}
                            >
                                CURRENT PLAN
                            </Text>

                            <Text
                                variant="headlineSmall"
                                style={[
                                    styles.currentPlanTitle,
                                    {
                                        color: theme.colors.onSecondaryContainer
                                    }
                                ]}
                            >
                                {isSubscribed ? 'SafeBite+' : 'Free Plan'}
                            </Text>

                            <Chip
                                icon={isSubscribed
                                    ? 'check-circle-outline'
                                    : 'account-outline'}
                                style={styles.statusChip}
                            >
                                {isSubscribed ? 'Active' : 'Free membership'}
                            </Chip>

                            <Text
                                variant="bodyMedium"
                                style={[
                                    styles.description,
                                    {
                                        color: theme.colors.onSecondaryContainer
                                    }
                                ]}
                            >
                                {isSubscribed
                                    ? 'Your SafeBite+ subscription is active.'
                                    : 'You are currently using the free version of SafeBite.'}
                            </Text>

                        </Card.Content>
                    </Card>

                    {/* Displays the premium membership details. */}
                    <Card
                        mode="outlined"
                        style={[
                            styles.premiumCard,
                            { borderColor: theme.colors.primary }
                        ]}
                    >
                        <Card.Content>

                            <Text
                                variant="headlineMedium"
                                style={[
                                    styles.premiumTitle,
                                    { color: theme.colors.primary }
                                ]}
                            >
                                SafeBite+
                            </Text>

                            {/* Displays the monthly subscription price. */}
                            <View style={styles.priceContainer}>

                                <Text variant="displaySmall">
                                    €3.99
                                </Text>

                                <Text
                                    variant="bodyMedium"
                                    style={{
                                        color: theme.colors.onSurfaceVariant
                                    }}
                                >
                                    / month
                                </Text>

                            </View>

                            <Divider style={styles.divider} />

                            {/* Displays the premium membership benefits. */}
                            {PREMIUM_FEATURES.map(feature => (
                                <List.Item
                                    key={feature}
                                    title={feature}
                                    titleNumberOfLines={0}
                                    style={styles.featureItem}
                                    left={props => (
                                        <List.Icon
                                            {...props}
                                            icon="check-circle-outline"
                                            color={theme.colors.primary}
                                        />
                                    )}
                                />
                            ))}

                            {/* Displays subscription operation errors. */}
                            <FeedbackMessage message={error} />

                            {/* Displays the appropriate subscription action. */}
                            <PrimaryButton
                                title={
                                    isSubscribed
                                        ? 'Manage Subscription'
                                        : 'Upgrade to SafeBite+'
                                }
                                onPress={
                                    isSubscribed
                                        ? handleManageSubscription
                                        : handleSubscribe
                                }
                                loading={loading}
                            />

                            {/* Displays supporting payment information. */}
                            <Text
                                variant="bodySmall"
                                style={[
                                    styles.paymentNote,
                                    {
                                        color: theme.colors.onSurfaceVariant
                                    }
                                ]}
                            >
                                Secure subscription payments powered by Stripe.
                            </Text>

                        </Card.Content>
                    </Card>
                </>
            )}
        </ScreenContainer>
    );
}