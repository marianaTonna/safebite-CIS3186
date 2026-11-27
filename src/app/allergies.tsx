/**
 * Allergy Management Screen
 * Allows authenticated users to view, select and update their personal allergen preferences.
 */

import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';

import { ALLERGENS } from '../constants/allergens';
import { Colours } from '../constants/colours';
import { useAuth } from '../context/AuthContext';
import { updateUserAllergens } from '../services/userService';
import { styles } from '../styles/allergies.styles';

export default function AllergiesScreen() {

    //Provides navigation between screens.
    const router = useRouter();

    //Retrieves the authenticated user's profile.
    const { userProfile, loading } = useAuth();

    //Initialises selections using the saved allergy profile.
    const [selectedAllergens, setSelectedAllergens] =
        useState<string[]>(userProfile?.allergens ?? []);

    //Tracks whether the profile is being saved.
    const [saving, setSaving] = useState(false);

    //Stores any error encountered during saving.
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

    //Displays a loading indicator while retrieving the profile.
    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator
                    size="large"
                    color={Colours.primary}
                />
            </View>
        );
    }

    //Prevents editing when the user profile is unavailable.
    if (!userProfile) {
        return (
            <View style={styles.container}>
                <Text style={styles.error}>
                    Your allergy profile is currently unavailable.
                </Text>

                <Pressable
                    onPress={() => router.replace('/profile')}
                >
                    <Text style={styles.backText}>
                        Back to Profile
                    </Text>
                </Pressable>
            </View>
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

            {/* Screen heading and instructions. */}
            <Text style={styles.title}>
                My Allergies
            </Text>

            <Text style={styles.description}>
                Select the allergens you need to avoid.
                SafeBite will use your selections when
                checking food products.
            </Text>

            {/* Displays the number of selected allergens. */}
            <Text style={styles.selectionCount}>
                {selectedAllergens.length} allergens selected
            </Text>

            {/* Displays all supported allergen categories. */}
            {ALLERGENS.map(allergen => {

                const isSelected = selectedAllergens.includes(
                    allergen.id
                );

                return (
                    <Pressable
                        key={allergen.id}
                        disabled={saving}
                        accessibilityRole="checkbox"
                        accessibilityState={{
                            checked: isSelected,
                            disabled: saving
                        }}
                        onPress={() => toggleAllergen(allergen.id)}
                        style={[
                            styles.allergenOption,
                            isSelected && styles.selectedOption
                        ]}
                    >
                        <Text style={styles.allergenLabel}>
                            {allergen.label}
                        </Text>

                        <View style={[
                            styles.checkbox,
                            isSelected && styles.checkedBox
                        ]}>
                            {isSelected && (
                                <Text style={styles.checkmark}>
                                    ✓
                                </Text>
                            )}
                        </View>
                    </Pressable>
                );
            })}

            {/* Provides a food safety reminder. */}
            <Text style={styles.disclaimer}>
                Always check the physical product packaging
                before consumption.
            </Text>

            {/* Displays errors encountered during saving. */}
            {error !== '' && (
                <Text style={styles.error}>
                    {error}
                </Text>
            )}

            {/* Saves the updated allergy profile. */}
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
                        Save Allergies
                    </Text>
                )}
            </Pressable>

        </ScrollView>
    );
}