import { Allergen, ALLERGENS } from '../constants/allergens';
import { ALLERGEN_TAGS } from '../constants/allergenTags';
import { Product } from './scannerProductService';

export type Verdict = 'contains' | 'may-contain' | 'no-match' | 'unknown';

export interface AllergenResult {
    verdict: Verdict;
    contains: Allergen[];
    mayContain: Allergen[];
    otherAllergens: Allergen[];
    missingIngredients: boolean;
}

function findAllergens(tags: string[]): Allergen[] {
    const cleanTags = tags.map(tag => tag.trim().toLowerCase());

    return ALLERGENS.filter(allergen =>
        cleanTags.includes(ALLERGEN_TAGS[allergen.id])
    );
}

export function checkAllergens(
    product: Product,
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

    const noAllergenData =
        product.allergenTags.length === 0 && product.traceTags.length === 0;

    let verdict: Verdict = 'no-match';

    if (contains.length > 0) {
        verdict = 'contains';
    } else if (mayContain.length > 0) {
        verdict = 'may-contain';
    } else if (noAllergenData) {
        verdict = 'unknown';
    }

    return {
        verdict,
        contains,
        mayContain,
        otherAllergens,
        missingIngredients: product.ingredients === ''
    };
}
