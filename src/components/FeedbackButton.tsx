import { usePathname } from 'expo-router';
import { ScrollView, View, KeyboardAvoidingView, Platform } from 'react-native';
import { ui } from '../styles/home.styles';
import { useState } from 'react';
import { Button, List, IconButton, Modal, Portal, Text, TextInput } from 'react-native-paper';

import { submitFeedback } from '../services/feedbackService';
import { styles } from '../styles/feedback-button.styles';
import FeedbackMessage from './FeedbackMessage';
import PrimaryButton from './PrimaryButton';

const topics = ['Product data', 'Barcode scanner', 'Feature idea'];

export default function FeedbackButton() {
    const [topic, setTopic] = useState('');
    const [stars, setStars] = useState(0);
    const prefix = [topic, stars ? stars + '/5' : ''].filter(Boolean).join(' - ');
    const MAX_LENGTH = 500 - (prefix ? prefix.length + 1 : 0);
    const pathname = usePathname();

    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const openPopup = () => {
        setMessage('');
        setError('');
        setTopic('');
        setStars(0);
        setSent(false);
        setVisible(true);
    };

    const closePopup = () => {
        setVisible(false);
    };

    const handleSubmit = async () => {
        if (message.trim() === '') {
            setError('Please enter your feedback before submitting.');
            return;
        }

        setLoading(true);
        setError('');

        try {
            if (message.length > MAX_LENGTH) {
                setError('Please shorten your message.');
                setLoading(false);
                return;
            }
            await submitFeedback(prefix ? prefix + '\n' + message : message, pathname);
            setSent(true);
        } catch (err) {
            console.log('Feedback could not be sent:', err);
            setError('Your feedback could not be sent. Please try again.');
        }

        setLoading(false);
    };

    return (
        <>
            <List.Item
                title="Send feedback"
                description="Report a product or suggest a feature"
                left={(props) => <List.Icon {...props} icon="message-text-outline" />}
                onPress={openPopup}
            />

            <Portal>
                <KeyboardAvoidingView
                    pointerEvents="box-none"
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                >
                    <Modal
                        style={{ justifyContent: 'flex-end' }}
                        visible={visible}
                        onDismiss={closePopup}
                        contentContainerStyle={styles.popup}
                    >
                        <ScrollView keyboardShouldPersistTaps="handled">
                            <IconButton
                                style={{ alignSelf: 'flex-end' }}
                                icon="close"
                                accessibilityLabel="Close feedback"
                                onPress={closePopup}
                            />
                            <Text variant="titleLarge" style={styles.title}>
                                Share your feedback
                            </Text>

                            <Text variant="bodyMedium" style={styles.subtitle}>
                                Help us improve SafeBite by sharing your suggestions or reporting an
                                issue.
                            </Text>

                            {sent ? (
                                <>
                                    <FeedbackMessage
                                        type="success"
                                        message="Thank you! Your feedback has been sent."
                                    />
                                    <PrimaryButton title="Close" onPress={closePopup} />
                                </>
                            ) : (
                                <>
                                    {error !== '' && <FeedbackMessage message={error} />}

                                    <Text style={ui.bold}>Topic</Text>
                                    <View style={ui.wrap}>
                                        {topics.map((t) => (
                                            <Button
                                                compact
                                                key={t}
                                                mode={t === topic ? 'contained' : 'outlined'}
                                                onPress={() => setTopic(t === topic ? '' : t)}
                                            >
                                                {t}
                                            </Button>
                                        ))}
                                    </View>
                                    <Text style={[ui.bold, { marginTop: 12 }]}>
                                        How helpful is SafeBite?
                                    </Text>
                                    <View style={ui.row}>
                                        {[1, 2, 3, 4, 5].map((i) => (
                                            <IconButton
                                                key={i}
                                                style={{ margin: 0 }}
                                                accessibilityLabel={i + ' stars'}
                                                icon={stars >= i ? 'star' : 'star-outline'}
                                                onPress={() => setStars(stars === i ? 0 : i)}
                                            />
                                        ))}
                                    </View>
                                    <TextInput
                                        mode="outlined"
                                        placeholder="Enter your feedback here..."
                                        value={message}
                                        onChangeText={setMessage}
                                        multiline
                                        maxLength={MAX_LENGTH}
                                        style={styles.input}
                                        accessibilityLabel="Feedback"
                                    />

                                    <Text variant="bodySmall" style={styles.counter}>
                                        {message.length} / {MAX_LENGTH}
                                    </Text>

                                    <PrimaryButton
                                        title="Submit Feedback"
                                        onPress={handleSubmit}
                                        loading={loading}
                                    />

                                    <Button mode="text" onPress={closePopup} disabled={loading}>
                                        Cancel
                                    </Button>
                                </>
                            )}
                        </ScrollView>
                    </Modal>
                </KeyboardAvoidingView>
            </Portal>
        </>
    );
}
