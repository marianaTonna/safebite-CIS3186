/**
 * Screen Container Component
 *
 * Provides a consistent scrollable layout using
 * the central Material Design 3 theme.
 */

import type { ScrollViewProps } from 'react-native';
import { ScrollView } from 'react-native';
import { useTheme } from 'react-native-paper';
import { styles } from '../styles/screen-container.styles';

//Define the supported screen layout variants.
interface ScreenContainerProps extends ScrollViewProps {
    variant?: 'default' | 'auth';
}

export default function ScreenContainer({
    children,
    variant = 'default',
    contentContainerStyle,
    style,
    ...scrollViewProps
}: ScreenContainerProps) {

    //Retrieve the central Material 3 theme
    const theme = useTheme();

    return (
        <ScrollView
            {...scrollViewProps}
            style={[
                styles.scrollView,
                { backgroundColor: theme.colors.background },
                style
            ]}
            contentContainerStyle={[
                styles.container,
                variant === 'auth' && styles.authContainer,
                contentContainerStyle
            ]}
            keyboardShouldPersistTaps={
                scrollViewProps.keyboardShouldPersistTaps ?? 'handled'
            }
        >
            {children}
        </ScrollView>
    );
}