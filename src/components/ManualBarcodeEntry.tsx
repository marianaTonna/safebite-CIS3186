import { useState } from 'react';
import { Button, Card, HelperText } from 'react-native-paper';
import { styles } from '../styles/manual-barcode-entry.styles';
import { cleanBarcode, getBarcodeError } from '../utils/barcode';
import FormInput from './FormInput';
import PrimaryButton from './PrimaryButton';

interface ManualBarcodeEntryProps {
    onSubmit: (barcode: string) => void;
    onCancel?: () => void;
    autoFocus?: boolean;
}

export default function ManualBarcodeEntry({
    onSubmit,
    onCancel,
    autoFocus = false,
}: ManualBarcodeEntryProps) {

    const [barcode, setBarcode] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        const problem = getBarcodeError(barcode);

        if (problem !== '') {
            setError(problem);
            return;
        }

        setError('');
        onSubmit(cleanBarcode(barcode));
    };

    return (
        <Card mode="elevated" style={styles.card}>
            <Card.Content>
                <FormInput
                    label="Barcode number"
                    placeholder="e.g. 5000159484695"
                    value={barcode}
                    onChangeText={(text) => {
                        setBarcode(text);
                        setError('');
                    }}
                    onSubmitEditing={handleSubmit}
                    keyboardType="number-pad"
                    returnKeyType="search"
                    maxLength={16}
                    autoFocus={autoFocus}
                    error={error !== ''}
                    helperText={error === '' ? 'Type the digits printed under the barcode.' : undefined}
                />

                {error !== '' && (
                    <HelperText type="error" visible style={styles.error}>
                        {error}
                    </HelperText>
                )}

                <PrimaryButton title="Check Product" onPress={handleSubmit} />

                {onCancel && (
                    <Button mode="text" onPress={onCancel} style={styles.cancel}>
                        Cancel
                    </Button>
                )}
            </Card.Content>
        </Card>
    );
}
