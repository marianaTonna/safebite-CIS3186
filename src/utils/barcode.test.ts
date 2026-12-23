import { expect, it } from '@jest/globals';
import { cleanBarcode, getBarcodeError, isValidBarcode } from './barcode';

it.each(['96385074', '036000291452', '4006381333931', '10012345000017'])(
    'accepts %s and rejects an altered check digit',
    code => {
        expect(isValidBarcode(code)).toBe(true);
        expect(getBarcodeError(code)).toBe('');
        expect(isValidBarcode(code.slice(0, -1) + '0')).toBe(false);
    }
);

it('removes spaces and hyphens without losing leading zeroes', () => {
    const input = ' 0360-0029 1452 ';
    expect(cleanBarcode(input)).toBe('036000291452');
    expect(isValidBarcode(input)).toBe(true);
});

it.each(['', ' - ', '1234567', '123456789', '400638133393X', '123456789012345'])(
    'explains invalid input "%s"',
    input => {
        expect(isValidBarcode(input)).toBe(false);
        expect(getBarcodeError(input)).not.toBe('');
    }
);
