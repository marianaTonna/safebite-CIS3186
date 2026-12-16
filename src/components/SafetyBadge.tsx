/**
 * Displays whether a product is safe for the user's allergy profile.
 */

import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafetyColours } from '../constants/safetyColours';
import { styles } from '../styles/safety-badge.styles';
import { ProductSafety } from '../types/product';
import { describeSafety } from '../utils/productSafety';

// Icon shown for each safety level.
const ICONS = {
    safe: 'checkmark-circle',
    caution: 'alert-circle',
    unsafe: 'close-circle',
    unknown: 'help-circle'
} as const;

interface SafetyBadgeProps {
    safety: ProductSafety;
}

export default function SafetyBadge({ safety }: SafetyBadgeProps) {

    const colours = SafetyColours[safety.level];
    const description = describeSafety(safety);

    return (
        <View
            style={[styles.badge, { backgroundColor: colours.background }]}
            accessibilityLabel={description}
        >
            <Ionicons name={ICONS[safety.level]} size={14} color={colours.text} />

            <Text
                variant="labelMedium"
                style={[styles.text, { color: colours.text }]}
                numberOfLines={2}
            >
                {description}
            </Text>
        </View>
    );
}
