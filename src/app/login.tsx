/**
 * Login Screen
 *
 * Allows existing SafeBite users to sign in using their registered email and password.
 */

import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { FirebaseError } from 'firebase/app';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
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
        <ScreenContainer variant="auth">

            {/* SafeBite branding */}
            <Text style={styles.brand}>SafeBite</Text>

            {/* Login heading */}
            <ScreenHeader
                title="Welcome back"
                description="Sign in to access your SafeBite account."
            />

            {/* Email address */}
            <FormInput
                label="Email address"
                placeholder="Enter your email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                autoCorrect={false}
                editable={!loading}
            />

            {/* Password input. */}
            <FormInput
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
            />

            {/* Allows users to recover their account password. */}
            <Pressable
                onPress={() => router.push('/forgot-password')}
                disabled={loading}
                accessibilityRole="link"
                style={styles.forgotPasswordContainer}
            >
                <Text style={styles.forgotPasswordText}>
                    Forgot Password?
                </Text>
            </Pressable>

            {/* Displays authentication errors. */}
            <FeedbackMessage message={error} />

            {/* Authenticates the user. */}
            <PrimaryButton
                title="Log In"
                onPress={handleLogin}
                loading={loading}
            />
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

        </ScreenContainer>
    );
}