import { usePathname, useRouter } from 'expo-router';
import { View, Pressable } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { Colours as c } from '../constants/colours';
import { ui } from '../styles/home.styles';

const destinations = [
    ['/', 'Home', 'home'],
    ['/search', 'Search', 'magnify'],
    ['/scan', 'Scan', 'barcode-scan'],
    ['/shopping-list', 'List', 'shopping-outline'],
    ['/profile', 'Profile', 'account-outline'],
] as const;
export default function Navigation() {
    const path = usePathname();
    const router = useRouter();
    return (
        <View
            style={[
                ui.row,
                {
                    backgroundColor: c.surface,
                    borderTopWidth: 1,
                    borderColor: c.border,
                    paddingVertical: 6,
                },
            ]}
        >
            {destinations.map(([route, label, icon]) => {
                const active = path === route;
                const scan = route === '/scan';
                return (
                    <Pressable
                        key={route}
                        accessibilityRole="tab"
                        accessibilityState={{ selected: active }}
                        accessibilityLabel={label}
                        onPress={() => {
                            if (!active) router.navigate(route);
                        }}
                        style={[
                            ui.grow,
                            { alignItems: 'center', minHeight: 48, justifyContent: 'center' },
                        ]}
                    >
                        <View
                            style={
                                scan
                                    ? {
                                          backgroundColor: c.primary,
                                          padding: 14,
                                          borderRadius: 32,
                                          marginTop: -14,
                                          elevation: 4,
                                      }
                                    : active
                                      ? {
                                            backgroundColor: c.blush,
                                            borderRadius: 20,
                                            paddingHorizontal: 14,
                                        }
                                      : undefined
                            }
                        >
                            <Icon
                                source={icon}
                                size={scan ? 26 : 22}
                                color={scan ? c.surface : c.primary}
                            />
                        </View>
                        {!scan && (
                            <Text variant="labelSmall" style={active && ui.bold}>
                                {label}
                            </Text>
                        )}
                    </Pressable>
                );
            })}
        </View>
    );
}
