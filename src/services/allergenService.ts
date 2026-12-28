import type { CustomAllergen } from '../types/user';
import { matchCustom } from '../utils/customAllergens';
import { Allergen, ALLERGENS } from '../constants/allergens';
import { ALLERGEN_TAGS } from '../constants/allergenTags';
import type { SavedProduct } from '../types/product';

export type Verdict = 'contains' | 'may-contain' | 'no-match' | 'unknown';

export interface AllergenResult {
    verdict: Verdict;
    reason?: string;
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
    product: Pick<SavedProduct, 'variantId' | 'allergenTags' | 'traceTags' | 'ingredients' | 'originalIngredients' | 'hasEnglishIngredients'>,
    userAllergens: string[],
    custom: CustomAllergen[] = []
): AllergenResult {

    const declared = findAllergens(product.allergenTags);
    const traces = findAllergens(product.traceTags);

    const contains = declared.filter(allergen =>
        userAllergens.includes(allergen.id)
    );

    // Check both the displayed list and the original wording, even for non-English matches.
    const lists = [product.ingredients, product.originalIngredients].filter(
        (text): text is string => typeof text === 'string' && !!text.trim()
    );
    for (const item of matchCustom(custom, lists)) {
        contains.push({ id: 'custom:' + item.name.toLowerCase(), label: item.name });
    }

    const mayContain = traces.filter(allergen =>
        userAllergens.includes(allergen.id) && !contains.includes(allergen)
    );

    const otherAllergens = ALLERGENS.filter(allergen =>
        (declared.includes(allergen) || traces.includes(allergen)) &&
        !userAllergens.includes(allergen.id)
    );

    // A warning takes precedence even when the ingredient list is missing.
    // Older saved records only had a flag that could also mean unrelated tags.
    let reason: string | undefined;
    let verdict: Verdict = 'no-match';

    if (contains.length > 0) {
        verdict = 'contains';
    } else if (mayContain.length > 0) {
        verdict = 'may-contain';
    } else if (product.variantId) {
        verdict = 'unknown';
        reason = 'This team-added product is unverified.';
    } else if (!lists.length) {
        verdict = 'unknown';
        reason = 'The ingredient list is missing.';
    } else if (custom.length && product.hasEnglishIngredients !== true) {
        verdict = 'unknown';
        reason = 'No confirmed English ingredient list is available for custom checks.';
    }

    return {
        verdict,
        reason,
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
            return 'Unknown – ' + result.reason + ' Check the packaging.';
        case 'no-match':
            return 'No match found – check the packaging';
    }
}
