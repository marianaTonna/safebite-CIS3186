import type { AllergenId } from './allergens';

const PLACEHOLDER_ALLERGENS: AllergenId[] = ['milk', 'peanuts'];

export async function getUserAllergens(): Promise<AllergenId[]> {
  return PLACEHOLDER_ALLERGENS;
}
