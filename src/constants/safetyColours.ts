/**
 * Safety Colours
 *
 * Colours used to show whether a product is safe for the user's allergy profile.
 */

import { Colours } from './colours';
import { SafetyLevel } from '../types/product';

export const SafetyColours: Record<SafetyLevel, { text: string; background: string }> = {
    safe: { text: '#1F6B43', background: Colours.primaryLight },
    caution: { text: '#8A5300', background: '#FFE4CD' },
    unsafe: { text: '#B91C1C', background: '#FFDDD9' },
    unknown: { text: '#4B5563', background: '#F1F2F4' },
};
