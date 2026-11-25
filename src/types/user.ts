/**
 * User Interface
 *
 * Defines the structure of a SafeBite user stored in Cloud Firestore.
 */

import { Timestamp } from 'firebase/firestore';

export type SubscriptionStatus = 'active' | 'inactive';

export interface SafeBiteUser {
    uid: string;
    fullName: string;
    email: string;
    allergens: string[];
    subscriptionStatus: SubscriptionStatus;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}