/**
 * Allows authenticated users to request a change
 * to their email address after confirming their password.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { requestEmailChange } from '../services/userService';

/**
 * Represents the different stages of the email change process.
 */
type EmailChangeStep = 'form' | 'verification';


export default function ChangeEmailScreen() {
    // Retrieves the authenticated user and logout functionality.
    const { user, logout } = useAuth();

    // Tracks the current stage of the email change process.
    const [step, setStep] =
        useState<EmailChangeStep>('form');

    //Stores the new email address and current password
    const [newEmail, setNewEmail] = useState('');
    const [password, setPassword] = useState('');

    // Stores the email address submitted for verification.
    const [requestedEmail, setRequestedEmail] = useState('');

    //Tracks the verification request
    const [loading, setLoading] = useState(false);

    // Tracks whether the user is signing out.
    const [loggingOut, setLoggingOut] = useState(false);

    //Stores feedback messages
    const [error, setError] = useState('');

    /**
     * Validates the entered information and requests an email address change through Firebase.
     */
    async function handleChangeEmail() {
        // Prevents duplicate requests.
        if (loading || step !== 'form') {
            return;
        }

        // Clears previous feedback messages.
        setError('');

        //Validate the new email address
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(newEmail.trim())) {
            setError('Please enter a valid email address.');
            return;
        }

        //Prevent submission of the current email address.
        if (
            newEmail.trim().toLowerCase() ===
            user?.email?.toLowerCase()
        ) {
            setError('Please enter a different email address.');
            return;
        }

        //Ensure that the current password is entered
        if (!password) {
            setError('Please enter your current password.');
            return;
        }

        setLoading(true);

        try {

            //Request a verified email address change
            await requestEmailChange(newEmail, password);

            // Stores the email address submitted for verification.
            setRequestedEmail(newEmail.trim());

            //Clear the password after successful reauthentication
            setPassword('');

            // Moves the interface to the verification stage.
            setStep('verification');

        } catch (error: unknown) {

            //Retrieve the Firebase error code
            const code = (error as { code?: string })?.code;

            //Display appropriate error messages
            switch (code) {

                case 'auth/wrong-password':
                case 'auth/invalid-credential':
                    setError('Your current password is incorrect.');
                    break;

                case 'auth/email-already-in-use':
                    setError('This email address is already in use.');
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
                    setError(
                        'Unable to request an email change. Please try again.'
                    );
            }

        } finally {
            setLoading(false);
        }
    }

    /**
     * Signs the user out so they can sign in again
     * using their newly verified email address.
     */
    async function handleReturnToLogin() {

        // Prevents duplicate logout requests.
        if (loggingOut) {
            return;
        }

        // Clears previous errors and starts the loading state.
        setError('');
        setLoggingOut(true);
        try {
            // Signs the user out of SafeBite.
            // Protected routes automatically display the login screen.
            await logout();
        } catch (err: unknown) {
            // Handles unsuccessful logout attempts.
            console.error('Logout failed:', err);
            setError('Unable to sign out. Please try again.');
        } finally {
            setLoggingOut(false);
        }
    }

    //Display the verification stage after sending the email
    if (step === 'verification') {
        return (
            <ScreenContainer>

                <BackLink
                    label="Back to Profile"
                    destination="/profile"
                    disabled={loggingOut}
                />

                <ScreenHeader
                    title="Check Your Inbox"
                    description="A verification link has been sent to your new email address."
                />

                {/* Displays the email submitted for verification. */}
                <FormInput
                    label="Requested Email Address"
                    value={requestedEmail}
                    editable={false}
                    helperText="Open the verification link in your email. Once verified, sign in again using your new email address and existing password." />
                {/* Confirms that the verification request was sent. */}
                <FeedbackMessage
                    message="Verification email sent successfully."
                    type="success"
                />
                {/* Displays any logout errors. */}
                <FeedbackMessage message={error} />
                {/* Allows the user to return to the login screen. */}
                <PrimaryButton
                    title="Return to Login"
                    onPress={handleReturnToLogin}
                    loading={loggingOut}
                />
            </ScreenContainer>
        );
    }
    return (
        <ScreenContainer>
            {/* Navigation back to the profile screen. */}
            <BackLink
                label="Back to Profile"
                destination="/profile"
                disabled={loading}
            />

            {/* Screen heading and description. */}
            <ScreenHeader
                title="Change Email Address"
                description="Update the email address associated with your SafeBite account."
            />

            {/* Displays the authenticated email address without browser autofill. */}
            <FormInput
                label="Current Email Address"
                value={user?.email ?? ''}
                editable={false}
                autoComplete="off"
                importantForAutofill="no"
                autoCorrect={false}
            />

            {/* Allows the user to enter a new email address. */}
            <FormInput
                label="New Email Address"
                value={newEmail}
                onChangeText={setNewEmail}
                placeholder="Enter your new email address"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="off"
                importantForAutofill="no"
                textContentType="none"
                autoCorrect={false}
                editable={!loading}
            />

            {/* Confirms the user's identity using their password. */}
            <FormInput
                label="Current Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your current password"
                secureTextEntry
                autoCapitalize="none"
                autoComplete="off"
                importantForAutofill="no"
                textContentType="none"
                editable={!loading}
                helperText="A verification link will be sent to your new email address. Your current email address will remain active until verification is completed."
                autoCorrect={false}
            />

            {/* Displays validation and authentication errors. */}
            <FeedbackMessage message={error} />

            {/* Sends the email address verification request. */}
            <PrimaryButton
                title="Send Verification Email"
                onPress={handleChangeEmail}
                loading={loading}
                disabled={!user}
            />

        </ScreenContainer>
    );
}