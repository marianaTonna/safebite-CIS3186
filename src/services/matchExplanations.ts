import { ALLERGEN_TAGS } from '../constants/allergenTags';
import type { Product } from '../types/product';
import { ingredientMatcher, type TextRange } from '../utils/customAllergens';
import type { checkHousehold } from './householdService';

type Results = ReturnType<typeof checkHousehold>['results'];
type Source = 'ingredients' | 'originalIngredients';

// These spellings only locate words for an existing tag warning. They never create a verdict.
const spellings: Record<string, string[]> = {
    soybeans: ['soy', 'soya', 'soy bean', 'soya bean'],
    sulphites: ['sulphur dioxide', 'sulfur dioxide', 'sulfite'],
    molluscs: ['mollusk']
};

export function explainMatches(product: Pick<Product, Source>, results: Results) {
    const sources: Source[] = ['ingredients', 'originalIngredients'];
    const lists = sources.map(source => ({ source, matches: ingredientMatcher(product[source]) }));
    const ranges: Record<Source, TextRange[]> = { ingredients: [], originalIngredients: [] };
    const people = results.map(({ person, result }) => {
        const warnings = [];
        for (const kind of ['contains', 'mayContain'] as const) {
            for (const allergen of result[kind]) {
                const tag = ALLERGEN_TAGS[allergen.id];
                const custom = person.customAllergens.find(item =>
                    'custom:' + item.name.toLowerCase() === allergen.id
                );
                const terms = custom ? [custom.name, ...custom.synonyms] :
                    [allergen.id, allergen.label, ...(spellings[allergen.id] ?? [])];
                const evidence: string[] = [];
                for (const { source, matches } of lists) {
                    const wording = new Set<string>();
                    for (const range of matches(terms)) {
                        ranges[source].push(range);
                        wording.add('“' + product[source].slice(range.start, range.end) + '”');
                    }
                    if (wording.size) {
                        const location = source === 'originalIngredients' ? 'Original text' : 'Ingredients';
                        evidence.push(location + ' — ' + [...wording].join(', '));
                    }
                }
                const trace = kind === 'mayContain';
                const cause = tag ? (trace ? 'Trace tag ' : 'Allergen tag ') + tag : 'Custom ingredient';
                warnings.push({
                    id: allergen.id,
                    title: (trace ? 'May contain ' : 'Contains ') + allergen.label,
                    cause, evidence
                });
            }
        }
        return { person, result, warnings };
    });
    return { people, ranges };
}

// Merge overlapping phrases across people without duplicating any label text.
export function highlightedParts(text: string, ranges: TextRange[]) {
    const parts: { text: string; highlighted: boolean }[] = [];
    let cursor = 0;
    for (const { start, end } of [...ranges].sort((a, b) => a.start - b.start)) {
        if (end <= cursor) continue;
        if (start > cursor) parts.push({ text: text.slice(cursor, start), highlighted: false });
        const last = parts[parts.length - 1];
        if (last?.highlighted) last.text += text.slice(cursor, end);
        else parts.push({ text: text.slice(start, end), highlighted: true });
        cursor = end;
    }
    if (cursor < text.length) parts.push({ text: text.slice(cursor), highlighted: false });
    return parts;
}
