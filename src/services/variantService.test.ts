import { beforeEach, expect, it, jest } from '@jest/globals';
import { getDocsFromServer, getDocFromServer } from 'firebase/firestore';
import { normaliseBarcode, productKey } from '../utils/barcode';
import { checkAllergens } from './allergenService';
import { getProductByBarcode } from './productService';
import { getSelectedProduct, readVariant, scanProducts } from './variantService';

jest.mock('../config/firebase', () => ({ db: {} }));
jest.mock('firebase/firestore', () => ({
    collection: jest.fn(), doc: jest.fn(), getDocsFromServer: jest.fn(), getDocFromServer: jest.fn()
}));
jest.mock('./productService', () => ({ getProductByBarcode: jest.fn() }));

const code = '034000470693';
const id = 'small';
const data = { name: 'Rice', ingredients: 'Rice', language: 'en', traceTags: ['en:milk'] };
const item = { id, data: () => data };
const variant = readVariant('0034000470693', id, data);
const off = { ...variant, variantId: undefined };
const team = jest.mocked(getDocsFromServer);
const lookup = jest.mocked(getProductByBarcode);

function setItems(docs: { id: string; data: () => object }[]) {
    team.mockResolvedValue({ docs } as unknown as Awaited<ReturnType<typeof getDocsFromServer>>);
}

beforeEach(() => {
    jest.resetAllMocks();
    lookup.mockResolvedValue(off);
    setItems([item]);
});

it.each([
    [code, '0034000470693'], ['00000001234567', '01234567'], ['000096385074', '96385074'],
    ['01234567890123', '1234567890123'], ['12345678901234', '12345678901234']
])('normalises %s', (input, expected) => expect(normaliseBarcode(input)).toBe(expected));

it('keeps legacy keys and separates variants', () => {
    expect(productKey(off)).toBe(off.barcode);
    expect(new Set([off, variant, { ...variant, variantId: 'large' }].map(productKey)).size).toBe(3);
});

it('requires a choice for multiple products', async () => {
    expect(await scanProducts(code)).toEqual({ status: 'choose', incomplete: false, products: [off, variant] });
    expect(lookup).toHaveBeenCalledWith(off.barcode);
});

it('auto-selects only a single confirmed result from either source', async () => {
    setItems([]);
    expect(await scanProducts(code)).toEqual({ status: 'found', product: off });
    lookup.mockResolvedValue(null);
    expect(await scanProducts(code)).toEqual({ status: 'not-found' });
    setItems([item]);
    expect(await scanProducts(code)).toEqual({ status: 'found', product: variant });
});

it('never auto-selects after source errors or malformed entries', async () => {
    const partial = { status: 'choose', incomplete: true };
    team.mockRejectedValueOnce(new Error('Denied'));
    expect(await scanProducts(code)).toEqual({ ...partial, products: [off] });
    lookup.mockRejectedValueOnce(new Error('Offline'));
    expect(await scanProducts(code)).toEqual({ ...partial, products: [variant] });
    setItems([{ id, data: () => ({}) }]);
    expect(await scanProducts(code)).toEqual({ ...partial, products: [off] });
    team.mockRejectedValueOnce(new Error('Denied'));
    lookup.mockRejectedValueOnce(new Error('Offline'));
    expect(await scanProducts(code)).toEqual({ ...partial, products: [] });
});

it('never substitutes an ordinary product for a removed variant', async () => {
    jest.mocked(getDocFromServer).mockResolvedValue({ exists: () => false } as Awaited<ReturnType<typeof getDocFromServer>>);
    expect(await getSelectedProduct(code, id)).toBeNull();
    expect(lookup).not.toHaveBeenCalled();
});

it('keeps unverified results unknown unless a warning matches', () => {
    expect(checkAllergens(variant, []).verdict).toBe('unknown');
    expect(checkAllergens(variant, ['milk']).verdict).toBe('may-contain');
    expect(checkAllergens(variant, [], [{ name: 'rice', synonyms: [] }]).verdict).toBe('contains');
});
