/**
 * Allows users to request a password reset link
 * through Firebase Authentication.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useState } from 'react';
import { resetPassword } from '../services/authService';

export default function ForgotPasswordScreen() {

    //Store the user's email address
    const [email, setEmail] = useState('');

    //Track the password reset request
    const [loading, setLoading] = useState(false);

    //Store validation and request errors
    const [error, setError] = useState('');

    //Track whether the reset request has been completed
    const [submitted, setSubmitted] = useState(false);

    /**
     * Validates the email address and request a password reset link through Firebase.
     */
    async function handleResetPassword() {

        //Prevent duplicate requests
        if (loading || submitted) {
            return;
        }

        //Clear previous error messages
        setError('');

        //Validate the supplied email address
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        setLoading(true);

        try {

            //Request a password reset email
            await resetPassword(email);

            //Displays the confirmation screen
            setSubmitted(true);

        } catch (err: unknown) {

            //Retrieve the Firebase error code
            const code = (err as { code?: string })?.code;

            switch (code) {

                case 'auth/user-not-found':

                    //Prevent disclosure of registered accounts
                    setSubmitted(true);
                    break;

                case 'auth/invalid-email':
                    setError('Please enter a valid email address.');
                    break;

                case 'auth/too-many-requests':
                    setError(
                        'Too many attempts. Please try again later.'
                    );
                    break;

                case 'auth/network-request-failed':
                    setError(
                        'Please check your internet connection.'
                    );
                    break;

                default:
                    setError(
                        'Unable to request a password reset. Please try again.'
                    );
            }

        } finally {

            //Reset the loading state
            setLoading(false);
        }
    }

    //Display confirmation after submitting the request
    if (submitted) {
        return (
            <ScreenContainer variant="auth">

                <ScreenHeader
                    title="Check Your Inbox"
                    description="If an account exists with the supplied email address, you will receive a password reset link."
                />

                {/* Displays the submitted email address. */}
                <FormInput
                    label="Email Address"
                    value={email.trim()}
                    editable={false}
                    helperText="Follow the instructions in the email to reset your password. Remember to check your spam folder."
                />

                {/* Returns the user to the login screen. */}
                <BackLink
                    label="Return to Login"
                    destination="/login"
                />

            </ScreenContainer>
        );
    }

    //Display the password reset request form
    return (
        <ScreenContainer variant="auth">

            {/* Navigation back to the login screen. */}
            <BackLink
                label="Back to Login"
                destination="/login"
                disabled={loading}
            />

            {/* Screen heading and instructions. */}
            <ScreenHeader
                title="Forgot Password?"
                description="Enter your email address to receive a password reset link."
            />

            {/* Allows the user to enter their email address. */}
            <FormInput
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                editable={!loading}
            />

            {/* Displays validation and request errors. */}
            <FeedbackMessage message={error} />

            {/* Submits the password reset request. */}
            <PrimaryButton
                title="Send Reset Link"
                onPress={handleResetPassword}
                loading={loading}
            />

        </ScreenContainer>
    );
}