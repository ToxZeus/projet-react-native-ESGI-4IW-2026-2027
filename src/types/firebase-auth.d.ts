// Les types publics de Firebase oublient cette fonction, pourtant
// bien présente sur mobile : on la déclare nous-mêmes
import { Persistence, ReactNativeAsyncStorage } from "firebase/auth";
declare module "firebase/auth" {
  export function getReactNativePersistence(
    storage: ReactNativeAsyncStorage,
  ): Persistence;
}
