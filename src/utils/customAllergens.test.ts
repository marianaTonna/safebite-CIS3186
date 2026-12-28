import { expect, it } from '@jest/globals';
import { matchCustom, validateCustom } from './customAllergens';

const pea = { name: 'pea', synonyms: ['garden bean'] };

it('trims names and synonyms', () => {
    expect(validateCustom([{ name: ' pea ', synonyms: [' garden  bean '] }])).toEqual([pea]);
});

it.each(['x', ' ', 'x'.repeat(31), ' PEA ', 'Garden Bean'])('rejects invalid or repeated %s', name => {
    expect(() => validateCustom([pea, { name, synonyms: [] }])).toThrow();
});

it('allows ten ingredients and both length limits', () => {
    const ten = Array.from({ length: 10 }, (_, i) => ({ name: 'x' + i, synonyms: ['y'.repeat(29) + i] }));
    expect(validateCustom(ten)).toHaveLength(10);
    expect(() => validateCustom([...ten, pea])).toThrow();
});

it.each(['Peas', '_PEA_', 'garden-beans', 'GARDEN bean'])('matches %s', text => {
    expect(matchCustom([pea], [text])).toEqual([pea]);
});

it.each(['peanut', 'chickpeas', 'garden green bean', 'bean', 'apéa'])('excludes %s', text => {
    expect(matchCustom([pea], [text])).toEqual([]);
});

it.each([['berries', 'berry'], ['tomato', 'tomatoes'], ['peaches', 'peach']])(
    'matches %s and %s', (name, text) => {
        expect(matchCustom([{ name, synonyms: [] }], [text])).toHaveLength(1);
    }
);
