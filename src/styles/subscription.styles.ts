/**
 * Defines the layout of the Material Design 3
 * subscription screen.
 */

import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({

    // Current membership card.
    currentPlanCard: {
        borderRadius: 16,
        marginBottom: 24,
    },

    // Current membership name.
    currentPlanTitle: {
        marginTop: 8,
        marginBottom: 12,
    },

    // Subscription status indicator.
    statusChip: {
        alignSelf: 'flex-start',
        marginBottom: 12,
    },

    // Supporting membership information.
    description: {
        lineHeight: 21,
    },

    // Premium membership card.
    premiumCard: {
        borderRadius: 16,
        borderWidth: 1.5,
        marginBottom: 16,
    },

    // Premium membership heading.
    premiumTitle: {
        marginBottom: 12,
    },

    // Groups the price and billing period.
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        flexWrap: 'wrap',
        gap: 6,
    },

    // Separates pricing from membership benefits.
    divider: {
        marginVertical: 20,
    },

    // Individual membership benefit.
    featureItem: {
        paddingVertical: 4,
        paddingHorizontal: 0,
    },

    // Supporting payment information.
    paymentNote: {
        textAlign: 'center',
        marginTop: 14,
        lineHeight: 18,
    },

});