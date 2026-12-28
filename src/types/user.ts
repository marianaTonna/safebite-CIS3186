/**
 * User Interface
 *
 * Defines the structure of a SafeBite user stored in Cloud Firestore.
 */

import { Timestamp } from 'firebase/firestore';

export type SubscriptionStatus = 'active' | 'inactive';

export interface CustomAllergen {
    name: string;
    synonyms: string[];
}

export interface HouseholdMember {
    id: string;
    name: string;
    selected: boolean;
    allergens: string[];
    customAllergens: CustomAllergen[];
}

export interface Household {
    includeOwner: boolean;
    members: HouseholdMember[];
}

export interface SafeBiteUser {
    uid: string;
    household?: Household;
    fullName: string;
    email: string;
    allergens: string[];
    customAllergens?: CustomAllergen[];
    subscriptionStatus: SubscriptionStatus;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}