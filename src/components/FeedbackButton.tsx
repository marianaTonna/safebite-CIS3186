import { usePathname } from 'expo-router';
import { useState } from 'react';
import { Button, FAB, Modal, Portal, Text, TextInput } from 'react-native-paper';

import { submitFeedback } from '../services/feedbackService';
import { styles } from '../styles/feedback-button.styles';
import FeedbackMessage from './FeedbackMessage';
import PrimaryButton from './PrimaryButton';

const MAX_LENGTH = 500;

export default function FeedbackButton() {
    const pathname = usePathname();

    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);

    const openPopup = () => {
        setMessage('');
        setError('');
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
            await submitFeedback(message, pathname);
            setSent(true);
        } catch (err) {
            console.log('Feedback could not be sent:', err);
            setError('Your feedback could not be sent. Please try again.');
        }

        setLoading(false);
    };

    return (
        <>
            <FAB
                icon="message-text-outline"
                style={styles.fab}
                color="#FFFFFF"
                onPress={openPopup}
                accessibilityLabel="Share your feedback"
            />

            <Portal>
                <Modal
                    visible={visible}
                    onDismiss={closePopup}
                    contentContainerStyle={styles.popup}
                >
                    <Text variant="titleLarge" style={styles.title}>
                        Share your feedback
                    </Text>

                    <Text variant="bodyMedium" style={styles.subtitle}>
                        Help us improve SafeBite by sharing your suggestions or reporting an issue.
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
                </Modal>
            </Portal>
        </>
    );
}
