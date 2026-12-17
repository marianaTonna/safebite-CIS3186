import { Image } from 'expo-image';
import { router } from 'expo-router';
import { View } from 'react-native';
import { Button, Icon, Text, Avatar } from 'react-native-paper';
import ScreenContainer from '../components/ScreenContainer';
import { ui } from '../styles/home.styles';
import { Colours as c } from '../constants/colours';
export default function Welcome() {
    return (
        <ScreenContainer
            contentContainerStyle={[ui.stack, { justifyContent: 'space-between', maxWidth: 480 }]}
        >
            <View style={ui.row}>
                <Avatar.Icon size={40} icon="shield-check" />
                <Text variant="titleLarge" style={[ui.bold, ui.grow]}>
                    SafeBite
                </Text>
                <Button onPress={() => router.push('/login')}>Skip</Button>
            </View>
            {/* Clip to the illustration within the supplied 373 x 829 Stitch reference. */}
            <View style={{ aspectRatio: 304 / 217, overflow: 'hidden', borderRadius: 20 }}>
                <Image
                    source={require('../../assets/welcome.png')}
                    style={{
                        width: '122.7%',
                        aspectRatio: 373 / 829,
                        left: '-12.5%',
                        top: '-80%',
                        position: 'absolute',
                    }}
                    accessible={false}
                />
            </View>
            <Text style={[ui.center, ui.title, { fontSize: 29 }]}>
                Shop with clarity,{'\n'}every aisle
            </Text>
            <Text style={ui.center} variant="bodyLarge">
                Scan barcodes, spot your allergens and explore alternatives tailored to your
                profile.
            </Text>
            <View style={ui.row}>
                {['Instant scan', 'Smart swaps', '14 allergens'].map((label, i) => (
                    <View
                        key={label}
                        style={[
                            ui.grow,
                            ui.panel,
                            { padding: 9, backgroundColor: [c.surface, c.wash, c.primaryLight][i] },
                        ]}
                    >
                        <Icon
                            source={['barcode-scan', 'swap-horizontal', 'format-list-checks'][i]}
                            size={20}
                        />
                        <Text variant="labelMedium">{label}</Text>
                    </View>
                ))}
            </View>
            <View style={{ gap: 10 }}>
                <Button
                    mode="contained"
                    contentStyle={{ height: 48 }}
                    onPress={() => router.push('/register')}
                >
                    Create free account
                </Button>
                <Button
                    mode="outlined"
                    contentStyle={{ height: 48 }}
                    onPress={() => router.push('/login')}
                >
                    Sign in
                </Button>
                <Text variant="bodySmall" style={ui.center}>
                    Always check original product packaging before consuming.
                </Text>
            </View>
        </ScreenContainer>
    );
}
