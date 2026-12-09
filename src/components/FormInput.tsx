/**
 * Provides a reusable form input with consistent
 * styling, labels, accessibility and helper text.
 */

import { useState } from 'react';
import { View } from 'react-native';
import type { TextInputProps } from 'react-native-paper';
import { HelperText, TextInput } from 'react-native-paper';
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

    return (
        <View style={styles.container}>
            <TextInput
                {...inputProps}
                mode="outlined"
                label={label}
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