/**
 * Screen Container Component
 *
 * Provides a consistent scrollable layout across authentication and user management screens.
 */

import type { ScrollViewProps } from 'react-native';
import { ScrollView } from 'react-native';
import { styles } from '../styles/screen-container.styles';

//Defines the supported screen layout variants.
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

    return (
        <ScrollView
            {...scrollViewProps}
            style={[styles.scrollView, style]}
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