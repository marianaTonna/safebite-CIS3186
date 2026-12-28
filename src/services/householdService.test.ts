import { expect, it } from '@jest/globals';
import { activeHousehold, changeHousehold, checkHousehold, defaultHousehold } from './householdService';

const member = { id: '1', name: 'Alex', selected: true, allergens: ['milk'],
    customAllergens: [{ name: 'pea', synonyms: ['garden bean'] }] };
const household = changeHousehold(defaultHousehold, { type: 'add', member });
const product = { allergenTags: [], traceTags: ['en:milk'], ingredients: 'Garden beans' };

it('defaults older accounts to the owner and missing profiles to unknown', () => {
    expect(activeHousehold({ allergens: ['fish'] }).people.map(p => p.id)).toEqual(['owner']);
    expect(checkHousehold(product, activeHousehold(null)).overall.verdict).toBe('unknown');
});

it('limits extra people to five and rejects ambiguous names', () => {
    let current = household;
    const add = (name: string) => changeHousehold(current, { type: 'add', member: { ...member, id: name, name } });
    expect(() => add(' ALEX ')).toThrow();
    for (const name of ['Ben', 'Cal', 'Dan', 'Eve']) current = add(name);
    expect(() => add('Fred')).toThrow();
});

it('keeps individual synonyms and ranks direct warnings above traces', () => {
    const group = activeHousehold({ household, allergens: ['milk'], customAllergens: [{ name: 'Pea', synonyms: ['pulse'] }] });
    const check = checkHousehold(product, group);
    expect(check.results.map(r => [r.person.name, r.result.verdict])).toEqual([['Alex', 'contains'], ['You', 'may-contain']]);
    expect(check.overall.verdict).toBe('contains');
    expect(group.customAllergens[0].synonyms).toEqual(['pulse', 'garden bean']);
});

it('ranks traces above unknown and unknown above no match', () => {
    const group = activeHousehold({ household, allergens: ['eggs'] });
    expect(checkHousehold({ ...product, ingredients: '' }, group).overall.verdict).toBe('may-contain');
    const result = checkHousehold({ ...product, ingredients: 'Riz', traceTags: [] }, group);
    expect(result.results.map(r => r.result.verdict)).toEqual(['unknown', 'no-match']);
    expect(result.overall.verdict).toBe('unknown');
});

it('excludes deselected people from checks and filters', () => {
    const off = changeHousehold(household, { type: 'toggle', id: member.id });
    const group = activeHousehold({ household: off, allergens: [] });
    expect(group.customAllergens).toEqual([]);
    expect(group.allergens).toEqual([]);
    expect(checkHousehold(product, group).overall.verdict).toBe('unknown');
    expect(() => changeHousehold(off, { type: 'toggle', id: 'owner' })).toThrow();
    expect(changeHousehold(off, { type: 'edit', member }).members[0].selected).toBe(false);
});

it('supports checking only a member and restores the owner on removal', () => {
    const only = changeHousehold(household, { type: 'toggle', id: 'owner' });
    expect(activeHousehold({ household: only, allergens: ['eggs'] }).allergens).toEqual(['milk']);
    expect(changeHousehold(only, { type: 'remove', id: member.id })).toEqual(defaultHousehold);
});

it('keeps an empty selection unknown unless another person has a warning', () => {
    const group = activeHousehold({ household, allergens: [] });
    const clear = { ...product, traceTags: [], ingredients: 'Rice', hasEnglishIngredients: true };
    expect(checkHousehold(clear, group).overall.verdict).toBe('unknown');
    expect(checkHousehold(product, group).overall.verdict).toBe('contains');
});
