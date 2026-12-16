import { View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { AllergenResult, Verdict } from '../services/allergenService';
import { styles } from '../styles/verdict-banner.styles';

const VERDICTS: Record<Verdict, { icon: string; title: string; background: string; colour: string }> = {
    contains: {
        icon: 'close-circle',
        title: 'Not safe for you',
        background: '#FDE7E7',
        colour: '#B91C1C'
    },
    'may-contain': {
        icon: 'alert',
        title: 'Use caution',
        background: '#FFF1D6',
        colour: '#8A5300'
    },
    'no-match': {
        icon: 'check-circle',
        title: 'None of your allergens listed',
        background: '#EDF6F0',
        colour: '#287A50'
    },
    unknown: {
        icon: 'help-circle',
        title: "Can't confirm",
        background: '#EEEEEE',
        colour: '#4A4F57'
    }
};

function getMessage(result: AllergenResult): string {
    const names = (list: { label: string }[]) => list.map(a => a.label).join(', ');

    if (result.verdict === 'contains') {
        return `Contains ${names(result.contains)}.`;
    }

    if (result.verdict === 'may-contain') {
        return `May contain traces of ${names(result.mayContain)}.`;
    }

    if (result.verdict === 'no-match') {
        return result.missingIngredients
            ? 'The ingredient list is missing, so this may be incomplete. Check the packaging.'
            : 'Based on the listed ingredients. Always double-check the label.';
    }

    return result.missingIngredients
        ? 'This product has no ingredient or allergen information yet. Check the packaging.'
        : 'No allergen information was found for this product. Check the packaging.';
}

export default function VerdictBanner({ result }: { result: AllergenResult }) {

    const verdict = VERDICTS[result.verdict];
    const message = getMessage(result);

    return (
        <View
            style={[styles.banner, { backgroundColor: verdict.background, borderColor: verdict.colour }]}
            accessible
            accessibilityRole="alert"
            accessibilityLabel={`${verdict.title}. ${message}`}
        >
            <Icon source={verdict.icon} size={36} color={verdict.colour} />

            <View style={styles.textContainer}>
                <Text variant="titleMedium" style={[styles.title, { color: verdict.colour }]}>
                    {verdict.title}
                </Text>
                <Text variant="bodyMedium" style={styles.message}>
                    {message}
                </Text>
            </View>
        </View>
    );
}
