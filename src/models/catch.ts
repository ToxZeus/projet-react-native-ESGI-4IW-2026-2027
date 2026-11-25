export type Species =
  | "brochet"
  | "truite"
  | "carpe"
  | "perche"
  | "sandre"
  | "silure";

export type Catch = {
  id: string;
  species: Species;
  lengthCm: number;
  caughtAt: string;
  spotName: string;
  latitude: number;
  longitude: number;
  weightKg?: number;
  photoUri?: string;
};

// Ce que l'utilisateur saisit : tout sauf l'identifiant, attribué par Firestore.
export type CatchInput = Omit<Catch, "id">;

export const SPECIES: Species[] = ["brochet", "truite", "carpe", "perche", "sandre", "silure"];

// Les mêmes limites sont vérifiées par les règles Firestore.
export const CATCH_LIMITS = {
  spotNameMaxLength: 100,
  lengthCmMax: 300,
  weightKgMax: 200,
};

// Les champs d'un formulaire sont du texte : la conversion en nombres se fait ici.
export type CatchFormValues = {
  species: Species;
  lengthCm: string;
  weightKg: string;
  spotName: string;
  latitude: string;
  longitude: string;
};

export type CatchFormResult =
  | { ok: true; input: CatchInput }
  | { ok: false; error: string };

export function toCatchFormValues(item?: Catch): CatchFormValues {
  return {
    species: item?.species ?? "brochet",
    lengthCm: item ? String(item.lengthCm) : "",
    weightKg: item?.weightKg !== undefined ? String(item.weightKg) : "",
    spotName: item?.spotName ?? "",
    latitude: item ? String(item.latitude) : "",
    longitude: item ? String(item.longitude) : "",
  };
}

// Accepte la virgule décimale française ; une chaîne vide donne NaN.
function toNumber(value: string): number {
  const trimmed = value.trim().replace(",", ".");
  return trimmed === "" ? Number.NaN : Number(trimmed);
}

// base fournit ce que le formulaire ne saisit pas : la date de la prise et sa photo éventuelle.
export function parseCatchForm(
  values: CatchFormValues,
  base: Pick<CatchInput, "caughtAt" | "photoUri">,
): CatchFormResult {
  const lengthCm = toNumber(values.lengthCm);
  const weightKg = values.weightKg.trim() === "" ? undefined : toNumber(values.weightKg);
  const spotName = values.spotName.trim();
  const latitude = toNumber(values.latitude);
  const longitude = toNumber(values.longitude);

  if (!(lengthCm > 0 && lengthCm <= CATCH_LIMITS.lengthCmMax)) {
    return { ok: false, error: `La taille doit être comprise entre 1 et ${CATCH_LIMITS.lengthCmMax} cm.` };
  }
  if (weightKg !== undefined && !(weightKg > 0 && weightKg <= CATCH_LIMITS.weightKgMax)) {
    return { ok: false, error: `Le poids doit être compris entre 0 et ${CATCH_LIMITS.weightKgMax} kg.` };
  }
  if (spotName === "" || spotName.length > CATCH_LIMITS.spotNameMaxLength) {
    return { ok: false, error: `Le lieu est obligatoire (${CATCH_LIMITS.spotNameMaxLength} caractères au plus).` };
  }
  if (!(latitude >= -90 && latitude <= 90) || !(longitude >= -180 && longitude <= 180)) {
    return { ok: false, error: "La latitude doit être entre -90 et 90, la longitude entre -180 et 180." };
  }

  return {
    ok: true,
    input: {
      species: values.species,
      lengthCm,
      weightKg,
      spotName,
      latitude,
      longitude,
      caughtAt: base.caughtAt,
      photoUri: base.photoUri,
    },
  };
}

export type CatchFilters = {
  search: string;
  species: Species | "all";
};

export const DEFAULT_CATCH_FILTERS: CatchFilters = {
  search: "",
  species: "all",
};

export function matchesFilters(item: Catch, filters: CatchFilters): boolean {
  const query = filters.search.trim().toLowerCase();
  const matchesSearch =
    query === "" ||
    item.spotName.toLowerCase().includes(query) ||
    item.species.includes(query);
  const matchesSpecies =
    filters.species === "all" || item.species === filters.species;
  return matchesSearch && matchesSpecies;
}
