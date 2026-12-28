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
    return text.toLowerCase().match(/[\p{L}\p{M}\p{N}]+/gu) ?? [];
}

function plural(word: string) {
    if (/[^aeiou]y$/.test(word)) return word.slice(0, -1) + 'ies';
    return word + (/(s|x|z|ch|sh|ato)$/.test(word) ? 'es' : 's');
}

export function matchCustom(items: CustomAllergen[], texts: string[]) {
    const lists = texts.map(words);
    return items.filter(item => [item.name, ...item.synonyms].some(term => {
        const phrase = words(term);
        if (!phrase.length) return false;
        // Only the final word of a phrase can vary between singular and plural.
        return lists.some(list => list.some((_, start) => phrase.every((word, index) => {
            const actual = list[start + index];
            return actual === word || (actual && index === phrase.length - 1 &&
                (plural(word) === actual || plural(actual) === word));
        })));
    }));
}
