import { expect, it } from '@jest/globals';
import { ALLERGENS } from '../constants/allergens';
import { checkAllergens, describeSafety, getAllergenTags } from './allergenService';

const empty = { allergenTags: [], traceTags: [] };

it.each(ALLERGENS)('uses the same search and product tag for $id', ({ id }) => {
    const allergenTags = getAllergenTags([id]);
    expect(allergenTags).toHaveLength(1);
    expect(checkAllergens({ ...empty, allergenTags }, [id]).verdict).toBe('contains');
});

it('prioritises declarations and removes duplicate traces without losing other warnings', () => {
    const result = checkAllergens({
        allergenTags: [' EN:MILK ', 'en:fish'],
        traceTags: ['en:milk', 'en:sesame-seeds', 'en:fish']
    }, ['milk', 'sesame']);
    expect(result.verdict).toBe('contains');
    expect(result.contains.map(a => a.id)).toEqual(['milk']);
    expect(result.mayContain.map(a => a.id)).toEqual(['sesame']);
    expect(result.otherAllergens.map(a => a.id)).toEqual(['fish']);
});

it('reports a matching trace even without ingredients', () => {
    const product = { ...empty, traceTags: [' EN:PEANUTS '] };
    expect(checkAllergens(product, ['peanuts']).verdict).toBe('may-contain');
});

it.each([undefined, '', '   '])('treats missing ingredients (%s) as unknown despite unrelated tags', ingredients => {
    const legacy = { ingredients, allergenTags: ['en:milk'], traceTags: ['en:fish'], hasAllergenData: true };
    expect(checkAllergens(legacy, ['eggs']).verdict).toBe('unknown');
    expect(checkAllergens({ ...empty, ingredients }, ['eggs']).verdict).toBe('unknown');
});

it('reports no match with ingredients and no tags and retains the packaging warning', () => {
    const result = checkAllergens({ ...empty, ingredients: 'Rice' }, ['milk']);
    expect(result.verdict).toBe('no-match');
    expect(describeSafety(result)).toBe('No match found – check the packaging');
});

const custom = [{ name: 'pea', synonyms: ['garden bean'] }];

it('checks original wording and preserves a standard trace alongside a custom match', () => {
    const result = checkAllergens({
        ...empty, ingredients: 'Flour', originalIngredients: 'Garden beans', traceTags: ['en:milk']
    }, ['milk'], custom);
    expect(result.verdict).toBe('contains');
    expect(result.contains[0].label).toBe('pea');
    expect(result.mayContain[0].id).toBe('milk');
});

it('requires confirmed English for an unmatched custom check', () => {
    const product = { ...empty, ingredients: 'Peanuts' };
    for (const hasEnglishIngredients of [false, undefined]) {
        const result = checkAllergens({ ...product, hasEnglishIngredients }, [], custom);
        expect(result.verdict).toBe('unknown');
        expect(describeSafety(result)).toContain('English');
    }
    expect(checkAllergens({ ...product, hasEnglishIngredients: true }, [], custom).verdict).toBe('no-match');
    expect(checkAllergens(product, []).verdict).toBe('no-match');
    expect(checkAllergens(empty, [], custom).reason).toContain('missing');
});
