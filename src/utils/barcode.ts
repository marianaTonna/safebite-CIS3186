export function cleanBarcode(input: string): string {
    return input.replace(/[\s-]/g, '');
}

export function isValidBarcode(input: string): boolean {
    const code = cleanBarcode(input);

    if (!/^(\d{8}|\d{12}|\d{13}|\d{14})$/.test(code)) {
        return false;
    }

    const digits = code.split('').map(Number);
    const checkDigit = digits.pop();

    let sum = 0;
    let weight = 3;

    for (let i = digits.length - 1; i >= 0; i--) {
        sum += digits[i] * weight;
        weight = weight === 3 ? 1 : 3;
    }

    return (10 - (sum % 10)) % 10 === checkDigit;
}

export function getBarcodeError(input: string): string {
    const code = cleanBarcode(input);

    if (code.length === 0) {
        return 'Enter the number under the barcode.';
    }

    if (!/^\d+$/.test(code)) {
        return 'Barcodes only contain numbers.';
    }

    if (code.length < 13 && !isValidBarcode(code)) {
        return `You've typed ${code.length} digits. Most food barcodes have 13, so check you haven't missed one.`;
    }

    if (code.length > 14) {
        return `You've typed ${code.length} digits. Most food barcodes have 13, so check you haven't added an extra one.`;
    }

    if (!isValidBarcode(code)) {
        return "That number doesn't match a real barcode. Check each digit against the packet.";
    }

    return '';
}

// Open Food Facts removes leading zeroes, then pads short codes to 8 or 13 digits.
export function normaliseBarcode(input: string): string {
    const code = cleanBarcode(input);
    if (!/^\d+$/.test(code)) throw new Error('Invalid barcode.');
    const digits = code.replace(/^0+/, '');
    return digits.padStart(digits.length <= 8 ? 8 : 13, '0');
}

// Ordinary products retain their existing document IDs.
export function productKey({ barcode, variantId }: { barcode: string; variantId?: string }) {
    return variantId ? normaliseBarcode(barcode) + ':' + variantId : barcode;
}
