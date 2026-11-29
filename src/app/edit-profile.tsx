/**
 * Edit Profile Screen
 * Allows authenticated users to update their personal information.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import FormInput from '@/components/FormInput';
import PrimaryButton from '@/components/PrimaryButton';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';

export default function EditProfileScreen() {

    //Provides navigation between screens.
    const router = useRouter();

    //Retrieves the authenticated user's profile.
    const { userProfile } = useAuth();

    //Stores the user's editable full name.
    const [fullName, setFullName] = useState(
        userProfile?.fullName ?? ''
    );

    //Tracks the saving process.
    const [saving, setSaving] = useState(false);

    //Stores validation and update errors.
    const [error, setError] = useState('');

    /**
     * Validates and saves the updated personal information.
     */
    async function handleSave() {

        if (!userProfile || saving) {
            return;
        }

        setError('');

        //validates the entered full name
        if (fullName.trim().length < 2) {
            setError('Please enter a valid full name.');
            return;
        }

        setSaving(true);

        try {
            //Updates the user's personal info
            await updateUserProfile(fullName);

            //Returns to the profile screen
            router.replace('/profile');

        } catch (error) {
            console.error('Profile update failed:', error);

            setError(
                'Unable to complete the profile update. Please try again.'
            );

        } finally {
            setSaving(false);
        }
    }

    // Prevents editing when the profile is unavailable.
    if (!userProfile) {
        return (
            <ScreenContainer variant="auth">                <FeedbackMessage
                message="Your profile is currently unavailable."
            />

                {/* Returns to the profile screen. */}
                <BackLink
                    label="Back to Profile"
                    destination="/profile"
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
                disabled={saving}
            />

            {/* Screen heading. */}
            <ScreenHeader
                title="Edit Profile"
                description="Update your personal information."
            />

            {/* Editable full name field. */}
            <FormInput
                label="Full Name"
                value={fullName}
                onChangeText={setFullName}
                placeholder="Enter your full name"
                autoCapitalize="words"
                maxLength={100}
                editable={!saving}
            />

            {/* Read-only email address field. */}
            <FormInput
                label="Email Address"
                value={userProfile.email}
                editable={false}
                helperText="Your email address is linked to your account and cannot be changed from this screen."
            />

            {/* Displays validation or operation errors. */}
            <FeedbackMessage message={error} />

            {/* Saves the updated profile information. */}
            <PrimaryButton
                title="Save Changes"
                onPress={handleSave}
                loading={saving}
            />

        </ScreenContainer>
    );
}