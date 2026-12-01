/**
 * Shared navigation helpers for product screens.
 */

import { router } from 'expo-router';

/**
 * Opens a product's details and safer alternatives.
 * @param barcode - The product barcode.
 */
export function openProduct(barcode: string) {
    router.push({
        pathname: '/product-alternatives/[barcode]',
        params: { barcode }
    });
}
