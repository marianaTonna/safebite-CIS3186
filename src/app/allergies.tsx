/**
 * Allergy Management Screen
 * Allows authenticated users to manage their allergen
 * preferences using Material Design 3 components.
 */

import { ui } from '../styles/home.styles';
import BackLink from '@/components/BackLink';
import FeedbackMessage from '@/components/FeedbackMessage';
import ScreenContainer from '@/components/ScreenContainer';
import ScreenHeader from '@/components/ScreenHeader';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View, Pressable } from 'react-native';
import { ActivityIndicator, Button, Chip, Icon, Text, TextInput, useTheme } from 'react-native-paper';
import PrimaryButton from '../components/PrimaryButton';
import { ALLERGENS } from '../constants/allergens';
import { useAuth } from '../context/AuthContext';
import { updateUserAllergens } from '../services/userService';
import { MAX_CUSTOM, validateCustom } from '../utils/customAllergens';
import { styles } from '../styles/allergies.styles';

export default function AllergiesScreen() {
    //Provide navigation and Material 3 theme colours.
    const router = useRouter();
    const { setup } = useLocalSearchParams<{ setup?: string }>();
    const theme = useTheme();

    //Retrieve the authenticated user's profile.
    const { userProfile, loading } = useAuth();

    //Initialise selections using the saved allergy profile.
    // Use the live profile until the first edit, including when Firestore loads late.
    const [selection, setSelectedAllergens] = useState<string[]>();
    const selectedAllergens = selection ?? userProfile?.allergens ?? [];
    const [draft, setDraft] = useState<{ name: string; aliases: string }[]>();
    const rows = draft ?? (userProfile?.customAllergens ?? []).map(item => ({
        name: item.name, aliases: item.synonyms.join(', ')
    }));

    function editRow(index: number, patch: Partial<typeof rows[number]>) {
        setDraft(rows.map((row, i) => i === index ? { ...row, ...patch } : row));
        setError('');
    }

    //Track the saving operation and any errors.
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    /**
     * Adds or removes an allergen from the selection.
     */
    function toggleAllergen(allergenId: string) {
        setSelectedAllergens(
            selectedAllergens.includes(allergenId)
                ? selectedAllergens.filter((id) => id !== allergenId)
                : [...selectedAllergens, allergenId],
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
        let custom;
        try {
            custom = validateCustom(rows.map(row => ({
                name: row.name,
                synonyms: row.aliases.split(',').filter(value => value.trim())
            })));
        } catch (validationError) {
            setError(validationError instanceof Error ? validationError.message : 'Check your ingredients.');
            return;
        }
        setSaving(true);

        try {
            await updateUserAllergens(selectedAllergens, custom);

            // Returns the user to their profile.
            router.navigate(setup === '1' ? '/' : '/profile');
        } catch (error) {
            console.error('Allergy update failed:', error);

            setError('Unable to save your allergies. Please try again.');
        } finally {
            setSaving(false);
        }
    }

    //Display a loading indicator while retrieving the profile.
    if (loading) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: theme.colors.background }]}>
                <ActivityIndicator size="large" />
            </View>
        );
    }

    //Prevent editing when the profile is unavailable.
    if (!userProfile) {
        return (
            <ScreenContainer>
                <BackLink
                    label={setup === '1' ? 'Skip for now' : 'Back to Profile'}
                    destination={setup === '1' ? '/' : '/profile'}
                />

                <FeedbackMessage message="Your allergy profile is currently unavailable." />
            </ScreenContainer>
        );
    }

    return (
        <ScreenContainer>
            {/* Navigation back to the profile screen. */}
            <BackLink
                label={setup === '1' ? 'Skip for now' : 'Back to Profile'}
                destination={setup === '1' ? '/' : '/profile'}
                disabled={saving}
            />

            {/* Screen heading and instructions. */}
            <ScreenHeader
                title="Select your allergens"
                description="Select the allergens you need to avoid."
            />

            {/* Displays the number of selected allergens. */}
            <Chip
                icon="check-circle-outline"
                style={[
                    styles.selectionChip,
                    {
                        backgroundColor: theme.colors.primaryContainer,
                    },
                ]}
                textStyle={{
                    color: theme.colors.onPrimaryContainer,
                }}
            >
                {selectedAllergens.length + rows.length} allergens selected
            </Chip>

            {/* Groups all supported allergen categories. */}
            <View style={[ui.wrap, { marginBottom: 20 }]}>
                {ALLERGENS.map(({ id, label }) => {
                    const selected = selectedAllergens.includes(id);
                    return (
                        <Pressable
                            key={id}
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: selected }}
                            disabled={saving}
                            onPress={() => toggleAllergen(id)}
                            style={[
                                ui.row,
                                ui.panel,
                                {
                                    flexBasis: '47%',
                                    flexGrow: 1,
                                    minHeight: 54,
                                    padding: 9,
                                    gap: 5,
                                    borderColor: selected
                                        ? theme.colors.secondary
                                        : theme.colors.outlineVariant,
                                    backgroundColor: selected
                                        ? theme.colors.primaryContainer
                                        : theme.colors.surface,
                                },
                            ]}
                        >
                            <Icon
                                size={16}
                                source={
                                    id === 'fish'
                                        ? 'fish'
                                        : id === 'milk'
                                          ? 'cup-water'
                                          : id === 'eggs'
                                            ? 'egg-outline'
                                            : id === 'gluten'
                                              ? 'barley'
                                              : 'sprout-outline'
                                }
                            />
                            <Text variant="labelMedium" style={ui.grow}>
                                {label}
                            </Text>
                            <Icon size={16} source={selected ? 'check-circle' : 'circle-outline'} />
                        </Pressable>
                    );
                })}
            </View>

            <Text variant="titleMedium">Custom ingredients ({rows.length}/{MAX_CUSTOM})</Text>
            <Text variant="bodyMedium">
                Use 2 to 30 characters per name or synonym. Separate synonyms with commas.
                Custom checks use ingredient text and cannot confirm a product is allergen-free.
            </Text>
            {rows.map((row, index) => (
                <View key={index} style={{ gap: 8, marginTop: 12 }}>
                    <TextInput
                        mode="outlined"
                        label={'Ingredient ' + (index + 1)}
                        value={row.name}
                        onChangeText={name => editRow(index, { name })}
                        disabled={saving}
                    />
                    <TextInput
                        mode="outlined"
                        label={'Synonyms for ingredient ' + (index + 1) + ' (optional)'}
                        value={row.aliases}
                        onChangeText={aliases => editRow(index, { aliases })}
                        multiline
                        disabled={saving}
                    />
                    <Button
                        icon="delete-outline"
                        accessibilityLabel={'Remove ' + (row.name || 'ingredient ' + (index + 1))}
                        disabled={saving}
                        onPress={() => {
                            setDraft(rows.filter((_, i) => i !== index));
                            setError('');
                        }}
                    >
                        Remove ingredient
                    </Button>
                </View>
            ))}
            <Button
                icon="plus"
                disabled={saving || rows.length >= MAX_CUSTOM}
                onPress={() => setDraft([...rows, { name: '', aliases: '' }])}
            >
                Add custom ingredient
            </Button>

            {/* Provides an important food safety reminder. */}
            <View
                style={[
                    styles.disclaimerContainer,
                    {
                        backgroundColor: theme.colors.secondaryContainer,
                    },
                ]}
            >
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
                            color: theme.colors.onSecondaryContainer,
                        },
                    ]}
                >
                    Always check the physical product packaging before consumption.
                </Text>
            </View>

            {/* Displays operation errors. */}
            <FeedbackMessage message={error} />

            {/* Saves the updated allergy profile. */}
            <Button disabled={saving} onPress={() => {
                setSelectedAllergens([]);
                setDraft([]);
                setError('');
            }}>
                Clear all allergies
            </Button>
            <PrimaryButton title="Save & continue" onPress={handleSave} loading={saving} />
        </ScreenContainer>
    );
}
