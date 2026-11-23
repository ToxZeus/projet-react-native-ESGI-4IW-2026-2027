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

| Écran                 | URL             | Fichier                          |
| --------------------- | --------------- | -------------------------------- |
| Catalogue (onglet)    | `/`             | `src/app/(tabs)/index.tsx`       |
| Sorties (onglet)      | `/trips`        | `src/app/(tabs)/trips.tsx`       |
| Détail d'une station  | `/stations/[id]` | `src/app/stations/[id].tsx`     |
| Page introuvable      | toute autre URL | `src/app/+not-found.tsx`         |

L'API utilisée est Hub'Eau (voir la section « API publique »).

## Démarrer

```bash
npm install
npx expo start
```

Vérification des types : `npx tsc --noEmit`.

## Workflow Git

GitHub Flow : jamais de travail direct sur `main`. Une branche par fonctionnalité (`feature/...`), des commits courts, puis une pull request relue par un autre membre avant la fusion.
