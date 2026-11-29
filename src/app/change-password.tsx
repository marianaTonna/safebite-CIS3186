/**
 * Allows authenticated SafeBite users to securely update their account password from their profile.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';

import { FirebaseError } from 'firebase/app';
import { useState } from 'react';
import { changeUserPassword } from '../services/authService';

export default function ChangePasswordScreen() {

    //Password form values
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    //Track the password update status
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    /**
     * Validates the password form and updates
     * the user's password through Firebase.
     */
    const handleChangePassword = async () => {

        //Prevent duplicate requests
        if (loading) return;

        //Clear previous feedback
        setError('');
        setSuccess('');

        //Validate required fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            setError('Please complete all fields.');
            return;
        }

        //Validate the minimum password length
        if (newPassword.length < 8) {
            setError('Your new password must contain at least 8 characters.');
            return;
        }

        //Ensure that both new passwords match
        if (newPassword !== confirmPassword) {
            setError('The new passwords do not match.');
            return;
        }

        //Prevent reuse of the current password
        if (currentPassword === newPassword) {
            setError('Your new password must be different from your current password.');
            return;
        }

        setLoading(true);

        try {

            //Verify the current password and updates it
            await changeUserPassword(currentPassword, newPassword);

            // Clears sensitive information from the form.
            setCurrentPassword('');
            setNewPassword('');
            setConfirmPassword('');

            //Display successful password update feedback
            setSuccess('Your password has been updated successfully.');

        } catch (err: unknown) {

            //Handles Firebase authentication errors
            if (err instanceof FirebaseError) {

                switch (err.code) {

                    case 'auth/wrong-password':
                    case 'auth/invalid-credential':
                        setError('Your current password is incorrect.');
                        break;

                    case 'auth/weak-password':
                        setError('Please choose a stronger password.');
                        break;

                    case 'auth/password-does-not-meet-requirements':
                        setError('Your password does not meet the security requirements.');
                        break;

                    case 'auth/too-many-requests':
                        setError('Too many attempts. Please try again later.');
                        break;

                    case 'auth/network-request-failed':
                        setError('Please check your internet connection.');
                        break;

                    case 'auth/requires-recent-login':
                    case 'auth/user-token-expired':
                        setError('Please sign in again before changing your password.');
                        break;

                    default:
                        setError('Unable to update your password. Please try again.');
                }

            } else {
                setError('An unexpected error occurred.');
            }

        } finally {
            setLoading(false);
        }
    };

    return (
        <ScreenContainer>

            {/* Returns the user to their profile. */}
            <BackLink
                label="‹ Back to Profile"
                destination="/profile"
                disabled={loading}
            />

            {/* Displays the screen heading. */}
            <ScreenHeader
                title="Change Password"
                description="Enter your current password and choose a new password for your SafeBite account."
            />

            {/* Current account password. */}
            <FormInput
                label="Current Password"
                placeholder="Enter your current password"
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
            />

            {/* New account password. */}
            <FormInput
                label="New Password"
                placeholder="Enter your new password"
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry
                autoComplete="new-password"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
                helperText="Your password must contain at least 8 characters."
            />

            {/* Confirms the new password. */}
            <FormInput
                label="Confirm New Password"
                placeholder="Confirm your new password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry
                autoComplete="new-password"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading}
            />

            {/* Displays validation and authentication errors. */}
            <FeedbackMessage message={error} />

            {/* Displays successful password update feedback. */}
            <FeedbackMessage
                message={success}
                type="success"
            />

            {/* Submits the password change request. */}
            <PrimaryButton
                title="Update Password"
                onPress={handleChangePassword}
                loading={loading}
            />
        </ScreenContainer>
    );
}