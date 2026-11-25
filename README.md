# Ça Mord

Ça Mord est un carnet de pêche multiplateforme (mobile et web) qui aide les pêcheurs à choisir où aller et à garder une trace de leurs sorties. L'app propose un catalogue des stations de rivière françaises, avec les espèces de poissons observées, le niveau et la température de l'eau, grâce aux données publiques Hub'Eau. Chaque utilisateur y enregistre ses prises (photo, taille, position), ses coins de pêche et ses sorties planifiées.

## API publique

[Hub'Eau](https://hubeau.eaufrance.fr), la plateforme publique française des données sur l'eau. Elle est gratuite, sans clé et sans inscription.

- **API principale (catalogue)** : Hub'Eau Poisson, état piscicole des rivières. [Documentation](https://hubeau.eaufrance.fr/page/api-poisson)
- **API complémentaires (détail d'une station)** :
  - Hydrométrie : [documentation](https://hubeau.eaufrance.fr/page/api-hydrometrie)
  - Température des cours d'eau : [documentation](https://hubeau.eaufrance.fr/page/api-temperature-continu)

Le catalogue appelle l'endpoint `https://hubeau.eaufrance.fr/api/v1/etat_piscicole/observations`, filtré sur les codes de taxon des espèces affichées (`code_alternatif_taxon`). L'API renvoie une ligne par poisson observé : le service les regroupe par station. Les endpoints d'hydrométrie et de température (détail d'une station) seront utilisés plus tard.

## Équipe

| Prénom et nom    | Compte GitHub |
| ---------------- | ------------- |
| Hugo CHICHKINE   | [ToxZeus](https://github.com/ToxZeus) (propriétaire du dépôt) |
| Johan LEDOUX     | [johanldx](https://github.com/johanldx) |
| Quentin BONHOURE | [zennomz](https://github.com/zennomz) |

## Répartition des parties

| Partie | Propriétaire     | Contenu                                              | CRUD Firebase |
| ------ | ---------------- | ---------------------------------------------------- | ------------- |
| A      | Johan LEDOUX     | Catalogue : modèle, service, hooks, vues             | `spots` (coins de pêche, créés depuis une station du catalogue) |
| B      | Hugo CHICHKINE   | Navigation et compte                                 | `catches` (prises, la première collection) |
| C      | Quentin BONHOURE | Données partagées : Context et composant qui le lit  | `trips` (sorties planifiées, qui lisent les spots via le Context) |

## Architecture

Le code suit une architecture MVC dans `src/` :

- `models/` : types des entités et fonctions pures (`matchesFilters`)
- `data/` : données locales complétant l'API
- `services/` : appels à l'API et conversion vers nos modèles
- `hooks/` : hooks contrôleurs (chargement, filtres, accès au Context)
- `context/` : état global et Provider
- `components/` : vues pures
- `app/` : écrans et navigation (Expo Router)

## Écrans et URL

| Écran                 | URL             | Fichier                          | Accès |
| --------------------- | --------------- | -------------------------------- | ----- |
| Connexion             | `/sign-in`      | `src/app/(auth)/sign-in.tsx`     | visiteur |
| Inscription           | `/sign-up`      | `src/app/(auth)/sign-up.tsx`     | visiteur |
| Catalogue (onglet)    | `/`             | `src/app/(tabs)/index.tsx`       | connecté |
| Prises (onglet)       | `/catches`      | `src/app/(tabs)/catches.tsx`     | connecté |
| Sorties (onglet)      | `/trips`        | `src/app/(tabs)/trips.tsx`       | connecté |
| Compte (onglet)       | `/account`      | `src/app/(tabs)/account.tsx`     | connecté |
| Détail d'une station  | `/stations/[id]` | `src/app/stations/[id].tsx`     | connecté |
| Nouvelle prise        | `/catches/new`  | `src/app/catches/new.tsx`        | connecté |
| Modifier une prise    | `/catches/[id]` | `src/app/catches/[id].tsx`       | connecté |
| Nouvelle sortie       | `/trips/new`   | `src/app/trips/new.tsx`          | connecté |
| Modifier une sortie   | `/trips/[id]`  | `src/app/trips/[id].tsx`         | connecté |
| Page introuvable      | toute autre URL | `src/app/+not-found.tsx`         | tous |

L'API utilisée est Hub'Eau (voir la section « API publique »).

## Authentification

Firebase Auth, par e-mail et mot de passe (`src/services/auth-service.ts`). L'`AuthProvider` (`src/context/AuthContext.tsx`) écoute la session et expose l'utilisateur connecté avec `useAuth()`. Dans `src/app/_layout.tsx`, `Stack.Protected` réserve les onglets et les détails aux utilisateurs connectés, et la connexion et l'inscription aux visiteurs. Sur mobile, la session est gardée dans AsyncStorage : elle reste ouverte après un redémarrage.

## Configuration Firebase

1. Dans la console Firebase, invitez les membres du groupe depuis **Paramètres du projet > Utilisateurs et autorisations**. Activez aussi **E-mail/Mot de passe** dans Authentication et créez Firestore en mode production, région `eur3`.
2. Créez une application Web dans le projet Firebase.
3. Copiez `.env.example` vers `.env.local` (PowerShell : `Copy-Item .env.example .env.local`) et renseignez les six valeurs depuis la configuration de l'application Web.
4. Ne partagez pas et ne committez jamais `.env.local`. Les clés `EXPO_PUBLIC_` sont intégrées dans l'application : elles identifient le projet, mais ce sont les règles Firestore qui protègent les données.

## Collections Firestore

Les données de chaque utilisateur sont rangées sous son identifiant : chacun ne voit que les siennes. Les règles de sécurité à publier dans la console Firebase sont dans `firestore.rules`. Après chaque modification, vérifiez que le contenu publié correspond au fichier.

### `users/{uid}/catches` : les prises

Lue en temps réel (`onSnapshot`).

| Champ       | Type      | Contrainte |
| ----------- | --------- | ---------- |
| `species`   | string    | `brochet`, `truite`, `carpe`, `perche`, `sandre` ou `silure` |
| `lengthCm`  | number    | entre 0 (exclu) et 300 |
| `weightKg`  | number    | facultatif, entre 0 (exclu) et 200 |
| `caughtAt`  | timestamp | date de la prise |
| `spotName`  | string    | de 1 à 100 caractères |
| `latitude`  | number    | entre -90 et 90 |
| `longitude` | number    | entre -180 et 180 |
| `photoUri`  | string    | facultatif, 500 caractères au plus |

### `users/{uid}/trips` : les sorties planifiées

Lue en temps réel (`onSnapshot`).

| Champ         | Type   | Contrainte |
| ------------- | ------ | ---------- |
| `name`        | string | de 1 à 100 caractères |
| `destination` | string | de 1 à 100 caractères |
| `startDate`   | string | date ISO, 10 à 30 caractères |
| `endDate`     | string | date ISO, 10 à 30 caractères |

Dans le Rules Playground, vérifiez au minimum : lecture refusée sans connexion, lecture/écriture autorisée pour le propriétaire avec un document valide, et accès refusé pour un autre utilisateur. Une écriture avec un nom vide ou trop long doit aussi être refusée.

## Qui a fait quoi (TP4)

- **Hugo CHICHKINE** : authentification (modèle, service, Context, `useAuth`, écrans de connexion et d'inscription, `Stack.Protected`, onglet Compte) et CRUD des prises (`catches`) : service, hook temps réel, écrans et règles de sécurité.
- **Quentin BONHOURE** : CRUD des sorties (`trips`) : service Firestore, écoute temps réel dans `TripsContext`, onglet Sorties, formulaire de création/modification, suppression et règles de sécurité.

## Démarrer

```bash
npm install
npx expo start
```

Vérification des types : `npx tsc --noEmit`.

## Workflow Git

GitHub Flow : jamais de travail direct sur `main`. Une branche par fonctionnalité (`feature/...`), des commits courts, puis une pull request relue par un autre membre avant la fusion.
