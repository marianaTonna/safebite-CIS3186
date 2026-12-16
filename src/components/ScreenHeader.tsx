import { View } from 'react-native';
import { Text, useTheme } from 'react-native-paper';
import { styles } from '../styles/screen-header.styles';

//Define the properties accepted by the screen header
interface ScreenHeaderProps {
    title: string;
    description?: string;
}

/**
 * Reusable screen header using Material 3 typography
 */
export default function ScreenHeader({ title, description }: ScreenHeaderProps) {
    //Retrieve the central Material 3 theme.
    const theme = useTheme();

    return (
        <View style={styles.container}>
            <Text
                variant="headlineSmall"
                accessibilityRole="header"
                style={{ fontWeight: '700', color: theme.colors.secondary }}
            >
                {title}
            </Text>

            {/* Displays an optional screen description. */}
            {description && (
                <Text
                    variant="bodyMedium"
                    style={[styles.description, { color: theme.colors.onSurfaceVariant }]}
                >
                    {description}
                </Text>
            )}
        </View>
    );
}
