/**
 * Manages the authentication state of the SafeBite application
 * and provides access to the currently authenticated user and their Firestore profile.
 */

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

import { auth, db } from '../config/firebase';
import { SafeBiteUser } from '../types/user';
import { logoutUser } from '../services/authService';
import { syncUserEmail } from '../services/userService';

/**
 * Defines the information and functionality available through the authentication context.
 */
interface AuthContextType {
    user: User | null;
    userProfile: SafeBiteUser | null;
    loading: boolean;
    error: string | null;
    logout: () => Promise<void>;
}

// Creates the shared authentication context.
const AuthContext = createContext<AuthContextType | undefined>(
    undefined
);

/**
 * Provides authentication information to all components within the application.
 */
export function AuthProvider({
    children
}: {
    children: ReactNode
}) {

    // Stores the currently authenticated Firebase user.
    const [user, setUser] = useState<User | null>(null);

    // Stores the user's Firestore profile.
    const [userProfile, setUserProfile] =
        useState<SafeBiteUser | null>(null);

    // Tracks authentication and profile loading.
    const [loading, setLoading] = useState(true);

    // Stores authentication or profile retrieval errors.
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {

        // Stores the active Firestore listener.
        let unsubscribeProfile: (() => void) | undefined;

        // Prevents multiple email synchronisation attempts
        // during the same authentication session.
        let emailSyncAttempted = false;

        // Listens for changes to Firebase authentication.
        const unsubscribeAuth = onAuthStateChanged(
            auth,
            (firebaseUser) => {

                // Remove the previous user's profile listener.
                unsubscribeProfile?.();

                // Allows email synchronisation for the current session.
                emailSyncAttempted = false;

                // Reset the authentication state.
                setUser(firebaseUser);
                setUserProfile(null);
                setError(null);
                setLoading(true);

                if (firebaseUser) {

                    // Reference the authenticated user's document.
                    const userRef = doc(
                        db,
                        'users',
                        firebaseUser.uid
                    );

                    // Listen for real-time profile changes.
                    unsubscribeProfile = onSnapshot(
                        userRef,
                        (snapshot) => {

                            if (snapshot.exists()) {
                                // Retrieves the user's Firestore profile.
                                const profile = snapshot.data() as SafeBiteUser;
                                // Stores the retrieved user profile.
                                setUserProfile(profile);

                                setError(null);

                                // Checks whether the verified authentication email
                                // differs from the email stored in Firestore.
                                if (
                                    !emailSyncAttempted &&
                                    firebaseUser.emailVerified &&
                                    firebaseUser.email &&
                                    firebaseUser.email !== profile.email &&
                                    auth.currentUser?.uid === firebaseUser.uid
                                ) {

                                    //Prevent repeated synchronisation attempts.
                                    emailSyncAttempted = true;

                                    //Sync the verified email with Firestore.
                                    syncUserEmail().catch((syncError) => {

                                        //Handles synchronisation failures without interrupting the authentication session
                                        console.error(
                                            'Email synchronisation failed:',
                                            syncError
                                        );
                                    });
                                }

                            } else {

                                // The profile may still be
                                // initialising during registration.
                                setUserProfile(null);
                            }

                            setLoading(false);
                        },
                        (profileError) => {

                            // Handle profile retrieval failures.
                            console.error(
                                'Profile retrieval failed:',
                                profileError.code
                            );

                            setUserProfile(null);
                            setError('Unable to load user profile.');
                            setLoading(false);
                        }
                    );

                } else {
                    // No user is currently authenticated.
                    setLoading(false);
                }
            },
            () => {
                //Handle authentication listener failures.
                unsubscribeProfile?.();
                setUser(null);
                setUserProfile(null);
                setError('Unable to verify authentication.');
                setLoading(false);
            }
        );

        //Remove listeners when the provider unmounts.
        return () => {
            unsubscribeAuth();
            unsubscribeProfile?.();
        };

    }, []);

    /**
     * Signs the current user out of SafeBite.
     */
    const logout = async () => {
        await logoutUser();
    };

    return (
        <AuthContext.Provider
            value={{ user, userProfile, loading, error, logout }}
        >
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Custom hook that allows components to access
 * the shared authentication context.
 */
export function useAuth() {

    const context = useContext(AuthContext);

    // Ensure the hook is used within the provider.
    if (context === undefined) {
        throw new Error(
            'useAuth must be used within an AuthProvider.'
        );
    }

    return context;
}