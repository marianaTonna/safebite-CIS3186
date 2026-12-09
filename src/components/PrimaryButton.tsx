import { Button } from 'react-native-paper';
import { styles } from '../styles/primary-button.styles';

// Defines the properties accepted by the reusable button.
interface PrimaryButtonProps {
    title: string;
    onPress: () => void;
    loading?: boolean;
    disabled?: boolean;
}

/**
 * Reusable Material Design 3 button.
 */
export default function PrimaryButton({
    title,
    onPress,
    loading = false,
    disabled = false,
}: PrimaryButtonProps) {
    return (
        <Button
            mode="contained"
            onPress={onPress}
            loading={loading}
            disabled={disabled || loading}
            style={styles.button}
            contentStyle={styles.content}
            labelStyle={styles.label}
            accessibilityLabel={title}
        >
            {title}
        </Button>
    );
}