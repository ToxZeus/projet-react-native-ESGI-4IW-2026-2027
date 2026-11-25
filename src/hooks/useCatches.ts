import { useCallback, useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type { Catch, CatchInput } from "@/models/catch";
import {
  createCatch,
  deleteCatch,
  fetchCatches,
  toCatchMessage,
  updateCatch,
} from "@/services/catchService";

export type CatchesState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; catches: Catch[] };

export function useCatches() {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, setState] = useState<CatchesState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!uid) return;
    let active = true;

    fetchCatches(uid)
      .then((catches) => {
        if (active) setState({ status: "success", catches });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: "error", message: toCatchMessage(error) });
      });

    return () => {
      active = false;
    };
  }, [uid, attempt]);

  const reload = useCallback(() => {
    setState({ status: "loading" });
    setAttempt((value) => value + 1);
  }, []);

  // Exécute une écriture puis relit la liste sans repasser par le chargement.
  // Renvoie un message lisible si l'écriture échoue, undefined sinon.
  const write = useCallback(
    async (action: (uid: string) => Promise<unknown>): Promise<string | undefined> => {
      if (!uid) return "Vous devez être connecté.";
      try {
        await action(uid);
        setAttempt((value) => value + 1);
        return undefined;
      } catch (error) {
        return toCatchMessage(error);
      }
    },
    [uid],
  );

  const addCatch = useCallback(
    (input: CatchInput) => write((userId) => createCatch(userId, input)),
    [write],
  );
  const editCatch = useCallback(
    (id: string, input: CatchInput) => write((userId) => updateCatch(userId, id, input)),
    [write],
  );
  const removeCatch = useCallback(
    (id: string) => write((userId) => deleteCatch(userId, id)),
    [write],
  );

  return { state, reload, addCatch, editCatch, removeCatch };
}
