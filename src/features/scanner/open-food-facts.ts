import type { ProductAllergenData } from './check-allergens';

const API_BASE = 'https://world.openfoodfacts.org/api/v2/product';
const TIMEOUT_MS = 10_000;

const FIELDS = [
  'code',
  'product_name',
  'product_name_en',
  'brands',
  'quantity',
  'image_front_url',
  'image_url',
  'ingredients_text',
  'ingredients_text_en',
  'ingredients',
  'ingredients_lc',
  'lang',
  'allergens_tags',
  'traces_tags',
  'states_tags',
].join(',');

export type Product = ProductAllergenData & {
  barcode: string;
  name: string | null;
  brand: string | null;
  quantity: string | null;
  imageUrl: string | null;
  ingredientsText: string | null;
  ingredientsOriginal: string | null;
  ingredientsTranslatedFrom: string | null;
};

export type ProductLookup =
  | { status: 'found'; product: Product }
  | { status: 'not-found'; barcode: string }
  | { status: 'error'; message: string };

type OffIngredient = {
  id?: string;
  text?: string;
  ingredients?: OffIngredient[];
};

const LANGUAGE_NAMES: Record<string, string> = {
  fr: 'French',
  it: 'Italian',
  de: 'German',
  es: 'Spanish',
  nl: 'Dutch',
  pt: 'Portuguese',
  mt: 'Maltese',
  pl: 'Polish',
  sv: 'Swedish',
  da: 'Danish',
  el: 'Greek',
};

type OffProduct = {
  code?: string;
  product_name?: string;
  product_name_en?: string;
  brands?: string;
  quantity?: string;
  image_front_url?: string;
  image_url?: string;
  ingredients_text?: string;
  ingredients_text_en?: string;
  ingredients?: OffIngredient[];
  ingredients_lc?: string;
  lang?: string;
  allergens_tags?: string[];
  traces_tags?: string[];
  states_tags?: string[];
};

function text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

function ingredientName(ingredient: OffIngredient): string | null {
  const id = ingredient.id ?? '';
  if (id.startsWith('en:')) {
    return id.slice(3).replace(/-/g, ' ');
  }
  return text(ingredient.text);
}

function englishIngredientList(ingredients: OffIngredient[]): string | null {
  const parts = ingredients
    .map((ingredient) => {
      const name = ingredientName(ingredient);
      if (!name) return null;
      const inner = ingredient.ingredients?.length
        ? englishIngredientList(ingredient.ingredients)
        : null;
      return inner ? `${name} (${inner})` : name;
    })
    .filter((part): part is string => part !== null);
  return parts.length > 0 ? parts.join(', ') : null;
}

function capitalise(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function resolveIngredients(raw: OffProduct) {
  const english = text(raw.ingredients_text_en);
  const original = text(raw.ingredients_text);
  const lang = raw.ingredients_lc ?? raw.lang ?? 'en';

  if (english || lang === 'en' || !original) {
    return {
      ingredientsText: english ?? original,
      ingredientsOriginal: null,
      ingredientsTranslatedFrom: null,
    };
  }

  const translated = raw.ingredients?.length ? englishIngredientList(raw.ingredients) : null;
  if (!translated) {
    return { ingredientsText: original, ingredientsOriginal: null, ingredientsTranslatedFrom: null };
  }

  return {
    ingredientsText: capitalise(translated),
    ingredientsOriginal: original,
    ingredientsTranslatedFrom: LANGUAGE_NAMES[lang] ?? 'another language',
  };
}

export function mapOffProduct(barcode: string, raw: OffProduct): Product {
  const ingredients = resolveIngredients(raw);
  const states = raw.states_tags ?? [];

  return {
    barcode: raw.code ?? barcode,
    name: text(raw.product_name_en) ?? text(raw.product_name),
    brand: text(raw.brands?.split(',')[0]),
    quantity: text(raw.quantity),
    imageUrl: text(raw.image_front_url) ?? text(raw.image_url),
    ...ingredients,
    allergenTags: raw.allergens_tags ?? [],
    traceTags: raw.traces_tags ?? [],
    hasIngredients:
      ingredients.ingredientsText !== null || states.includes('en:ingredients-completed'),
  };
}

export async function lookupProduct(barcode: string, signal?: AbortSignal): Promise<ProductLookup> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  signal?.addEventListener('abort', () => controller.abort());

  try {
    const response = await fetch(
      `${API_BASE}/${encodeURIComponent(barcode)}?fields=${FIELDS}`,
      {
        signal: controller.signal,
        headers: {
          'User-Agent': 'SafeBite/1.0 (CIS3186 student project, University of Malta)',
        },
      },
    );

    if (response.status === 404) {
      return { status: 'not-found', barcode };
    }
    if (!response.ok) {
      return { status: 'error', message: `The product database returned an error (${response.status}).` };
    }

    const body = (await response.json()) as { status?: number; product?: OffProduct };
    if (body.status !== 1 || !body.product) {
      return { status: 'not-found', barcode };
    }
    return { status: 'found', product: mapOffProduct(barcode, body.product) };
  } catch (error) {
    if (signal?.aborted) throw error;
    if (controller.signal.aborted) {
      return { status: 'error', message: 'The product database took too long to answer.' };
    }
    return { status: 'error', message: "Couldn't reach the product database. Check your connection." };
  } finally {
    clearTimeout(timeout);
  }
}
