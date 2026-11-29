/**
 * Provides a reusable navigation link for returning to another application screen.
 */

import { useRouter, type Href } from 'expo-router';
import { Pressable, Text } from 'react-native';
import { styles } from '../styles/back-link.styles';

//Define the properties accepted by the component
interface BackLinkProps {
    label: string;
    destination: Href;
    disabled?: boolean;
}

export default function BackLink({
    label,
    destination,
    disabled = false
}: BackLinkProps) {

    //Provide navigation between application screens
    const router = useRouter();

    return (
        <Pressable
            onPress={() => router.replace(destination)}
            disabled={disabled}
            accessibilityRole="link"
            accessibilityState={{ disabled }}
            style={disabled && styles.disabled}
        >
            <Text style={styles.backText}>
                {label}
            </Text>
        </Pressable>
    );
}