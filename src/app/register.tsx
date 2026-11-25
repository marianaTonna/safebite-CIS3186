/**
 * Registration Screen
 *
 * Allows new users to create a SafeBite account
 * using their full name, email address and password.
 */

import { useState } from 'react';
import {
    Text,
    TextInput,
    Pressable,
    ActivityIndicator,
    ScrollView
} from 'react-native';

import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';

import { registerUser } from '../services/authService';
import { styles } from '../styles/register.styles';
import { Colours } from '../constants/colours';

export default function RegisterScreen() {

    const router = useRouter();

    // Registration form values.
    const [fullName, setFullName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    // Registration status.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /**
     * Validates the registration form and creates
     * a new SafeBite account.
     */
    const handleRegister = async () => {

        setError('');

        // Check that all required fields are completed.
        if (
            !fullName.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            setError('Please complete all fields.');
            return;
        }

        // Validate minimum password length.
        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        // Check that both passwords match.
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);

        try {

            // Create the Firebase user account.
            await registerUser(fullName, email, password);

            // Navigate to the home screen.
            router.replace('/');

        } catch (err: unknown) {

            // Handle Firebase authentication errors.
            if (err instanceof FirebaseError) {

                switch (err.code) {

                    case 'auth/email-already-in-use':
                        setError('An account with this email already exists.');
                        break;

                    case 'auth/invalid-email':
                        setError('Please enter a valid email address.');
                        break;

                    case 'auth/weak-password':
                        setError('Please choose a stronger password.');
                        break;

                    case 'auth/network-request-failed':
                        setError('Please check your internet connection.');
                        break;

                    default:
                        setError('Unable to create account. Please try again.');
                }

            } else {
                setError('An unexpected error occurred.');
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <ScrollView
            contentContainerStyle={styles.container}
            keyboardShouldPersistTaps="handled"
        >

            {/* SafeBite branding */}
            <Text style={styles.brand}>SafeBite</Text>

            {/* Registration heading */}
            <Text style={styles.title}>
                Create an account
            </Text>

            <Text style={styles.subtitle}>
                Create your personalised allergy profile.
            </Text>

            {/* Full name */}
            <Text style={styles.label}>Full name</Text>

            <TextInput
                style={styles.input}
                placeholder="Enter your full name"
                placeholderTextColor={Colours.textSecondary}
                value={fullName}
                onChangeText={setFullName}
                autoComplete="name"
                accessibilityLabel="Full name"
                editable={!loading}
            />

            {/* Email address */}
            <Text style={styles.label}>Email address</Text>

            <TextInput
                style={styles.input}
                placeholder="Enter your email"
                placeholderTextColor={Colours.textSecondary}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                accessibilityLabel="Email address"
                editable={!loading}
            />

            {/* Password */}
            <Text style={styles.label}>Password</Text>

            <TextInput
                style={styles.input}
                placeholder="Enter your password"
                placeholderTextColor={Colours.textSecondary}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="new-password"
                accessibilityLabel="Password"
                editable={!loading}
            />

            {/* Confirm password */}
            <Text style={styles.label}>Confirm password</Text>

            <TextInput
                style={styles.input}
                placeholder="Confirm your password"
                placeholderTextColor={Colours.textSecondary}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoComplete="new-password"
                accessibilityLabel="Confirm password"
                editable={!loading}
            />

            {/* Registration error message */}
            {error !== '' && (
                <Text
                    style={styles.error}
                    accessibilityRole="alert"
                >
                    {error}
                </Text>
            )}

            {/* Create account button */}
            <Pressable
                style={[
                    styles.button,
                    loading && styles.buttonDisabled
                ]}
                onPress={handleRegister}
                disabled={loading}
                accessibilityRole="button"
            >

                {loading ? (
                    <ActivityIndicator
                        color={Colours.textOnPrimary}
                    />
                ) : (
                    <Text style={styles.buttonText}>
                        Create Account
                    </Text>
                )}

            </Pressable>

        </ScrollView>
    );
}