/**
 * Displays a message when a list has no items.
 */

import { View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { styles } from '../styles/empty-state.styles';

interface EmptyStateProps {
    icon: string;
    title: string;
    message?: string;
}

export default function EmptyState({ icon, title, message }: EmptyStateProps) {
    return (
        <View style={styles.container}>
            <Icon source={icon} size={40} />

            <Text variant="titleMedium" style={styles.title}>
                {title}
            </Text>

            {message && (
                <Text variant="bodyMedium" style={styles.message}>
                    {message}
                </Text>
            )}
        </View>
    );
}
