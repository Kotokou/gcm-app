# 🎮 GC Manager — Game Center Management

Logiciel de gestion de salle de jeux vidéo développé avec **Next.js 14**.

## Installation

```bash
# 1. Décompresser le dossier et entrer dedans
cd gcm-app

# 2. Installer les dépendances
npm install

# 3. Lancer en développement
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000) dans le navigateur.

## Comptes de démonstration

| Profil  | Identifiant | Mot de passe |
|---------|-------------|--------------|
| Gérant  | `gerant`    | `gerant123`  |
| Admin   | `admin`     | `admin123`   |

## Fonctionnalités

### Gérant
- Vue live des postes (LIBRE / EN JEU)
- Démarrer une session (choix console + durée)
- Timer automatique avec alertes visuelles
- Historique des ventes

### Admin
- Tableau de bord complet (stats + graphiques)
- Gestion des postes
- Gestion des consoles
- Grille tarifaire par console
- Gestion des utilisateurs
- Rapports de ventes
- Gestion de la licence

## Build production

```bash
npm run build
npm start
```
