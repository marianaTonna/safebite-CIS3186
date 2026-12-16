/**
 * Authentication Branding Component
 *
 * Displays the SafeBite branding on authentication screens.
 */

import { View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { styles } from '../styles/auth-branding.styles';
import { Colours } from '@/constants/colours';

export default function AuthBranding() {

    return (
        <View style={styles.container}>

            {/* SafeBite logo container. */}
            <View style={styles.logoContainer}>
                <Icon
                    source="shield-check-outline"
                    size={40}
                    color={Colours.textOnPrimary}
                />
            </View>

            {/* Application name. */}
            <Text
                variant="displaySmall"
                style={styles.brand}
            >
                SafeBite
            </Text>

            {/* Application tagline. */}
            <Text
                variant="bodyMedium"
                style={styles.tagline}
            >
                Shop with your allergies in mind.
            </Text>

        </View>
    );
}