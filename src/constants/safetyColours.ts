/**
 * Safety Colours
 *
 * Colours used to show the result of checking a product against the allergy profile.
 */

import { Colours } from './colours';
import type { Verdict } from '../services/allergenService';

export const SafetyColours: Record<Verdict, { text: string; background: string }> = {
    'no-match': { text: '#1F6B43', background: Colours.primaryLight },
    'may-contain': { text: '#8A5300', background: '#FFE4CD' },
    contains: { text: '#B91C1C', background: '#FFDDD9' },
    unknown: { text: '#4B5563', background: '#F1F2F4' },
};
