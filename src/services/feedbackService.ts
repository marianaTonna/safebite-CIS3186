import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { Platform } from 'react-native';
import { auth, db } from '../config/firebase';

export async function submitFeedback(
    message: string,
    screen: string
): Promise<void> {
    const user = auth.currentUser;

    if (!user) {
        throw new Error('User is not authenticated.');
    }

    await addDoc(collection(db, 'feedback'), {
        userId: user.uid,
        message: message.trim(),
        screen: screen,
        platform: Platform.OS,
        createdAt: serverTimestamp()
    });
}
