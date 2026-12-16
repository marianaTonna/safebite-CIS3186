/**
 * Safety Colours
 *
 * Colours used to show whether a product is safe for the user's allergy profile.
 */

import { SafetyLevel } from '../types/product';

export const SafetyColours: Record<SafetyLevel, { text: string; background: string }> = {
    safe: { text: '#1F6B43', background: '#E3F2E9' },
    caution: { text: '#8A5300', background: '#FFF4DB' },
    unsafe: { text: '#B91C1C', background: '#FDE8E8' },
    unknown: { text: '#4B5563', background: '#F1F2F4' }
};
