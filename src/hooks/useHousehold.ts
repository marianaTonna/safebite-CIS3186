import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { activeHousehold } from '../services/householdService';

export function useHousehold() {
    const { userProfile } = useAuth();
    return useMemo(() => activeHousehold(userProfile), [userProfile]);
}
