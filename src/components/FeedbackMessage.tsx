/**
 * Provides reusable feedback messages for validation errors and successful operations.
 */

import { Text } from 'react-native';
import { styles } from '../styles/feedback-message.styles';

// Defines the properties accepted by the component.
interface FeedbackMessageProps {
    message: string;
    type?: 'error' | 'success';
}

export default function FeedbackMessage({
    message,
    type = 'error'
}: FeedbackMessageProps) {

    //Prevent rendering when there is no message
    if (!message.trim()) {
        return null;
    }

    return (
        <Text
            style={[
                styles.message,
                type === 'error'
                    ? styles.error
                    : styles.success
            ]}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
        >
            {message}
        </Text>
    );
}