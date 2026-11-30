/**
 * Defines the appearance of subscription cards,
 * pricing information and membership benefits.
 */

import { StyleSheet } from 'react-native';
import { Colours } from '../constants/colours';

export const styles = StyleSheet.create({

    //Display the user's current membership
    currentPlanCard: {
        backgroundColor: Colours.inputBackground,
        borderWidth: 1,
        borderColor: Colours.border,
        borderRadius: 12,
        padding: 20,
        marginBottom: 24,
    },

    //Current membership section label
    sectionLabel: {
        fontSize: 12,
        fontWeight: '600',
        color: Colours.textSecondary,
        marginBottom: 10,
    },

    //Current membership name
    currentPlanTitle: {
        fontSize: 22,
        fontWeight: '700',
        color: Colours.textPrimary,
        marginBottom: 8,
    },

    //Supporting membership information
    description: {
        fontSize: 14,
        color: Colours.textSecondary,
        lineHeight: 21,
    },

    //Display the premium subscription plan
    premiumCard: {
        backgroundColor: Colours.background,
        borderWidth: 1.5,
        borderColor: Colours.primary,
        borderRadius: 12,
        padding: 20,
    },

    //SafeBite+ membership heading
    premiumTitle: {
        fontSize: 24,
        fontWeight: '700',
        color: Colours.primary,
        marginBottom: 12,
    },

    //Group the price and billing period
    priceContainer: {
        flexDirection: 'row',
        alignItems: 'baseline',
        flexWrap: 'wrap',
        gap: 6,
    },

    //Monthly subscription price
    price: {
        fontSize: 36,
        fontWeight: '700',
        color: Colours.textPrimary,
    },

    //Monthly billing information
    billingPeriod: {
        fontSize: 14,
        color: Colours.textSecondary,
    },

    //Separate pricing from membership benefits
    divider: {
        height: 1,
        backgroundColor: Colours.border,
        marginVertical: 20,
    },

    //Groups the benefit icon and description
    featureRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        marginBottom: 16,
    },

    //Premium membership benefit description.
    featureText: {
        flex: 1,
        fontSize: 14,
        color: Colours.textPrimary,
        lineHeight: 20,
    },

    //Supporting payment information.
    paymentNote: {
        fontSize: 12,
        color: Colours.textSecondary,
        textAlign: 'center',
        marginTop: 14,
        lineHeight: 18,
    },

});