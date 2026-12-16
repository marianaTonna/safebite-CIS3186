/**
 * Provides a reusable form input with consistent
 * styling, labels, accessibility and helper text.
 */

import { useState } from 'react';
import { View } from 'react-native';
import type { TextInputProps } from 'react-native-paper';
import { HelperText, TextInput, Text, useTheme } from 'react-native-paper';
import { styles } from '../styles/form-input.styles';

//Extend the React Native Paper input properties.
interface FormInputProps extends TextInputProps {
    label: string;
    helperText?: string;
}

/**
 * Reusable Material Design 3 outlined text field.
 */
export default function FormInput({
    label,
    helperText,
    editable = true,
    style,
    secureTextEntry = false,
    accessibilityLabel = label,
    ...inputProps
}: FormInputProps) {

    //Track is the password is visible
    const [passwordVisible, setPasswordVisible] = useState(false);

    // Retrieves the central Material 3 theme.
    const theme = useTheme();

    return (
        <View style={styles.container}>

            {/* Displays a fixed label above the input field. */}
            <Text
                variant="labelLarge"
                style={[
                    styles.label,
                    { color: theme.colors.onSurface }
                ]}
            >
                {label}
            </Text>
            {/* Material 3 outlined input field. */}
            <TextInput
                {...inputProps}
                mode="outlined"
                autoComplete={inputProps.autoComplete}
                editable={editable}
                secureTextEntry={secureTextEntry && !passwordVisible}
                accessibilityLabel={accessibilityLabel}
                style={[styles.input, style]}
                right={
                    secureTextEntry ? (
                        <TextInput.Icon
                            icon={passwordVisible ? 'eye-off' : 'eye'}
                            onPress={() => setPasswordVisible(!passwordVisible)}
                            accessibilityLabel={
                                passwordVisible ? 'Hide password' : 'Show password'
                            }
                        />
                    ) : undefined
                }
            />

            {/* Displays additional guidance below the input. */}
            {helperText && (
                <HelperText type="info" visible>
                    {helperText}
                </HelperText>
            )}
        </View>
    );
}