import { router, usePathname } from 'expo-router';
import { View } from 'react-native';
import { Button, IconButton, Icon, Text } from 'react-native-paper';
import { ui } from '../styles/home.styles';
import { Colours as c } from '../constants/colours';
export default function AuthBranding() {
    const path = usePathname();
    return (
        <View style={[ui.stack, { padding: 16 }]}>
            <View style={ui.row}>
                <IconButton
                    icon="arrow-left"
                    accessibilityLabel="Back"
                    style={ui.round}
                    onPress={() =>
                        router.navigate(path === '/forgot-password' ? '/login' : '/welcome')
                    }
                />
                <View style={[ui.row, ui.grow, { justifyContent: 'center', marginRight: 44 }]}>
                    <Icon source="shield-check" color={c.primary} size={22} />
                    <Text variant="titleMedium" style={ui.bold}>
                        SafeBite
                    </Text>
                </View>
            </View>
            {path !== '/forgot-password' && (
                <View style={[ui.row, { padding: 4, backgroundColor: c.border, borderRadius: 32 }]}>
                    {(['/register', '/login'] as const).map((route) => (
                        <Button
                            style={ui.grow}
                            key={route}
                            mode={path === route ? 'contained' : 'text'}
                            onPress={() => path !== route && router.replace(route)}
                        >
                            {route === '/login' ? 'Sign in' : 'Register'}
                        </Button>
                    ))}
                </View>
            )}
        </View>
    );
}
