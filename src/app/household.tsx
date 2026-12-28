import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Button, Card, Checkbox, Text } from 'react-native-paper';
import BackLink from '../components/BackLink';
import FeedbackMessage from '../components/FeedbackMessage';
import ScreenContainer from '../components/ScreenContainer';
import ScreenHeader from '../components/ScreenHeader';
import { useAuth } from '../context/AuthContext';
import { defaultHousehold, MAX_MEMBERS, type HouseholdChange } from '../services/householdService';
import { householdError, saveHousehold } from '../services/userService';
import { ui } from '../styles/home.styles';

export default function HouseholdScreen() {
    const router = useRouter();
    const { userProfile } = useAuth();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [removing, setRemoving] = useState('');
    const { includeOwner, members } = userProfile?.household ?? defaultHousehold;
    const people = [{ id: 'owner', name: 'You', selected: includeOwner }, ...members];

    async function apply(change: HouseholdChange) {
        if (busy) return;
        setBusy(true);
        setError('');
        try {
            await saveHousehold(change);
            setRemoving('');
        } catch (e) {
            setError(householdError(e));
        } finally {
            setBusy(false);
        }
    }

    return (
        <ScreenContainer>
            <BackLink label="Back to Profile" destination="/profile" />
            <ScreenHeader title="Household"
                description="Choose who to check when scanning, searching and viewing products. Selections save automatically. New people are selected by default." />
            <FeedbackMessage message={userProfile ? error : 'Allergy profile unavailable.'} />
            {userProfile && people.map(person => (
                <Card key={person.id} mode="outlined">
                    <Checkbox.Item
                        label={person.name}
                        status={person.selected ? 'checked' : 'unchecked'}
                        disabled={busy}
                        onPress={() => apply({ type: 'toggle', id: person.id })}
                    />
                    <View style={ui.wrap}>
                        <Button disabled={busy} onPress={() => router.push(person.id === 'owner'
                            ? '/allergies' : { pathname: '/allergies', params: { person: person.id } })}>
                            Edit allergies
                        </Button>
                        {person.id !== 'owner' && (
                            <Button disabled={busy} onPress={() => setRemoving(person.id)}>Remove</Button>
                        )}
                    </View>
                    {removing === person.id && (
                        <Card.Content>
                            <Text>Remove {person.name} and their allergy preferences?</Text>
                            <View style={ui.wrap}>
                                <Button disabled={busy} onPress={() => setRemoving('')}>Cancel</Button>
                                <Button disabled={busy} onPress={() => apply({ type: 'remove', id: person.id })}>
                                    Confirm removal
                                </Button>
                            </View>
                        </Card.Content>
                    )}
                </Card>
            ))}
            <Button mode="contained" icon="account-plus-outline"
                disabled={!userProfile || busy || members.length >= MAX_MEMBERS}
                onPress={() => router.push({ pathname: '/allergies', params: { person: 'new' } })}>
                Add person ({members.length}/{MAX_MEMBERS})
            </Button>
            <Text>Keep at least one person selected. Always check the packaging.</Text>
        </ScreenContainer>
    );
}
