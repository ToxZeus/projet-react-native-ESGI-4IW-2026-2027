import { FirebaseError } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type User,
} from "firebase/auth";
import type { AppUser, Credentials } from "@/models/user";
import { auth } from "@/services/firebase";

function toAppUser(user: User): AppUser {
  return { uid: user.uid, email: user.email ?? "" };
}

export async function signUp({ email, password }: Credentials): Promise<AppUser> {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  return toAppUser(user);
}

export async function signIn({ email, password }: Credentials): Promise<AppUser> {
  const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
  return toAppUser(user);
}

export function signOut(): Promise<void> {
  return firebaseSignOut(auth);
}

// Appelle le callback à chaque changement de session et renvoie la fonction de désabonnement.
export function onSessionChange(callback: (user: AppUser | null) => void): () => void {
  return onAuthStateChanged(auth, (user) => callback(user ? toAppUser(user) : null));
}

export function toAuthMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return "Une erreur inattendue est survenue. Réessayez.";
  }

  switch (error.code) {
    case "auth/invalid-email":
      return "L'adresse e-mail n'est pas valide.";
    case "auth/missing-password":
      return "Saisissez votre mot de passe.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "E-mail ou mot de passe incorrect.";
    case "auth/email-already-in-use":
      return "Un compte existe déjà avec cette adresse e-mail.";
    case "auth/weak-password":
      return "Le mot de passe doit contenir au moins 6 caractères.";
    case "auth/too-many-requests":
      return "Trop de tentatives. Réessayez dans quelques minutes.";
    case "auth/network-request-failed":
      return "Connexion impossible. Vérifiez votre réseau.";
    default:
      return "Une erreur est survenue. Réessayez.";
  }
}
