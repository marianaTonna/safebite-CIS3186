import { Allergen, ALLERGENS } from '../constants/allergens';
import { ALLERGEN_TAGS } from '../constants/allergenTags';
import type { SavedProduct } from '../types/product';

export type Verdict = 'contains' | 'may-contain' | 'no-match' | 'unknown';

export interface AllergenResult {
    verdict: Verdict;
    contains: Allergen[];
    mayContain: Allergen[];
    otherAllergens: Allergen[];
}

function findAllergens(tags: string[]): Allergen[] {
    const cleanTags = (tags ?? []).map(tag => tag.trim().toLowerCase());

    return ALLERGENS.filter(allergen =>
        cleanTags.includes(ALLERGEN_TAGS[allergen.id])
    );
}

export function checkAllergens(
    product: Pick<SavedProduct, 'allergenTags' | 'traceTags' | 'ingredients'>,
    userAllergens: string[]
): AllergenResult {

    const declared = findAllergens(product.allergenTags);
    const traces = findAllergens(product.traceTags);

    const contains = declared.filter(allergen =>
        userAllergens.includes(allergen.id)
    );

    const mayContain = traces.filter(allergen =>
        userAllergens.includes(allergen.id) && !contains.includes(allergen)
    );

    const otherAllergens = ALLERGENS.filter(allergen =>
        (declared.includes(allergen) || traces.includes(allergen)) &&
        !userAllergens.includes(allergen.id)
    );

    // A warning takes precedence even when the ingredient list is missing.
    // Older saved records only had a flag that could also mean unrelated tags.
    const hasIngredients = typeof product.ingredients === 'string' && product.ingredients.trim() !== '';
    let verdict: Verdict = 'no-match';

    if (contains.length > 0) {
        verdict = 'contains';
    } else if (mayContain.length > 0) {
        verdict = 'may-contain';
    } else if (!hasIngredients) {
        verdict = 'unknown';
    }

    return {
        verdict,
        contains,
        mayContain,
        otherAllergens
    };
}

export function getAllergenTags(userAllergens: string[]): string[] {
    return ALLERGENS.filter(a => userAllergens.includes(a.id)).map(a => ALLERGEN_TAGS[a.id]);
}

/**
 * Converts allergen identifiers into readable labels, e.g. ["milk"] → "Milk".
 */
export function formatAllergenList(allergenIds: string[]): string {

    return allergenIds
        .map(id => ALLERGENS.find(allergen => allergen.id === id)?.label ?? id)
        .join(', ');
}

export function describeSafety(result: AllergenResult): string {
    switch (result.verdict) {
        case 'contains':
            return 'Contains ' + result.contains.map(a => a.label).join(', ');
        case 'may-contain':
            return 'May contain ' + result.mayContain.map(a => a.label).join(', ');
        case 'unknown':
            return 'Unknown – check the packaging';
        case 'no-match':
            return 'No match found – check the packaging';
    }
}
