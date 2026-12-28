import { ALLERGENS } from '../constants/allergens';
import type { Household, HouseholdMember, SafeBiteUser } from '../types/user';
import { validateCustom } from '../utils/customAllergens';
import { checkAllergens, type Verdict } from './allergenService';

export const MAX_MEMBERS = 5;
export const defaultHousehold: Household = { includeOwner: true, members: [] };

export type HouseholdChange =
    | { type: 'add'; member: HouseholdMember }
    | { type: 'edit'; member: HouseholdMember }
    | { type: 'remove' | 'toggle'; id: string };

export function changeHousehold(current: Household, change: HouseholdChange): Household {
    let { includeOwner, members } = current;
    if (change.type === 'add' || change.type === 'edit') {
        const input = change.member;
        const name = input.name.trim();
        const existing = members.find(person => person.id === input.id);
        if (!input.id || input.id === 'owner' || Boolean(existing) !== (change.type === 'edit')) {
            throw new Error('The household has changed. Please reopen it.');
        }
        if (!name || name.toLowerCase() === 'you' || members.some(person =>
            person.id !== input.id && person.name.toLowerCase() === name.toLowerCase()
        )) throw new Error('Choose a unique name other than “You”.');
        if (input.allergens.some(id => !ALLERGENS.some(a => a.id === id))) {
            throw new Error('Invalid allergy selection.');
        }
        const member = {
            ...input, name, selected: existing?.selected ?? true,
            allergens: [...new Set(input.allergens)],
            customAllergens: validateCustom(input.customAllergens)
        };
        members = existing ? members.map(p => p.id === member.id ? member : p) : [...members, member];
    } else if (change.type === 'toggle' && change.id === 'owner') {
        includeOwner = !includeOwner;
    } else if (change.type === 'toggle') {
        members = members.map(p => p.id === change.id ? { ...p, selected: !p.selected } : p);
    } else {
        members = members.filter(p => p.id !== change.id);
        // Removing the last selected person restores the account holder.
        if (!members.some(p => p.selected)) includeOwner = true;
    }
    if (members.length > MAX_MEMBERS) throw new Error('You can add up to five people.');
    if (!includeOwner && !members.some(p => p.selected)) throw new Error('Keep at least one person selected.');
    return { includeOwner, members };
}

type Profile = Pick<SafeBiteUser, 'allergens' | 'customAllergens' | 'household'>;

export function activeHousehold(profile: Profile | null) {
    const { includeOwner, members } = profile?.household ?? defaultHousehold;
    const people = members.filter(p => p.selected);
    if (profile && includeOwner) {
        people.unshift({
            id: 'owner', name: 'You', selected: true,
            allergens: profile.allergens, customAllergens: profile.customAllergens ?? []
        });
    }
    // Search can filter on the union. Retain every synonym even for shared ingredient names.
    const allergens = [...new Set(people.flatMap(p => p.allergens))];
    const terms = new Map<string, { name: string; aliases: Set<string> }>();
    for (const item of people.flatMap(p => p.customAllergens)) {
        const key = item.name.toLowerCase();
        if (!terms.has(key)) terms.set(key, { name: item.name, aliases: new Set<string>() });
        for (const alias of item.synonyms) terms.get(key)?.aliases.add(alias);
    }
    const customAllergens = Array.from(terms.values(), ({ name, aliases }) => ({ name, synonyms: [...aliases] }));
    return { people, allergens, customAllergens };
}

const priority: Record<Verdict, number> = { contains: 3, 'may-contain': 2, unknown: 1, 'no-match': 0 };

export function checkHousehold(product: Parameters<typeof checkAllergens>[0], group: ReturnType<typeof activeHousehold>) {
    const results = group.people.map(person => {
        const result = checkAllergens(product, person.allergens, person.customAllergens);
        if (!person.allergens.length && !person.customAllergens.length) {
            result.verdict = 'unknown';
            result.reason = 'No allergies configured.';
        }
        return { person, result };
    }).sort((a, b) => priority[b.result.verdict] - priority[a.result.verdict]);
    return { overall: checkGroup(product, group), results };
}

// List cards need only the combined verdict, without repeating the check for every member.
export function checkGroup(product: Parameters<typeof checkAllergens>[0], group: ReturnType<typeof activeHousehold>) {
    const overall = checkAllergens(product, group.allergens, group.customAllergens);
    if (!group.people.length) {
        overall.verdict = 'unknown';
        overall.reason = 'No allergy profile is available.';
    } else if (overall.verdict === 'no-match' &&
        group.people.some(p => !p.allergens.length && !p.customAllergens.length)) {
        overall.verdict = 'unknown';
        overall.reason = 'A selected profile has no allergies configured.';
    }
    return overall;
}
