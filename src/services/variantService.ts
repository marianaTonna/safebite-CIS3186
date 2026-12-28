import { collection, doc, getDocsFromServer, getDocFromServer } from 'firebase/firestore';
import { db } from '../config/firebase';
import type { Product } from '../types/product';
import { normaliseBarcode } from '../utils/barcode';
import { getProductByBarcode } from './productService';

export const VARIANT_LABEL = 'Team-added, unverified';

function items(barcode: string) {
    return collection(db, 'productVariants', barcode, 'items');
}

// Identity and trust come from the document path, never from editable fields.
export function readVariant(barcode: string, variantId: string, data: Record<string, unknown>): Product {
    function text(value: unknown) {
        return typeof value === 'string' ? value.trim() : '';
    }
    function tags(value: unknown) {
        if (value === undefined) return [];
        if (!Array.isArray(value) || !value.every(tag => typeof tag === 'string')) {
            throw new Error('Invalid variant tags.');
        }
        return value as string[];
    }
    const name = text(data.name);
    if (!name) throw new Error('Missing variant name.');
    return {
        barcode, variantId, name, brand: text(data.brand), quantity: text(data.quantity),
        imageUrl: text(data.imageUrl) || null, ingredients: text(data.ingredients),
        hasEnglishIngredients: data.language === 'en', originalIngredients: '', translatedFrom: '',
        allergenTags: tags(data.allergenTags), traceTags: tags(data.traceTags),
        categoryTags: tags(data.categoryTags), nutriScore: null
    };
}

// Reopen exactly the chosen item. A deleted variant must never fall back to another product.
export async function getSelectedProduct(input: string, variantId?: string) {
    const barcode = normaliseBarcode(input);
    if (!variantId) return getProductByBarcode(barcode);
    if (variantId.includes('/')) throw new Error('Invalid variant identifier.');
    const snapshot = await getDocFromServer(doc(items(barcode), variantId));
    return snapshot.exists() ? readVariant(barcode, snapshot.id, snapshot.data()) : null;
}

function withTimeout<T>(request: Promise<T>): Promise<T> {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Lookup timed out.')), 12000);
        request.then(resolve, reject).finally(() => clearTimeout(timer));
    });
}

export type ScanResult =
    | { status: 'found'; product: Product }
    | { status: 'choose'; products: Product[]; incomplete: boolean }
    | { status: 'not-found' }
    | { status: 'error' };

export async function scanProducts(input: string): Promise<ScanResult> {
    const barcode = normaliseBarcode(input);
    // A cached empty collection cannot establish that the barcode has only one product.
    const [off, team] = await Promise.allSettled([
        withTimeout(getProductByBarcode(barcode)),
        withTimeout(getDocsFromServer(items(barcode)))
    ]);
    const products: Product[] = [];
    let incomplete = off.status === 'rejected' || team.status === 'rejected';
    if (off.status === 'fulfilled' && off.value) products.push(off.value);
    if (team.status === 'fulfilled') {
        for (const item of team.value.docs) {
            try {
                products.push(readVariant(barcode, item.id, item.data()));
            } catch {
                // Keep valid siblings visible, but require a deliberate choice.
                incomplete = true;
            }
        }
    }
    if (incomplete || products.length > 1) return { status: 'choose', products, incomplete };
    return products.length ? { status: 'found', product: products[0] } : { status: 'not-found' };
}
