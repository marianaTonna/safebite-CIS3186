import type { CustomAllergen } from '../types/user';

export const MAX_CUSTOM = 10;

function clean(value: string) {
    return value.trim().replace(/\s+/g, ' ');
}

// Validate the whole list so a synonym cannot silently duplicate another entry.
export function validateCustom(items: CustomAllergen[]): CustomAllergen[] {
    if (items.length > MAX_CUSTOM) throw new Error('You can add up to 10 custom ingredients.');
    const seen = new Set<string>();
    function validate(value: string) {
        const term = clean(value);
        if (term.length < 2 || term.length > 30 || !/[\p{L}\p{N}]/u.test(term)) {
            throw new Error('Use 2 to 30 characters including a letter or number for each name and synonym.');
        }
        const key = term.toLowerCase();
        if (seen.has(key)) throw new Error('Each ingredient and synonym must be unique.');
        seen.add(key);
        return term;
    }
    return items.map(item => ({
        name: validate(item.name),
        synonyms: item.synonyms.map(validate)
    }));
}

// Compare complete tokens so punctuation separates words and "pea" never matches "peanut".
function words(text: string) {
    // Keep offsets in the original text so highlights preserve punctuation and case.
    return Array.from(text.matchAll(/[\p{L}\p{M}\p{N}]+/gu), match => ({
        word: match[0].toLowerCase(), start: match.index, end: match.index + match[0].length
    }));
}

function plural(word: string) {
    if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ies';
    return word + (/(s|x|z|ch|sh|ato)$/.test(word) ? 'es' : 's');
}

export interface TextRange {
    start: number;
    end: number;
}

export function ingredientMatcher(text: string) {
    const list = words(text);
    return function* matches(terms: string[]): Generator<TextRange> {
        for (const term of terms) {
            const phrase = words(term);
            if (!phrase.length) continue;
            for (let start = 0; start + phrase.length <= list.length; start++) {
                // Only the final word of a phrase can vary between singular and plural.
                const found = phrase.every(({ word }, i) => {
                    const actual = list[start + i].word;
                    return actual === word || (i === phrase.length - 1 &&
                        (plural(word) === actual || plural(actual) === word));
                });
                if (found) yield { start: list[start].start, end: list[start + phrase.length - 1].end };
            }
        }
    };
}

export function matchCustom(items: CustomAllergen[], texts: string[]) {
    if (!items.length) return [];
    const lists = texts.map(ingredientMatcher);
    // Search cards only need the first occurrence. Details can show every occurrence.
    return items.filter(item => lists.some(matches => !matches([item.name, ...item.synonyms]).next().done));
}
