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
    variantId?: string;
    barcode: string;
    name: string;
    brand: string;
    imageUrl: string | null;
    quantity: string;
    ingredients: string;
    hasEnglishIngredients: boolean;
    originalIngredients: string;
    translatedFrom: string;
    // Open Food Facts allergen tags, e.g. "en:milk".
    allergenTags: string[];
    // Open Food Facts "may contain" tags, e.g. "en:nuts".
    traceTags: string[];
    // Open Food Facts category tags, ordered from general to specific.
    categoryTags: string[];
    nutriScore: string | null;
}

/**
 * A product saved in the user's favourites or history.
 */
export interface SavedProduct {
    variantId?: string;
    quantity?: string;
    barcode: string;
    name: string;
    brand: string;
    imageUrl: string | null;
    allergenTags: string[];
    traceTags: string[];
    ingredients?: string;
    originalIngredients?: string;
    hasEnglishIngredients?: boolean;
    savedAt: Timestamp | null;
}

/**
 * An item on the user's shopping list. Items may be linked to a product
 * or entered manually as free text.
 */
export interface ShoppingListItem {
    id: string;
    name: string;
    variantId?: string;
    quantity?: string;
    barcode: string | null;
    brand: string | null;
    imageUrl: string | null;
    checked: boolean;
    createdAt: Timestamp | null;
}
