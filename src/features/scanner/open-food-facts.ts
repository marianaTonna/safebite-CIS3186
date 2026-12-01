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
};

export type ProductLookup =
  | { status: 'found'; product: Product }
  | { status: 'not-found'; barcode: string }
  | { status: 'error'; message: string };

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
  allergens_tags?: string[];
  traces_tags?: string[];
  states_tags?: string[];
};

function text(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function mapOffProduct(barcode: string, raw: OffProduct): Product {
  const ingredientsText = text(raw.ingredients_text_en) ?? text(raw.ingredients_text);
  const states = raw.states_tags ?? [];

  return {
    barcode: raw.code ?? barcode,
    name: text(raw.product_name_en) ?? text(raw.product_name),
    brand: text(raw.brands?.split(',')[0]),
    quantity: text(raw.quantity),
    imageUrl: text(raw.image_front_url) ?? text(raw.image_url),
    ingredientsText,
    allergenTags: raw.allergens_tags ?? [],
    traceTags: raw.traces_tags ?? [],
    hasIngredients: ingredientsText !== null || states.includes('en:ingredients-completed'),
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
