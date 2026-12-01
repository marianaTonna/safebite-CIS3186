/**
 * Displays a message when a list has no items.
 */

import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import { Colours } from '../constants/colours';
import { styles } from '../styles/empty-state.styles';

interface EmptyStateProps {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    message?: string;
}

export default function EmptyState({ icon, title, message }: EmptyStateProps) {

    return (
        <View style={styles.container}>
            <Ionicons name={icon} size={40} color={Colours.textSecondary} />

            <Text style={styles.title}>{title}</Text>

            {message && (
                <Text style={styles.message}>{message}</Text>
            )}
        </View>
    );
}
