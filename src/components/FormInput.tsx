/**
 * Provides a reusable form input with consistent
 * styling, labels, accessibility and helper text.
 */

import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import type { TextInputProps } from 'react-native';
import { Pressable, Text, TextInput, View } from 'react-native';
import { Colours } from '../constants/colours';
import { styles } from '../styles/form-input.styles';

// Extends the standard React Native input properties.
interface FormInputProps extends TextInputProps {
    label: string;
    helperText?: string;
}

export default function FormInput({
    label,
    helperText,
    editable = true,
    style,
    secureTextEntry = false,
    accessibilityLabel = label,
    ...inputProps
}: FormInputProps) {

    // Tracks whether the password is visible.
    const [passwordVisible, setPasswordVisible] = useState(false);

    return (
        <View style={styles.container}>

            {/* Displays the input label. */}
            <Text style={styles.label}>
                {label}
            </Text>

            {/* Groups the input field and optional visibility button. */}
            <View style={styles.inputWrapper}>

                {/* Displays the configurable input field. */}
                <TextInput
                    {...inputProps}
                    style={[
                        styles.input,
                        !editable && styles.disabledInput,
                        secureTextEntry && styles.passwordInput,
                        style
                    ]}
                    editable={editable}
                    secureTextEntry={
                        secureTextEntry && !passwordVisible
                    }
                    accessibilityLabel={accessibilityLabel}
                    placeholderTextColor={Colours.textSecondary}
                />
                {/* Displays the visibility toggle for password fields only. */}
                {secureTextEntry && (
                    <Pressable
                        style={styles.visibilityButton}
                        onPress={() =>
                            setPasswordVisible(previous => !previous)
                        }
                        disabled={!editable}
                        accessibilityRole="button"
                        accessibilityLabel={
                            passwordVisible
                                ? 'Hide password'
                                : 'Show password'
                        }
                        accessibilityState={{ disabled: !editable }}
                    >
                        <Ionicons
                            name={
                                passwordVisible
                                    ? 'eye-off-outline'
                                    : 'eye-outline'
                            }
                            size={22}
                            color={Colours.textSecondary}
                        />
                    </Pressable>
                )}

            </View>

            {/* Displays optional supporting information. */}
            {helperText && (
                <Text style={styles.helperText}>
                    {helperText}
                </Text>
            )}

        </View>
    );
}