# Ça Mord

Ça Mord est un carnet de pêche multiplateforme (mobile et web) qui aide les pêcheurs à choisir où aller et à garder une trace de leurs sorties. L'app propose un catalogue des stations de rivière françaises, avec les espèces de poissons observées, grâce aux données publiques Hub'Eau. Chaque utilisateur y enregistre ses prises (espèce, taille, poids, lieu, position), ses coins de pêche et ses sorties planifiées.

## Version en ligne

[toxzeus.github.io/projet-react-native-ESGI-4IW-2026-2027](https://toxzeus.github.io/projet-react-native-ESGI-4IW-2026-2027/)

Le site est publié sur GitHub Pages par le workflow `.github/workflows/deploy-web.yml` à chaque push sur `main` : il est donc toujours à jour du dernier commit. Les six variables Firebase y sont fournies par les secrets du dépôt GitHub. Le site étant servi dans un sous-dossier, `experiments.baseUrl` est défini dans `app.json`, et le workflow copie `index.html` en `404.html` pour qu'une adresse comme `/stations/<id>` s'ouvre aussi après un rechargement.

## Fonctionnalités

- **Catalogue** des stations de rivière françaises (Hub'Eau), en grille sur ordinateur et en liste sur téléphone, avec une recherche et un filtre par espèce combinables.
- **Détail d'une station** : espèces observées, accessible directement par son adresse.
- **Coins de pêche** : enregistrer une station avec une note personnelle, modifier la note, la retirer.
- **Prises** : enregistrer, modifier et supprimer ses prises (espèce, taille, poids, lieu, position), mises à jour en temps réel.
- **Sorties planifiées** : créer, modifier et supprimer ses sorties, regroupées par date, avec un badge du nombre de sorties dans le catalogue.
- **Compte** : inscription, connexion et déconnexion par e-mail ; la session reste ouverte après un redémarrage.

### Captures d'écran

| | Web | Mobile |
| --- | --- | --- |
| Catalogue | ![Catalogue sur le web](docs/captures/web-catalogue.png) | ![Catalogue sur mobile](docs/captures/mobile-catalogue.png) |
| Détail d'une station | ![Détail sur le web](docs/captures/web-detail.png) | ![Détail sur mobile](docs/captures/mobile-detail.png) |
| Sorties | ![Sorties sur le web](docs/captures/web-sorties.png) | ![Sorties sur mobile](docs/captures/mobile-sorties.png) |

## API publique

[Hub'Eau](https://hubeau.eaufrance.fr), la plateforme publique française des données sur l'eau. Elle est gratuite, sans clé et sans inscription.

- **API principale (catalogue)** : Hub'Eau Poisson, état piscicole des rivières. [Documentation](https://hubeau.eaufrance.fr/page/api-poisson)

Le catalogue et le détail d'une station appellent l'endpoint `https://hubeau.eaufrance.fr/api/v1/etat_piscicole/observations`, filtré sur les codes de taxon des espèces affichées (`code_alternatif_taxon`). L'API renvoie une ligne par poisson observé : le service les regroupe par station.

Les API Hub'Eau d'[hydrométrie](https://hubeau.eaufrance.fr/page/api-hydrometrie) et de [température des cours d'eau](https://hubeau.eaufrance.fr/page/api-temperature-continu) ne sont pas utilisées dans cette version. Nous les avons testées : leurs stations ont d'autres codes que celles du catalogue, et les mesures de température sont rares et anciennes. Afficher le niveau ou la température d'une station obligerait à choisir une station voisine, parfois sur une autre rivière.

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
| C      | Quentin BONHOURE | Données partagées : Context et composant qui le lit  | `trips` (sorties planifiées ; le lien aux spots reste à intégrer) |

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
| Mes coins de pêche   | `/spots`        | `src/app/spots.tsx`             | connecté |
| Nouvelle prise        | `/catches/new`  | `src/app/catches/new.tsx`        | connecté |
| Modifier une prise    | `/catches/[id]` | `src/app/catches/[id].tsx`       | connecté |
| Nouvelle sortie       | `/trips/new`   | `src/app/trips/new.tsx`          | connecté |
| Modifier une sortie   | `/trips/[id]`  | `src/app/trips/[id].tsx`         | connecté |
| Page introuvable      | toute autre URL | `src/app/+not-found.tsx`         | tous |

L'API utilisée est Hub'Eau (voir la section « API publique »).

## Cycle de vie : `useFocusEffect`

L'onglet **Sorties** (`src/app/(tabs)/trips.tsx`) utilise `useFocusEffect` d'Expo Router. Les onglets restent montés quand on les quitte : un `useEffect` ne se relance donc pas quand on revient sur l'écran, alors que `useFocusEffect` s'exécute à chaque fois que l'écran reprend le focus. Il sert à deux choses :

- **Relancer l'écoute après une erreur.** Les sorties sont lues en temps réel avec `onSnapshot`, donc recharger à chaque affichage serait inutile. Mais quand une écoute Firestore échoue, elle est terminée et ne repart pas seule. Les causes citées par la documentation de Firebase sont un accès refusé par les règles de sécurité ou une requête invalide. Hors connexion, une écoute n'échoue pas : elle attend le retour du réseau et reprend seule. Au retour sur l'onglet, si l'état est « erreur », on appelle `reload()` sans attendre que l'utilisateur appuie sur « Réessayer ». Le statut est lu dans une ref pour ne tester l'erreur qu'au moment de l'affichage : sinon une erreur persistante (règles refusées, par exemple) relancerait la lecture en boucle.
- **Nettoyer au départ de l'écran.** La fonction de nettoyage efface le message d'une suppression qui a échoué, pour qu'il ne reste pas affiché quand on revient sur l'onglet.

## Authentification

Firebase Auth, par e-mail et mot de passe (`src/services/auth-service.ts`). L'`AuthProvider` (`src/context/AuthContext.tsx`) écoute la session et expose l'utilisateur connecté avec `useAuth()`. Dans `src/app/_layout.tsx`, `Stack.Protected` réserve les onglets et les détails aux utilisateurs connectés, et la connexion et l'inscription aux visiteurs. Sur mobile, la session est gardée dans AsyncStorage : elle reste ouverte après un redémarrage.

## Configuration Firebase

1. Dans la console Firebase, invitez les membres du groupe depuis **Paramètres du projet > Utilisateurs et autorisations**. Activez aussi **E-mail/Mot de passe** dans Authentication et créez Firestore en mode production, région `eur3`.
2. Créez une application Web dans le projet Firebase.
3. Copiez `.env.example` vers `.env.local` (PowerShell : `Copy-Item .env.example .env.local`) et renseignez les six valeurs depuis la configuration de l'application Web.
4. Ne partagez pas et ne committez jamais `.env.local`. Les clés `EXPO_PUBLIC_` sont intégrées dans l'application : elles identifient le projet, mais ce sont les règles Firestore qui protègent les données.

## Collections Firestore

Les données de chaque utilisateur sont rangées sous son identifiant : chacun ne voit que les siennes. Les règles de sécurité à publier dans la console Firebase sont dans `firestore.rules`. Après chaque modification, vérifiez que le contenu publié correspond au fichier.

### `users/{uid}/spots/{stationId}` : les coins de pêche

Depuis le détail d'une station, « Enregistrer » crée un coin avec une note personnelle facultative. Une fois enregistré, « Enregistrer la note » modifie ou efface cette note et « Retirer » supprime le coin et sa note. « Mes coins de pêche », accessible depuis le Catalogue, affiche les coins et permet de retourner à leur station ou de les retirer, même si Hub'Eau est indisponible.

Un seul coin par station et par utilisateur : l'identifiant du document est celui de la station. La création est transactionnelle : un nouvel enregistrement du même coin ne remplace pas sa note. La liste est lue en temps réel (`onSnapshot`), triée par nom ; `useSpots` désabonne l'ancien compte lors d'un changement de session et ignore ses événements tardifs.

| Champ       | Type   | Contrainte |
| ----------- | ------ | ---------- |
| `stationId` | string | identique à l'identifiant du document, 1 à 100 caractères parmi lettres, chiffres, `_`, `-` |
| `name`      | string | nom de la station, 1 à 200 caractères |
| `latitude`  | number | entre -90 et 90 |
| `longitude` | number | entre -180 et 180 |
| `note`      | string | vide si absente, 1 000 caractères au plus |

Le nom et les coordonnées sont conservés à la création pour afficher la liste sans appel Hub'Eau. Seule la note est modifiable. Les règles refusent les champs supplémentaires et tout accès d'un autre utilisateur. Publiez le fichier `firestore.rules` dans la console Firebase avant d'utiliser cette collection. Dans le Rules Playground, vérifiez aussi un identifiant différent de `stationId`, une note trop longue et une modification des coordonnées : ces écritures doivent être refusées.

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
| `photoUri`  | string    | facultatif, 500 caractères au plus ; prévu par le modèle et les règles, mais aucun écran ne le renseigne pour l'instant |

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

- **Johan LEDOUX** : catalogue et détail des stations, CRUD des coins (`spots`) : modèle, service, `useSpots`, note personnelle, liste des coins, règles de sécurité et tests unitaires.
- **Hugo CHICHKINE** : authentification (modèle, service, Context, `useAuth`, écrans de connexion et d'inscription, `Stack.Protected`, onglet Compte) et CRUD des prises (`catches`) : service, hook temps réel, écrans et règles de sécurité.
- **Quentin BONHOURE** : CRUD des sorties (`trips`) : service Firestore, écoute temps réel dans `TripsContext`, onglet Sorties, formulaire de création/modification, suppression et règles de sécurité.

## Démarrer

```bash
npm install
npx expo start
```

Vérifications : `npm test -- --watch=false`, `npx expo lint` et `npx tsc --noEmit`. Les tests des spots couvrent le modèle, le service Firestore simulé, le hook et les interactions des vues ; ils ne publient pas les règles et ne remplacent pas leur validation dans le Rules Playground.

## Bonus réalisés

- **Tests automatisés** (Jest) des fonctions du modèle, des services, des hooks et de vues : `src/models/__tests__`, `src/services/__tests__`, `src/hooks/__tests__` et `src/components/__tests__`.

## Déclaration d'usage de l'IA

Nous avons utilisé des outils d'IA générative, dans le respect de la règle du sujet : chaque membre doit comprendre et savoir expliquer tout le code.

- **Hugo CHICHKINE** : Claude Code, pour vérifier le projet par rapport au sujet et à la grille de notation, préparer le déploiement sur GitHub Pages (workflow GitHub Actions), écrire le `useFocusEffect` de l'onglet Sorties avec son explication, rédiger des parties du README et préparer des fiches de révision pour la soutenance.
- **Johan LEDOUX** : Gemini (Google Antigravity) et Codex, pour l’accompagnement au développement des fonctionnalités, la réflexion sur les choix d’architecture, la résolution de problèmes techniques, la génération des tests unitaires et la vérification du respect des consignes du sujet.
- **Quentin BONHOURE** : Gemini et Claude Code, pour l'aide à la réalisation et à l'ajustement de la partie visuelle, la résolution de problèmes rencontrés, la vérification de la complétude du projet, le contrôle de la cohérence globale et la vérification du bon passage des tests.

## Workflow Git

GitHub Flow : jamais de travail direct sur `main`. Une branche par fonctionnalité (`feature/...`), des commits courts, puis une pull request relue par un autre membre avant la fusion.
