import { expect, it } from '@jest/globals';
import { activeHousehold, checkHousehold } from './householdService';
import { explainMatches, highlightedParts } from './matchExplanations';

const group = activeHousehold({
    allergens: ['milk', 'sesame'],
    household: { includeOwner: true, members: [
        { id: '1', name: 'Alex', selected: true, allergens: [],
            customAllergens: [{ name: 'pea', synonyms: ['garden bean'] }] },
        { id: '2', name: 'Sam', selected: false, allergens: ['fish'], customAllergens: [] }
    ] }
});
const product = {
    ingredients: '🍽 MILK, peanuts, garden-BEANS, peas, fish, milk.',
    originalIngredients: 'Pea, lait',
    allergenTags: [' EN:MILK ', 'en:fish'], traceTags: ['en:milk', 'en:sesame-seeds']
};

function explain(input = product) {
    return explainMatches(input, checkHousehold(input, group).results);
}

it('keeps declared and trace tags separate, including traces absent from the label', () => {
    const { people } = explain();
    expect(people.map(p => p.person.name)).toEqual(['You', 'Alex']);
    expect(people[0].warnings.map(w => w.cause)).toEqual(['Allergen tag en:milk', 'Trace tag en:sesame-seeds']);
    expect(people[0].warnings[1].evidence).toEqual([]);
    expect(people[1].warnings[0].evidence).toEqual(['Ingredients — “peas”, “garden-BEANS”', 'Original text — “Pea”']);
});

it('preserves offsets, repeated words and punctuation without highlighting substrings', () => {
    const { ranges } = explain();
    const parts = highlightedParts(product.ingredients, ranges.ingredients);
    expect(parts.map(p => p.text).join('')).toBe(product.ingredients);
    expect(parts.filter(p => p.highlighted).map(p => p.text)).toEqual(['MILK', 'garden-BEANS', 'peas', 'milk']);
    expect(highlightedParts(product.originalIngredients, ranges.originalIngredients)[0].text).toBe('Pea');
});

it('keeps a synonym found only in the original separate from the displayed list', () => {
    const { people, ranges } = explain({ ...product, ingredients: 'Rice', originalIngredients: 'Garden beans' });
    expect(ranges.ingredients).toEqual([]);
    expect(people[1].warnings[0].evidence).toEqual(['Original text — “Garden beans”']);
});

it('merges repeated and overlapping phrases without changing the source', () => {
    expect(highlightedParts('pea protein powder', [
        { start: 4, end: 18 }, { start: 0, end: 11 }, { start: 0, end: 3 }
    ])).toEqual([{ text: 'pea protein powder', highlighted: true }]);
});

it('still explains tag warnings with missing lists and leaves unknown results unmarked', () => {
    const { people, ranges } = explain({ ...product, ingredients: '', originalIngredients: '' });
    expect(people[0].warnings[0].cause).toBe('Allergen tag en:milk');
    expect(people[1].result.verdict).toBe('unknown');
    expect(people[1].warnings).toEqual([]);
    expect(ranges.ingredients).toEqual([]);
});
