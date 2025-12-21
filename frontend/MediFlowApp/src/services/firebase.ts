import { auth } from '../config/firebase';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';

export const loginFirebase = async (email: string, password: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const token = await userCredential.user.getIdToken();
  return { user: userCredential.user, token };
};

export const registerFirebase = async (userData: any) => {
  const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
  const token = await userCredential.user.getIdToken();
  return { user: userCredential.user, token };
};
