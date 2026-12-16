/**
 * Allergy Management Screen
 * Allows authenticated users to manage their allergen
 * preferences using Material Design 3 components.
 */

import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { ActivityIndicator, Card, Checkbox, Chip, Divider, Icon, Text, useTheme } from 'react-native-paper';
import PrimaryButton from '../components/PrimaryButton';
import { ALLERGENS } from '../constants/allergens';
import { useAuth } from '../context/AuthContext';
import { updateUserAllergens } from '../services/userService';
import { styles } from '../styles/allergies.styles';

export default function AllergiesScreen() {

    //Provide navigation and Material 3 theme colours.
    const router = useRouter();
    const theme = useTheme();

    //Retrieve the authenticated user's profile.
    const { userProfile, loading } = useAuth();

    //Initialise selections using the saved allergy profile.
    const [selectedAllergens, setSelectedAllergens] =
        useState<string[]>(userProfile?.allergens ?? []);

    //Track the saving operation and any errors.
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    /**
     * Adds or removes an allergen from the selection.
     */
    function toggleAllergen(allergenId: string) {

        setSelectedAllergens(previous =>
            previous.includes(allergenId)
                ? previous.filter(id => id !== allergenId)
                : [...previous, allergenId]
        );
    }

    /**
     * Saves the selected allergens to Firestore.
     */
    async function handleSave() {

        if (!userProfile || saving) {
            return;
        }

        setError('');
        setSaving(true);

        try {
            await updateUserAllergens(selectedAllergens);

            // Returns the user to their profile.
            router.replace('/profile');

        } catch (error) {
            console.error('Allergy update failed:', error);

            setError(
                'Unable to save your allergies. Please try again.'
            );

        } finally {
            setSaving(false);
        }
    }

    //Display a loading indicator while retrieving the profile.
    if (loading) {
        return (
            <View style={[
                styles.loadingContainer,
                { backgroundColor: theme.colors.background }
            ]}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    //Prevent editing when the profile is unavailable.
    if (!userProfile) {
        return (
            <ScreenContainer>

                <BackLink
                    label="Back to Profile"
                    destination="/profile"
                />

                <FeedbackMessage
                    message="Your allergy profile is currently unavailable."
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

            {/* Screen heading and instructions. */}
            <ScreenHeader
                title="My Allergies"
                description="Select the allergens you need to avoid."
            />

            {/* Displays the number of selected allergens. */}
            <Chip
                icon="check-circle-outline"
                style={[
                    styles.selectionChip,
                    {
                        backgroundColor:
                            theme.colors.primaryContainer
                    }
                ]}
                textStyle={{
                    color: theme.colors.onPrimaryContainer
                }}
            >
                {selectedAllergens.length} allergens selected
            </Chip>

            {/* Groups all supported allergen categories. */}
            <Card mode="outlined" style={styles.card}>

                {ALLERGENS.map((allergen, index) => {

                    const isSelected =
                        selectedAllergens.includes(allergen.id);

                    return (
                        <View key={allergen.id}>

                            {/* Separates individual allergen options. */}
                            {index > 0 && <Divider />}

                            <Checkbox.Item
                                label={allergen.label}
                                status={
                                    isSelected
                                        ? 'checked'
                                        : 'unchecked'
                                }
                                onPress={() =>
                                    toggleAllergen(allergen.id)
                                }
                                disabled={saving}
                                position="trailing"
                                mode="android"
                                labelStyle={styles.allergenLabel}
                                style={[
                                    styles.allergenOption,
                                    isSelected && {
                                        backgroundColor:
                                            theme.colors.primaryContainer
                                    }
                                ]}
                            />

                        </View>
                    );
                })}

            </Card>

            {/* Provides an important food safety reminder. */}
            <View style={[
                styles.disclaimerContainer,
                {
                    backgroundColor:
                        theme.colors.secondaryContainer
                }
            ]}>

                <Icon
                    source="information-outline"
                    size={24}
                    color={theme.colors.onSecondaryContainer}
                />

                <Text
                    variant="bodySmall"
                    style={[
                        styles.disclaimer,
                        {
                            color:
                                theme.colors.onSecondaryContainer
                        }
                    ]}
                >
                    Always check the physical product packaging
                    before consumption.
                </Text>

            </View>

            {/* Displays operation errors. */}
            <FeedbackMessage message={error} />

            {/* Saves the updated allergy profile. */}
            <PrimaryButton
                title="Save Allergies"
                onPress={handleSave}
                loading={saving}
            />

        </ScreenContainer>
    );
}