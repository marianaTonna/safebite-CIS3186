import type { CustomAllergen } from '../types/user';
/**
 * Product Service
 *
 * Retrieves food products from the Open Food Facts database for product
 * search and alternative product recommendations.
 *
 * Search uses the Open Food Facts search service (search.openfoodfacts.org),
 * which supports allergen filtering on the server. Single products are
 * retrieved from the main Open Food Facts product API.
 */

import { Platform } from 'react-native';
import { Product } from '../types/product';
import { checkAllergens } from './allergenService';

const SEARCH_URL = 'https://search.openfoodfacts.org/search';
const PRODUCT_URL = 'https://world.openfoodfacts.org/api/v2/product';

// Fields requested from the search service.
const SEARCH_FIELDS = [
    'code',
    'product_name',
    'product_name_en',
    'brands',
    'image_front_small_url',
    'allergens',
    'traces',
    'categories',
    'ingredients_text',
    'ingredients_text_en',
    'ingredients_lc',
    'lang',
    'nutriscore_grade'
].join(',');

// Fields requested from the product API.
const PRODUCT_FIELDS = [
    'code',
    'product_name',
    'product_name_en',
    'brands',
    'image_front_small_url',
    'quantity',
    'image_front_url',
    'ingredients',
    'ingredients_lc',
    'lang',
    'allergens_tags',
    'traces_tags',
    'categories_tags',
    'ingredients_text',
    'ingredients_text_en',
    'nutriscore_grade'
].join(',');

// Open Food Facts asks apps to identify themselves. Browsers do not allow
// this header to be changed, so it is only sent from the mobile app.
const REQUEST_HEADERS: Record<string, string> =
    Platform.OS === 'web'
        ? {}
        : { 'User-Agent': 'SafeBite/1.0 (CIS3186 university project)' };

// Number of products shown per search page.
export const SEARCH_PAGE_SIZE = 20;

/**
 * Raw product data returned by either Open Food Facts API.
 */
interface RawProduct {
    code?: string;
    product_name?: string;
    product_name_en?: string;
    brands?: string | string[];
    image_front_small_url?: string;
    allergens?: string[];
    allergens_tags?: string[];
    traces?: string[];
    traces_tags?: string[];
    categories?: string[];
    categories_tags?: string[];
    quantity?: string;
    image_front_url?: string;
    ingredients_text?: string;
    ingredients_text_en?: string;
    ingredients?: OffIngredient[];
    ingredients_lc?: string;
    lang?: string;
    nutriscore_grade?: string;
}

/**
 * The result of a product search.
 */
export interface SearchResult {
    products: Product[];
    totalCount: number;
    hasMore: boolean;
}

/**
 * Removes the language prefix Open Food Facts adds to some values,
 * e.g. "xx:Ferrero" → "Ferrero".
 */
function stripLanguagePrefix(value: string): string {
    return value.replace(/^[a-z]{2}:/, '');
}

const LANGUAGES: Record<string, string> = {
    fr: 'French',
    it: 'Italian',
    de: 'German',
    es: 'Spanish',
    nl: 'Dutch',
    pt: 'Portuguese',
    mt: 'Maltese',
    pl: 'Polish',
    el: 'Greek'
};

export type LookupResult =
    | { status: 'found'; product: Product }
    | { status: 'not-found' }
    | { status: 'error' };

interface OffIngredient {
    id?: string;
    text?: string;
    ingredients?: OffIngredient[];
}

function getIngredientName(ingredient: OffIngredient): string {
    const id = ingredient.id ?? '';

    if (id.startsWith('en:')) {
        return id.slice(3).replace(/-/g, ' ');
    }

    return ingredient.text?.trim() ?? '';
}

function buildEnglishIngredients(ingredients: OffIngredient[]): string {
    const names: string[] = [];

    for (const ingredient of ingredients) {
        const name = getIngredientName(ingredient);

        if (name === '') {
            continue;
        }

        if (ingredient.ingredients && ingredient.ingredients.length > 0) {
            names.push(`${name} (${buildEnglishIngredients(ingredient.ingredients)})`);
        } else {
            names.push(name);
        }
    }

    return names.join(', ');
}

function getIngredients(data: RawProduct) {
    const english = typeof data.ingredients_text_en === 'string' ? data.ingredients_text_en.trim() : '';
    const original = typeof data.ingredients_text === 'string' ? data.ingredients_text.trim() : '';
    const language = (data.ingredients_lc || data.lang || '').toLowerCase();

    if (english !== '') {
        return { ingredients: english, originalIngredients: original === english ? '' : original, hasEnglishIngredients: true, translatedFrom: '' };
    }

    if (language === 'en' || original === '' || !data.ingredients) {
        return { ingredients: original, originalIngredients: '', hasEnglishIngredients: language === 'en', translatedFrom: '' };
    }

    const translated = buildEnglishIngredients(data.ingredients);

    if (translated === '') {
        return { ingredients: original, originalIngredients: '', hasEnglishIngredients: language === 'en', translatedFrom: '' };
    }

    return {
        ingredients: translated.charAt(0).toUpperCase() + translated.slice(1),
        // Taxonomy translations help display but may omit ingredients.
        hasEnglishIngredients: false,
        originalIngredients: original,
        translatedFrom: LANGUAGES[language] ?? 'another language'
    };
}

/**
 * Converts raw Open Food Facts data into a SafeBite product.
 */
function normaliseProduct(raw: RawProduct): Product {

    const brands = Array.isArray(raw.brands)
        ? raw.brands
        : (raw.brands ?? '').split(',');

    const allergenTags = raw.allergens_tags ?? raw.allergens ?? [];
    const traceTags = raw.traces_tags ?? raw.traces ?? [];

    const details = getIngredients(raw);
    const nutriScore = raw.nutriscore_grade &&
        ['a', 'b', 'c', 'd', 'e'].includes(raw.nutriscore_grade)
        ? raw.nutriscore_grade
        : null;

    return {
        barcode: raw.code ?? '',
        name: (raw.product_name_en || raw.product_name || 'Unnamed product').trim(),
        brand: brands.map(stripLanguagePrefix).map(b => b.trim()).filter(Boolean)[0] ?? '',
        quantity: raw.quantity ?? '',
        ...details,
        imageUrl: raw.image_front_url || raw.image_front_small_url || null,
        allergenTags,
        traceTags,
        categoryTags: raw.categories_tags ?? raw.categories ?? [],
        nutriScore
    };
}

/**
 * Removes characters that have a special meaning in search queries.
 */
function sanitiseSearchTerm(term: string): string {
    return term.replace(/[+\-&|!(){}[\]^"~*?:\\/]/g, ' ').trim();
}

/**
 * Builds query clauses that exclude products containing the given
 * Open Food Facts allergen tags.
 */
function buildExclusions(excludedTags: string[]): string {
    return excludedTags
        .map(tag => `-allergens:"${tag}" -traces:"${tag}"`)
        .join(' ');
}

/**
 * Sends a query to the Open Food Facts search service.
 */
async function runSearch(
    query: string,
    page: number,
    pageSize: number,
    sortBy?: string
): Promise<SearchResult> {

    const params = new URLSearchParams({
        q: query,
        page: String(page),
        page_size: String(pageSize),
        fields: SEARCH_FIELDS
    });

    if (sortBy) {
        params.set('sort_by', sortBy);
    }

    const response = await fetch(`${SEARCH_URL}?${params.toString()}`, {
        headers: REQUEST_HEADERS
    });

    if (!response.ok) {
        throw new Error(`Product search failed (${response.status}).`);
    }

    const data = await response.json();
    const hits: RawProduct[] = data.hits ?? [];

    const products = hits
        .map(normaliseProduct)
        .filter(product => product.barcode !== '');

    return {
        products,
        totalCount: data.count ?? products.length,
        hasMore: page < (data.page_count ?? 1)
    };
}

/**
 * Searches Open Food Facts for products matching the given text.
 * @param term - The text entered by the user.
 * @param page - The page of results to retrieve, starting at 1.
 * @param excludedTags - Open Food Facts allergen tags to filter out.
 */
export async function searchProducts(
    term: string,
    page = 1,
    excludedTags: string[] = []
): Promise<SearchResult> {

    const cleanTerm = sanitiseSearchTerm(term);

    if (!cleanTerm) {
        return { products: [], totalCount: 0, hasMore: false };
    }

    const query = [cleanTerm, buildExclusions(excludedTags)]
        .filter(Boolean)
        .join(' ');

    return runSearch(query, page, SEARCH_PAGE_SIZE);
}

/**
 * Retrieves a single product by its barcode.
 * @returns The product, or null when it is not in Open Food Facts.
 */
export async function getProductByBarcode(
    barcode: string
): Promise<Product | null> {

    const response = await fetch(
        `${PRODUCT_URL}/${encodeURIComponent(barcode)}?fields=${PRODUCT_FIELDS}`,
        { headers: REQUEST_HEADERS }
    );

    // Open Food Facts returns 404 for unknown barcodes.
    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error(`Product lookup failed (${response.status}).`);
    }

    const data = await response.json();

    if (data.status === 0) return null;
    if (data.status !== 1 || !data.product || typeof data.product !== 'object') {
        throw new Error('Incomplete product response.');
    }

    return normaliseProduct({ ...data.product, code: data.product.code || barcode });
}

// Keep network failures distinct from missing products on the scanner screen.
export async function lookupProduct(barcode: string): Promise<LookupResult> {
    try {
        const product = await getProductByBarcode(barcode);
        return product ? { status: 'found', product } : { status: 'not-found' };
    } catch {
        return { status: 'error' };
    }
}

/**
 * Finds alternative products in the same category with no matching allergen tags.
 *
 * Starts with the product's most specific category and moves to broader
 * categories until enough alternatives are found.
 *
 * @param product - The product to find alternatives for.
 * @param userAllergens - The allergen identifiers in the user's profile.
 * @param excludedTags - The Open Food Facts tags for those allergens.
 * @param maxResults - The maximum number of alternatives to return.
 */
export async function getAlternativeProducts(
    product: Product,
    userAllergens: string[],
    excludedTags: string[],
    custom: CustomAllergen[] = [],
    maxResults = 10
): Promise<Product[]> {

    // Use English categories only, from most specific to most general.
    const categories = product.categoryTags
        .filter(tag => tag.startsWith('en:'))
        .reverse()
        .slice(0, 3);

    const alternatives: Product[] = [];
    const seenBarcodes = new Set<string>([product.barcode]);

    for (const category of categories) {

        if (alternatives.length >= maxResults) {
            break;
        }

        const query = [
            `categories:"${category}"`,
            buildExclusions(excludedTags)
        ].join(' ');

        // Sort by popularity so well-known products appear first.
        const { products } = await runSearch(query, 1, 40, '-unique_scans_n');

        for (const candidate of products) {

            if (seenBarcodes.has(candidate.barcode)) {
                continue;
            }

            seenBarcodes.add(candidate.barcode);

            // Exclude both warnings and products with missing ingredient lists.
            if (checkAllergens(candidate, userAllergens, custom).verdict === 'no-match') {
                alternatives.push(candidate);
            }
        }
    }

    // Prefer healthier products when a Nutri-Score is available.
    return alternatives
        .sort((a, b) => (a.nutriScore ?? 'z').localeCompare(b.nutriScore ?? 'z'))
        .slice(0, maxResults);
}
