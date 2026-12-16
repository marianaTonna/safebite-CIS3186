/**
 * Product Safety Utilities
 *
 * Compares a product's Open Food Facts allergen information against the
 * user's allergy profile. Used to filter search results and alternatives.
 */

import { ALLERGENS } from '../constants/allergens';
import { Product, ProductSafety, SavedProduct } from '../types/product';

// Maps SafeBite allergen identifiers to Open Food Facts allergen tags.
const OFF_ALLERGEN_TAGS: Record<string, string[]> = {
    gluten: ['en:gluten'],
    crustaceans: ['en:crustaceans'],
    eggs: ['en:eggs'],
    fish: ['en:fish'],
    peanuts: ['en:peanuts'],
    soybeans: ['en:soybeans'],
    milk: ['en:milk'],
    nuts: ['en:nuts'],
    celery: ['en:celery'],
    mustard: ['en:mustard'],
    sesame: ['en:sesame-seeds'],
    sulphites: ['en:sulphur-dioxide-and-sulphites'],
    lupin: ['en:lupin'],
    molluscs: ['en:molluscs']
};

/**
 * Returns the Open Food Facts tags for the given SafeBite allergen identifiers.
 * Used to exclude unsafe products from search results.
 */
export function getAllergenTags(userAllergens: string[]): string[] {
    return userAllergens.flatMap(id => OFF_ALLERGEN_TAGS[id] ?? []);
}

/**
 * Returns the SafeBite allergen identifiers whose tags appear in the given list.
 */
function matchAllergens(tags: string[], userAllergens: string[]): string[] {

    return userAllergens.filter(allergenId =>
        (OFF_ALLERGEN_TAGS[allergenId] ?? []).some(tag => tags.includes(tag))
    );
}

/**
 * Determines how safe a product is for the given allergy profile.
 * @param product - The product to check.
 * @param userAllergens - The allergen identifiers saved in the user's profile.
 */
export function getProductSafety(
    product: Pick<Product | SavedProduct, 'allergenTags' | 'traceTags' | 'hasAllergenData'>,
    userAllergens: string[]
): ProductSafety {

    const contains = matchAllergens(product.allergenTags, userAllergens);

    // Only report trace warnings that are not already declared allergens.
    const mayContain = matchAllergens(product.traceTags, userAllergens)
        .filter(id => !contains.includes(id));

    if (contains.length > 0) {
        return { level: 'unsafe', contains, mayContain };
    }

    if (mayContain.length > 0) {
        return { level: 'caution', contains, mayContain };
    }

    // Without allergen data the product cannot be confirmed as safe.
    if (!product.hasAllergenData) {
        return { level: 'unknown', contains, mayContain };
    }

    return { level: 'safe', contains, mayContain };
}

/**
 * Converts allergen identifiers into readable labels, e.g. ["milk"] → "Milk".
 */
export function formatAllergenList(allergenIds: string[]): string {

    return allergenIds
        .map(id => ALLERGENS.find(allergen => allergen.id === id)?.label ?? id)
        .join(', ');
}

/**
 * Returns a short description of the product's safety for display.
 */
export function describeSafety(safety: ProductSafety): string {

    switch (safety.level) {
        case 'unsafe':
            return `Contains ${formatAllergenList(safety.contains)}`;
        case 'caution':
            return `May contain ${formatAllergenList(safety.mayContain)}`;
        case 'unknown':
            return 'No allergen information';
        default:
            return 'No allergens from your profile';
    }
}
