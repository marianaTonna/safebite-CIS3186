/**
 * Provides a reusable screen heading with an optional description and consistent styling.
 */

import { View, Text } from 'react-native';
import { styles } from '../styles/screen-header.styles';

// Defines the properties accepted by the component.
interface ScreenHeaderProps {
    title: string;
    description?: string;
}

export default function ScreenHeader({
    title,
    description
}: ScreenHeaderProps) {

    return (
        <View style={styles.container}>

            {/* Displays the screen title. */}
            <Text
                style={styles.title}
                accessibilityRole="header"
            >
                {title}
            </Text>

            {/* Displays an optional screen description. */}
            {description && (
                <Text style={styles.description}>
                    {description}
                </Text>
            )}

        </View>
    );
}