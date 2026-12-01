import { allergenFromTag, getAllergen, type Allergen, type AllergenId } from './allergens';

export type ProductAllergenData = {
  allergenTags: string[];
  traceTags: string[];
  hasIngredients: boolean;
};

export type Verdict = 'contains' | 'may-contain' | 'no-match' | 'unknown';

export type AllergenCheckResult = {
  verdict: Verdict;
  contains: Allergen[];
  mayContain: Allergen[];
  otherAllergens: Allergen[];
  incompleteData: boolean;
};

function toAllergens(tags: string[]): Allergen[] {
  const seen = new Set<AllergenId>();
  const result: Allergen[] = [];
  for (const tag of tags) {
    const allergen = allergenFromTag(tag);
    if (allergen && !seen.has(allergen.id)) {
      seen.add(allergen.id);
      result.push(allergen);
    }
  }
  return result;
}

export function checkAllergens(
  product: ProductAllergenData,
  userAllergenIds: AllergenId[],
): AllergenCheckResult {
  const userIds = new Set(userAllergenIds.filter((id) => getAllergen(id)));

  const declared = toAllergens(product.allergenTags);
  const traces = toAllergens(product.traceTags);

  const contains = declared.filter((a) => userIds.has(a.id));
  const containsIds = new Set(contains.map((a) => a.id));
  const mayContain = traces.filter((a) => userIds.has(a.id) && !containsIds.has(a.id));
  const mayContainIds = new Set(mayContain.map((a) => a.id));

  const otherAllergens = [...declared, ...traces].filter(
    (a, i, all) =>
      !userIds.has(a.id) &&
      !containsIds.has(a.id) &&
      !mayContainIds.has(a.id) &&
      all.findIndex((b) => b.id === a.id) === i,
  );

  const hasAnyAllergenData = product.allergenTags.length > 0 || product.traceTags.length > 0;
  const incompleteData = !product.hasIngredients;

  let verdict: Verdict;
  if (contains.length > 0) {
    verdict = 'contains';
  } else if (mayContain.length > 0) {
    verdict = 'may-contain';
  } else if (incompleteData && !hasAnyAllergenData) {
    verdict = 'unknown';
  } else {
    verdict = 'no-match';
  }

  return { verdict, contains, mayContain, otherAllergens, incompleteData };
}
