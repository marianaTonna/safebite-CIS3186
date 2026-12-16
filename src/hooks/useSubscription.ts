import { useAuth } from '../context/AuthContext';

/**
 * Provides the user's current subscription status
 * and determines whether premium access is available.
 */
export function useSubscription() {

    //Retrieve the authenticated user's profile
    const { userProfile, loading } = useAuth();

    //Determine if the user has premium access
    const isPremium =
        userProfile?.subscriptionStatus === 'active';

    return {
        isPremium,
        loading
    };
}