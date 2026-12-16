import { View } from 'react-native';
import { Text, Icon, useTheme } from 'react-native-paper';
import { styles } from '../styles/feedback-message.styles';

//Define the properties accepted by the feedback component
interface FeedbackMessageProps {
    message: string;
    type?: 'error' | 'success';
}

/**
 * Display accessible error and success messages
 */
export default function FeedbackMessage({
    message,
    type = 'error',
}: FeedbackMessageProps) {

    //Retrieve the Material Design 3 theme.
    const theme = useTheme();

    //Determine the appropriate feedback colours.
    const isError = type === 'error';

    const backgroundColor = isError
        ? theme.colors.errorContainer
        : theme.colors.primaryContainer;

    const textColor = isError
        ? theme.colors.onErrorContainer
        : theme.colors.onPrimaryContainer;

    //Avoid displaying an empty msg
    if (!message) return null;

    return (
        <View
            style={[styles.container, { backgroundColor }]}
            accessibilityRole="alert"
            accessibilityLiveRegion="polite"
        >
            <Icon
                source={isError ? 'alert-circle-outline' : 'check-circle-outline'}
                size={22}
                color={textColor}
            />

            <Text
                variant="bodyMedium"
                style={[styles.message, { color: textColor }]}
            >
                {message}
            </Text>
        </View>
    );
}