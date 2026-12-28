import { afterEach, expect, it, jest } from '@jest/globals';
import { getAlternativeProducts, lookupProduct, searchProducts } from './productService';

afterEach(() => {
    jest.restoreAllMocks();
});

it('keeps scan details and category data in the same product', async () => {
    const product = {
        ingredients_text: 'Sucre', ingredients_lc: 'fr', ingredients: [{ id: 'en:sugar' }],
        categories_tags: ['en:sweets'], quantity: '50 g', image_front_url: 'large'
    };
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => ({ status: 1, product })
    } as Response);
    expect(await lookupProduct('96385074')).toMatchObject({
        status: 'found',
        product: {
            barcode: '96385074', ingredients: 'Sugar', originalIngredients: 'Sucre',
            translatedFrom: 'French', categoryTags: ['en:sweets'], quantity: '50 g', imageUrl: 'large'
        }
    });
});

it('distinguishes a missing product from a failed request', async () => {
    jest.spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce({ status: 404 } as Response)
        .mockRejectedValueOnce(new Error('Offline'));
    expect(await lookupProduct('96385074')).toEqual({ status: 'not-found' });
    expect(await lookupProduct('96385074')).toEqual({ status: 'error' });
});

it('reads search tags and trims the English ingredient list', async () => {
    const hits = [{ code: '96385074', ingredients_text_en: ' Rice ', traces: ['en:milk'] }];
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => ({ hits })
    } as Response);
    expect((await searchProducts('rice')).products[0]).toMatchObject({
        ingredients: 'Rice', traceTags: ['en:milk']
    });
});

it('excludes incomplete products and matching tags from alternatives', async () => {
    const hits = [
        { code: '1', ingredients_n: 2, allergens: ['en:fish'] },
        { code: '2', ingredients_text: 'Rice', traces: ['en:milk'] },
        { code: '3', ingredients_text: 'Rice' }
    ];
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => ({ hits })
    } as Response);
    const { products } = await searchProducts('rice');
    const source = { ...products[0], barcode: '4', categoryTags: ['en:rice'] };
    const alternatives = await getAlternativeProducts(source, ['milk'], ['en:milk']);
    expect(alternatives.map(p => p.barcode)).toEqual(['3']);
});

it('only suggests confirmed English lists without custom matches', async () => {
    const hits = [
        { code: '1', ingredients_text: 'Riz', lang: 'fr' },
        { code: '2', ingredients_text_en: 'Peas' },
        { code: '3', ingredients_text: 'Peanuts', ingredients_lc: 'en' }
    ];
    jest.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true, json: async () => ({ hits })
    } as Response);
    const { products } = await searchProducts('rice');
    const source = { ...products[0], barcode: '4', categoryTags: ['en:rice'] };
    const alternatives = await getAlternativeProducts(source, [], [], [{ name: 'pea', synonyms: [] }]);
    expect(alternatives.map(p => p.barcode)).toEqual(['3']);
});
