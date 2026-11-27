/**
 * Edit Profile Screen
 * Allows authenticated users to update their personal information.
 */

import { useState } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, Text, TextInput, Pressable, ActivityIndicator } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { updateUserProfile } from '../services/userService';
import { Colours } from '../constants/colours';
import { styles } from '../styles/edit-profile.styles';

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
            <ScrollView contentContainerStyle={styles.container}>
                <Text style={styles.error}>
                    Your profile is currently unavailable.
                </Text>

                <Pressable
                    onPress={() => router.replace('/profile')}
                >
                    <Text style={styles.backText}>
                        Back to Profile
                    </Text>
                </Pressable>
            </ScrollView>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>

            {/* Navigation back to the profile screen. */}
            <Pressable
                disabled={saving}
                onPress={() => router.replace('/profile')}
            >
                <Text style={styles.backText}>
                    Back to Profile
                </Text>
            </Pressable>

            {/* Screen heading. */}
            <Text style={styles.title}>
                Edit Profile
            </Text>

            <Text style={styles.description}>
                Update your personal information.
            </Text>

            {/* Editable full name field. */}
            <Text style={styles.label}>
                Full Name
            </Text>

            <TextInput
                style={styles.input}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Enter your full name"
                placeholderTextColor={Colours.textSecondary}
                autoCapitalize="words"
                accessibilityLabel="Full name"
                maxLength={100}
                editable={!saving}
            />

            {/* Read-only email address field. */}
            <Text style={styles.label}>
                Email Address
            </Text>

            <TextInput
                style={[
                    styles.input,
                    styles.disabledInput
                ]}
                value={userProfile.email}
                accessibilityLabel="Email address"
                editable={false}
            />

            <Text style={styles.helperText}>
                Your email address is linked to your account
                and cannot be changed from this screen.
            </Text>

            {/* Displays validation or update errors. */}
            {error !== '' && (
                <Text style={styles.error}>
                    {error}
                </Text>
            )}

            {/* Saves the updated profile information. */}
            <Pressable
                onPress={handleSave}
                disabled={saving}
                style={[
                    styles.saveButton,
                    saving && styles.buttonDisabled
                ]}
            >
                {saving ? (
                    <ActivityIndicator
                        color={Colours.textOnPrimary}
                    />
                ) : (
                    <Text style={styles.saveButtonText}>
                        Save Changes
                    </Text>
                )}
            </Pressable>

        </ScrollView>
    );
}