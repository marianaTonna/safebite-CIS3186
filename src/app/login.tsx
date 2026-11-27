/**
 * Login Screen
 *
 * Allows existing SafeBite users to sign in using their registered email and password.
 */

import { useState } from 'react';
import {
    ActivityIndicator,
    Pressable,
    ScrollView,
    Text,
    TextInput,
    View
} from 'react-native';

import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';

import { Colours } from '../constants/colours';
import { loginUser } from '../services/authService';
import { styles } from '../styles/login.styles';

export default function LoginScreen() {

    const router = useRouter();

    // Login form values.
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    // Login status.
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    /**
     * Validates the login form and authenticates
     * the user through Firebase.
     */
    const handleLogin = async () => {

        setError('');

        // Validate required fields.
        if (!email.trim() || !password) {
            setError('Please enter your email and password.');
            return;
        }

        setLoading(true);

        try {

            // Authenticate the existing user.
            await loginUser(email, password);
        } catch (err: unknown) {

            if (err instanceof FirebaseError) {

                switch (err.code) {

                    case 'auth/invalid-credential':
                    case 'auth/user-not-found':
                    case 'auth/wrong-password':
                        setError('Incorrect email or password.');
                        break;

                    case 'auth/invalid-email':
                        setError('Please enter a valid email address.');
                        break;

                    case 'auth/too-many-requests':
                        setError('Too many attempts. Please try again later.');
                        break;

                    case 'auth/network-request-failed':
                        setError('Please check your internet connection.');
                        break;

                    default:
                        setError('Unable to log in. Please try again.');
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

            {/* Login heading */}
            <Text style={styles.title}>Welcome back</Text>

            <Text style={styles.subtitle}>
                Sign in to access your SafeBite account.
            </Text>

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
                autoComplete="current-password"
                accessibilityLabel="Password"
                editable={!loading}
            />

            {/* Login error message */}
            {error !== '' && (
                <Text
                    style={styles.error}
                    accessibilityRole="alert"
                >
                    {error}
                </Text>
            )}

            {/* Login button */}
            <Pressable
                style={[
                    styles.button,
                    loading && styles.buttonDisabled
                ]}
                onPress={handleLogin}
                disabled={loading}
                accessibilityRole="button"
            >
                {loading ? (
                    <ActivityIndicator
                        color={Colours.textOnPrimary}
                    />
                ) : (
                    <Text style={styles.buttonText}>
                        Log In
                    </Text>
                )}
            </Pressable>

            {/* Registration link */}
            <View style={styles.registerContainer}>

                <Text style={styles.registerText}>
                    Don't have an account?
                </Text>

                <Pressable
                    onPress={() => router.push('/register')}
                    accessibilityRole="link"
                    disabled={loading}
                >
                    <Text style={styles.registerLink}>
                        Register
                    </Text>
                </Pressable>

            </View>

        </ScrollView>
    );
}