/**
 * Displays the result of checking a product against the allergy profile.
 */

import { Ionicons } from '@expo/vector-icons';
import { View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafetyColours } from '../constants/safetyColours';
import { styles } from '../styles/safety-badge.styles';
import { AllergenResult, describeSafety } from '../services/allergenService';

// Icon shown for each safety level.
const ICONS = {
    'no-match': 'checkmark-circle',
    'may-contain': 'alert-circle',
    contains: 'close-circle',
    unknown: 'help-circle'
} as const;

interface SafetyBadgeProps {
    safety: AllergenResult;
}

export default function SafetyBadge({ safety }: SafetyBadgeProps) {

    const colours = SafetyColours[safety.verdict];
    const description = describeSafety(safety);

    return (
        <View
            style={[styles.badge, { backgroundColor: colours.background }]}
            accessibilityLabel={description}
        >
            <Ionicons name={ICONS[safety.verdict]} size={14} color={colours.text} />

            <Text
                variant="labelMedium"
                style={[styles.text, { color: colours.text }]}
                numberOfLines={safety.verdict === 'unknown' ? undefined : 2}
            >
                {description}
            </Text>
        </View>
    );
}
