/**
 * Defines the allergen categories supported by SafeBite. Each category has
 * an identifier for database storage and a label for display within the application.
 */

//Defines the structure of an allergen category.
export interface Allergen {
    id: string;
    label: string;
}

//Defines the initial 14 EU regulated allergen categories.
export const ALLERGENS: Allergen[] = [
    { id: 'gluten', label: 'Cereals containing gluten' },
    { id: 'crustaceans', label: 'Crustaceans' },
    { id: 'eggs', label: 'Eggs' },
    { id: 'fish', label: 'Fish' },
    { id: 'peanuts', label: 'Peanuts' },
    { id: 'soybeans', label: 'Soybeans' },
    { id: 'milk', label: 'Milk' },
    { id: 'nuts', label: 'Tree nuts' },
    { id: 'celery', label: 'Celery' },
    { id: 'mustard', label: 'Mustard' },
    { id: 'sesame', label: 'Sesame' },
    { id: 'sulphites', label: 'Sulphur dioxide and sulphites' },
    { id: 'lupin', label: 'Lupin' },
    { id: 'molluscs', label: 'Molluscs' }
];