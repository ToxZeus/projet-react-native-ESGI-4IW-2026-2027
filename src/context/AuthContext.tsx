import { createContext, useEffect, useState, type ReactNode } from "react";
import type { AppUser } from "@/models/user";
import { onSessionChange } from "@/services/auth-service";

export type AuthContextValue = {
  user: AppUser | null;
  // Vrai tant que Firebase n'a pas fini de vérifier la session enregistrée.
  initializing: boolean;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [value, setValue] = useState<AuthContextValue>({ user: null, initializing: true });

  // On s'abonne au montage ; la fonction renvoyée désabonne au démontage.
  useEffect(() => onSessionChange((user) => setValue({ user, initializing: false })), []);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
