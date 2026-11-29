/**
 * Provides a reusable button with consistent styling,
 * loading indicators and disabled states.
 */

import {
    Pressable,
    Text,
    ActivityIndicator
} from 'react-native';

import { Colours } from '../constants/colours';
import { styles } from '../styles/primary-button.styles';

// Defines the properties accepted by the component.
interface PrimaryButtonProps {
    title: string;
    onPress: () => void | Promise<void>;
    loading?: boolean;
    disabled?: boolean;
}

export default function PrimaryButton({
    title,
    onPress,
    loading = false,
    disabled = false
}: PrimaryButtonProps) {

    //Prevent interaction when loading or disabled
    const isDisabled = loading || disabled;

    return (
        <Pressable
            onPress={onPress}
            disabled={isDisabled}
            accessibilityRole="button"
            accessibilityLabel={title}
            accessibilityState={{
                disabled: isDisabled,
                busy: loading
            }}
            style={[
                styles.button,
                isDisabled && styles.buttonDisabled
            ]}
        >
            {/* Displays a loading indicator or button label */}
            {loading ? (
                <ActivityIndicator
                    color={Colours.textOnPrimary}
                />
            ) : (
                <Text style={styles.buttonText}>
                    {title}
                </Text>
            )}
        </Pressable>
    );
}