const API_URL = 'https://world.openfoodfacts.org/api/v2/product';

const FIELDS = [
    'code',
    'product_name',
    'product_name_en',
    'brands',
    'quantity',
    'image_front_url',
    'ingredients_text',
    'ingredients_text_en',
    'ingredients',
    'ingredients_lc',
    'lang',
    'allergens_tags',
    'traces_tags'
].join(',');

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

export interface Product {
    barcode: string;
    name: string;
    brand: string;
    quantity: string;
    imageUrl: string;
    ingredients: string;
    originalIngredients: string;
    translatedFrom: string;
    allergenTags: string[];
    traceTags: string[];
}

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

function getIngredients(data: any) {
    const english = data.ingredients_text_en?.trim() ?? '';
    const original = data.ingredients_text?.trim() ?? '';
    const language = data.ingredients_lc ?? data.lang ?? 'en';

    if (english !== '') {
        return { ingredients: english, originalIngredients: '', translatedFrom: '' };
    }

    if (language === 'en' || original === '' || !data.ingredients) {
        return { ingredients: original, originalIngredients: '', translatedFrom: '' };
    }

    const translated = buildEnglishIngredients(data.ingredients);

    if (translated === '') {
        return { ingredients: original, originalIngredients: '', translatedFrom: '' };
    }

    return {
        ingredients: translated.charAt(0).toUpperCase() + translated.slice(1),
        originalIngredients: original,
        translatedFrom: LANGUAGES[language] ?? 'another language'
    };
}

export async function lookupProduct(barcode: string): Promise<LookupResult> {
    try {
        const response = await fetch(`${API_URL}/${barcode}?fields=${FIELDS}`, {
            headers: {
                'User-Agent': 'SafeBite/1.0 (CIS3186 University of Malta)'
            }
        });

        if (response.status === 404) {
            return { status: 'not-found' };
        }

        if (!response.ok) {
            return { status: 'error' };
        }

        const body = await response.json();

        if (body.status !== 1 || !body.product) {
            return { status: 'not-found' };
        }

        const data = body.product;

        const product: Product = {
            barcode: data.code ?? barcode,
            name: data.product_name_en || data.product_name || 'Unnamed product',
            brand: data.brands?.split(',')[0]?.trim() ?? '',
            quantity: data.quantity ?? '',
            imageUrl: data.image_front_url ?? '',
            ...getIngredients(data),
            allergenTags: data.allergens_tags ?? [],
            traceTags: data.traces_tags ?? []
        };

        return { status: 'found', product };

    } catch (error) {
        console.log('Product lookup failed:', error);
        return { status: 'error' };
    }
}
