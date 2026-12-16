import { Href, useRouter } from 'expo-router';
import { Button } from 'react-native-paper';
import { styles } from '../styles/back-link.styles';

//Define the properties accepted by the back link
interface BackLinkProps {
    label: string;
    destination: Href;
    disabled?: boolean;
}

/**
 * Reusable Material 3 navigation button
 */
export default function BackLink({
    label,
    destination,
    disabled = false,
}: BackLinkProps) {

    //Provide access to Expo Router navigation.
    const router = useRouter();

    return (
        <Button
            mode="text"
            icon="arrow-left"
            onPress={() => router.replace(destination)}
            disabled={disabled}
            style={styles.button}
            accessibilityLabel={label}
            accessibilityRole="link"
        >
            {label}
        </Button>
    );
}