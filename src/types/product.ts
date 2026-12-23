/**
 * Product Interfaces
 *
 * Defines the structure of food products retrieved from Open Food Facts
 * and the product records SafeBite stores in Cloud Firestore.
 */

import { Timestamp } from 'firebase/firestore';

/**
 * A simplified food product used throughout the product discovery screens.
 */
export interface Product {
    barcode: string;
    name: string;
    brand: string;
    imageUrl: string | null;
    quantity: string;
    ingredients: string;
    originalIngredients: string;
    translatedFrom: string;
    // Open Food Facts allergen tags, e.g. "en:milk".
    allergenTags: string[];
    // Open Food Facts "may contain" tags, e.g. "en:nuts".
    traceTags: string[];
    // Open Food Facts category tags, ordered from general to specific.
    categoryTags: string[];
    // Whether the product has any ingredient or allergen information.
    hasAllergenData: boolean;
    nutriScore: string | null;
}

/**
 * Describes how safe a product is for the current user's allergy profile.
 * - safe: no declared or precautionary allergens match the profile.
 * - caution: only "may contain" (trace) warnings match the profile.
 * - unsafe: at least one declared allergen matches the profile.
 * - unknown: the product has no allergen information.
 */
export type SafetyLevel = 'safe' | 'caution' | 'unsafe' | 'unknown';

export interface ProductSafety {
    level: SafetyLevel;
    // Allergen identifiers from ALLERGENS that the product contains.
    contains: string[];
    // Allergen identifiers from ALLERGENS that the product may contain.
    mayContain: string[];
}

/**
 * A product saved in the user's favourites or history.
 */
export interface SavedProduct {
    barcode: string;
    name: string;
    brand: string;
    imageUrl: string | null;
    allergenTags: string[];
    traceTags: string[];
    hasAllergenData: boolean;
    savedAt: Timestamp | null;
}

/**
 * An item on the user's shopping list. Items may be linked to a product
 * or entered manually as free text.
 */
export interface ShoppingListItem {
    id: string;
    name: string;
    barcode: string | null;
    brand: string | null;
    imageUrl: string | null;
    checked: boolean;
    createdAt: Timestamp | null;
}
