# AutoSuivi — Frontend Web

Interface web de l'application **AutoSuivi** (suivi des véhicules, carnet d'entretien et gestion des échéances d'assurance), développée en **React + TypeScript + Vite** selon une architecture modulaire inspirée de CyberGuardian AI et connectée à l'API REST Spring Boot (`Backend_AutoSuivi`).

---

## Stack technique

| Outil / Bibliothèque | Version (`package.json`) | Rôle |
| --- | --- | --- |
| React & React DOM | `^19.1.0` | Interface utilisateur et composants |
| TypeScript | `~5.8.3` | Typage strict aligné sur les DTOs Java |
| Vite | `^6.3.5` | Serveur de développement, proxy `/api` et bundler |
| React Router DOM | `^7.5.0` | Routage SPA et protection par rôle |
| Axios | `^1.8.4` | Client HTTP avec intercepteurs JWT |
| Lucide React | `^0.487.0` | Icônes vectorielles |
| Oxlint | `^0.16.5` | Linter rapide (`oxlint src`) |

---

## Prérequis & Installation

- **Node.js** (recommandé : v20+ / testé avec v24) et **npm**
- **Backend AutoSuivi** démarré sur `http://localhost:8080`

```bash
cd Frontend_AutoSuivi
npm install
npm run dev
```

L'application est accessible par défaut sur `http://localhost:5173`.

---

## Scripts disponibles

| Commande | Action |
| --- | --- |
| `npm run dev` | Lance le serveur de développement Vite (`port 5173`) |
| `npm run lint` | Exécute `oxlint src` sur le code source |
| `npm run build` | Vérifie le typage (`tsc -b`) et génère le bundle de production (`dist/`) |
| `npm run preview` | Prévisualise localement le build de production |

---

## Configuration & Proxy API

### En développement
Dans `vite.config.ts`, toutes les requêtes préfixées par `/api` sont proxifiées vers `http://localhost:8080` (`changeOrigin: true`), ce qui évite les problèmes de CORS pendant le développement local.

### En production
Dans `src/config/env.ts` et `src/api/client.ts`, la base URL est lue depuis `VITE_API_URL` (vide par défaut pour utiliser le proxy ou le même domaine) :

```env
VITE_API_URL=https://api.votre-domaine.com
```

---

## Architecture du projet

```text
Frontend_AutoSuivi/
├── index.html
├── package.json
├── tsconfig.json / tsconfig.app.json / tsconfig.node.json
├── vite.config.ts
└── src/
    ├── main.tsx                        # Point d'entrée React et styles globaux
    ├── App.tsx                         # BrowserRouter + AuthProvider + AppRoutes
    ├── api/
    │   ├── client.ts                   # Instance Axios + intercepteurs Bearer & 401
    │   └── services/
    │       ├── authService.ts          # Connexion, inscription, profil connecté
    │       ├── vehiculeService.ts      # CRUD véhicules
    │       ├── assuranceService.ts     # Assurances et renouvellements
    │       ├── interventionService.ts  # Carnet d'entretien (historique + ajout)
    │       ├── dashboardService.ts     # Tableau de bord propriétaire
    │       └── adminService.ts         # Tableau de bord, comptes et rappels admin
    ├── assets/styles/
    │   ├── index.css                   # Variables CSS (thèmes dark/light), glassmorphism
    │   └── App.css                     # Styles partagés (tableaux, modales, formulaires, badges)
    ├── components/
    │   ├── Layout.tsx / Layout.css     # Coquille applicative (Sidebar + Header + Outlet)
    │   ├── layout/
    │   │   ├── Sidebar.tsx             # Navigation adaptative par rôle + barre mobile
    │   │   └── Header.tsx              # En-tête, profil connecté et bascule de thème
    │   └── ui/
    │       ├── MetricCard.tsx / .css   # Cartes d'indicateurs KPI
    │       ├── Modal.tsx               # Fenêtre modale via createPortal
    │       └── CustomSelect.tsx / .css # Sélecteur personnalisé accessible
    ├── config/
    │   ├── env.ts                      # Variables d'environnement typées
    │   └── constants.ts                # Clés localStorage et libellés des enums métier
    ├── contexts/
    │   └── AuthContext.tsx             # État utilisateur, stockage JWT, écouteur 401
    ├── pages/
    │   ├── auth/
    │   │   └── LoginPage.tsx / .css    # Connexion et inscription propriétaire
    │   ├── proprietaire/
    │   │   ├── dashboard/ProprietaireDashboardPage.tsx
    │   │   ├── vehicules/VehiculesPage.tsx
    │   │   ├── vehicules/VehiculeDetailPage.tsx
    │   │   ├── assurances/AssurancesPage.tsx
    │   │   └── interventions/InterventionsPage.tsx
    │   └── admin/
    │       ├── dashboard/AdminDashboardPage.tsx
    │       ├── users/AdminUsersPage.tsx
    │       └── rappels/AdminRappelsPage.tsx
    ├── routes/
    │   └── index.tsx                   # ProtectedRoute, PublicOnlyRoute, RoleBasedDashboard
    ├── types/
    │   └── index.ts                    # Enums & interfaces alignés sur les DTOs backend
    └── utils/
        ├── formatters.ts               # Dates, FCFA, kilométrage, extraction d'erreurs API
        └── validators.ts               # Validations e-mail, mot de passe, année, date
```

---

## Authentification & Sécurité

1. **Stockage du jeton** : lors de `POST /api/auth/connexion`, le JWT retourné (`ConnexionResponse.jeton`) est stocké dans `localStorage` sous la clé `autosuivi_jwt_token` (`TOKEN_STORAGE_KEY`).
2. **Injection automatique** : l'intercepteur de requête dans `src/api/client.ts` ajoute l'en-tête `Authorization: Bearer <jeton>` à chaque appel API.
3. **Hydratation de session** : au chargement de l'application, `AuthContext` appelle `GET /api/utilisateurs/moi` si un jeton est présent afin de restaurer l'utilisateur et son rôle (`PROPRIETAIRE` ou `ADMINISTRATEUR`).
4. **Inscription** : `POST /api/auth/inscription` crée le compte puis redirige l'utilisateur vers l'onglet **Connexion** avec son adresse e-mail préremplie et un message de confirmation.
5. **Expiration / 401** : toute réponse `401` sur une route protégée supprime le jeton local et déclenche l'événement `autosuivi:unauthorized`, ramenant l'utilisateur vers `/login`.

---

## Routes & Fonctionnalités par rôle

### Routes publiques
- `/login` (`PublicOnlyRoute`) : connexion et création de compte propriétaire.

### Espace Propriétaire (`PROPRIETAIRE`)
- `/` : tableau de bord des échéances (`GET /api/tableau-de-bord?jours=...` avec fenêtre configurable 7 / 15 / 30 / 60 jours : véhicules, véhicules sans assurance, assurances expirées et expirant bientôt).
- `/vehicules` : liste, recherche, filtrage (`VOITURE` / `MOTO`), ajout, modification et suppression confirmée (`?confirmer=true`) des véhicules.
- `/vehicules/:id` : fiche détaillée avec deux onglets :
  - **Assurances** : historique des périodes, ajout d'un contrat (`MENSUEL`, `TRIMESTRIEL`, `ANNUEL`) et renouvellement (`POST /api/assurances/{id}/renouvellement`).
  - **Carnet d'entretien** : historique filtrable par type (`VIDANGE`, `REVISION`, `REPARATION`, `CONTROLE`, `AUTRE`) et enregistrement d'interventions.
- `/assurances` : vue consolidée des assurances filtrable par véhicule.
- `/interventions` : historique global d'entretien filtrable par véhicule et par type.

### Espace Administrateur (`ADMINISTRATEUR`)
- `/admin/dashboard` : vue d'ensemble agrégée (`GET /api/admin/tableau-de-bord?jours=...` : comptes, parc véhicules, couverture assurance, rappels et total d'interventions).
- `/admin/utilisateurs` : consultation des comptes (`GET /api/admin/utilisateurs`), filtrage par rôle et statut, consultation de profil et désactivation (`POST /api/admin/utilisateurs/{id}/desactivation` avec protection contre l'auto-désactivation).
- `/admin/rappels` : suivi des indicateurs de rappels et déclenchement manuel du traitement (`POST /api/admin/rappels/executer`, avec date de simulation optionnelle) affichant le bilan (`envoyes`, `echecs`, `ignores`).

---

## Thème & Responsive

- **Thème sombre / clair** : bascule disponible dans `Header.tsx`, persistée dans `localStorage` (`app-theme`) via l'attribut `data-theme="light"` sur `<html>`.
- **Responsive** : sur écran `<= 768px`, la barre latérale se transforme automatiquement en barre de navigation fixe en bas de l'écran.
