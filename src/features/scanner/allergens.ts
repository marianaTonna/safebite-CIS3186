export type AllergenId =
  | 'gluten'
  | 'crustaceans'
  | 'eggs'
  | 'fish'
  | 'peanuts'
  | 'soybeans'
  | 'milk'
  | 'nuts'
  | 'celery'
  | 'mustard'
  | 'sesame-seeds'
  | 'sulphur-dioxide-and-sulphites'
  | 'lupin'
  | 'molluscs';

export type Allergen = {
  id: AllergenId;
  label: string;
  offTag: string;
};

export const ALLERGENS: readonly Allergen[] = [
  { id: 'gluten', label: 'Gluten', offTag: 'en:gluten' },
  { id: 'crustaceans', label: 'Crustaceans', offTag: 'en:crustaceans' },
  { id: 'eggs', label: 'Eggs', offTag: 'en:eggs' },
  { id: 'fish', label: 'Fish', offTag: 'en:fish' },
  { id: 'peanuts', label: 'Peanuts', offTag: 'en:peanuts' },
  { id: 'soybeans', label: 'Soy', offTag: 'en:soybeans' },
  { id: 'milk', label: 'Milk', offTag: 'en:milk' },
  { id: 'nuts', label: 'Tree nuts', offTag: 'en:nuts' },
  { id: 'celery', label: 'Celery', offTag: 'en:celery' },
  { id: 'mustard', label: 'Mustard', offTag: 'en:mustard' },
  { id: 'sesame-seeds', label: 'Sesame', offTag: 'en:sesame-seeds' },
  {
    id: 'sulphur-dioxide-and-sulphites',
    label: 'Sulphites',
    offTag: 'en:sulphur-dioxide-and-sulphites',
  },
  { id: 'lupin', label: 'Lupin', offTag: 'en:lupin' },
  { id: 'molluscs', label: 'Molluscs', offTag: 'en:molluscs' },
];

const BY_ID = new Map(ALLERGENS.map((a) => [a.id, a]));
const BY_TAG = new Map(ALLERGENS.map((a) => [a.offTag, a]));

export function getAllergen(id: AllergenId): Allergen | undefined {
  return BY_ID.get(id);
}

export function allergenFromTag(tag: string): Allergen | undefined {
  return BY_TAG.get(tag.trim().toLowerCase());
}
