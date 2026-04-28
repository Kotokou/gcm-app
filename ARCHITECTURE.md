# GCM App — Architecture avec Panel Admin & Licences

## Le Flux Choisi (source de vérité)

```
┌─ NOUS (Fournisseur) ──────────────────────────────────────────┐
│  1. On crée le compte client sur notre panel web              │
│  2. Ça génère automatiquement une clé de licence signée       │
│  3. On envoie les accès (email/mdp) + la clé au client        │
└───────────────────────────────────────────────────────────────┘
                            │
                            ▼ (une seule fois, en ligne obligatoire)
┌─ CLIENT (Première connexion) ─────────────────────────────────┐
│  1. Ouvre l'app Electron                                      │
│  2. Se connecte avec ses accès (appel API → notre serveur)    │
│  3. Saisit sa clé de licence                                  │
│  4. Notre serveur valide et retourne un token signé           │
│  5. Le token + les méta-données sont stockés localement (SQLite)│
│  ✅ L'app est activée. Internet plus requis au quotidien.     │
└───────────────────────────────────────────────────────────────┘
                            │
                            ▼ (mode normal, offline-first)
┌─ USAGE QUOTIDIEN ──────────────────────────────────────────────┐
│  App vérifie localement: date d'expiration + signature HMAC   │
│  Si online → heartbeat silencieux toutes les 24h              │
│  Si offline → tolérance X jours, puis mode dégradé           │
└───────────────────────────────────────────────────────────────┘
```

---

## Implications sur l'Architecture

### Ce que ça implique côté NOUS (Fournisseur)

On a besoin de **deux choses côté serveur** :

#### 1. Panel Admin Web (notre interface interne)
Une simple app web pour nous, hébergée sur notre serveur.

```
Fonctionnalités:
 - Créer un compte client (nom, email, plan, date d'expiration)
 - Générer & afficher la clé de licence
 - Voir tous les clients et leur statut (actif/expiré/suspendu)
 - Suspendre / réactiver un client
 - Renouveler une licence (changer la date d'expiration)
```

#### 2. API de Licences (endpoint HTTPS)
Une petite API REST, accessible depuis l'app Electron des clients.

```
POST /api/license/activate      ← Activation initiale (one-shot)
POST /api/license/heartbeat     ← Vérification périodique (online)
GET  /api/license/status        ← Status en temps réel si online
POST /api/auth/login            ← Connexion initiale du client
```

---

### Ce que ça implique côté CLIENT (App Electron)

#### La Licence Stockée Localement

Après activation, on stocke dans SQLite (table `config`) :

```json
{
  "clientId": "uuid-généré-à-l-installation",
  "plan": "pro",
  "activatedAt": "2026-04-28T12:00:00Z",
  "expiresAt": "2027-04-28T12:00:00Z",
  "features": ["postes", "rapports", "arduino", "multi-gerant"],
  "lastHeartbeat": "2026-04-28T11:00:00Z",
  "offlineTolerance": 7,
  "signature": "HMAC-SHA256(tout_le_payload, SECRET_PARTAGÉ)"
}
```

> La **signature HMAC** empêche le client de modifier les dates ou le plan localement.  
> Le **`SECRET_PARTAGÉ`** est intégré dans le binaire Electron (obfusqué).

#### La Logique de Vérification au Démarrage

```
App démarre
    │
    ▼
Licence locale existe ?
    ├── NON → Afficher écran d'activation (online requis)
    └── OUI
         │
         ▼
    Signature HMAC valide ?
         ├── NON → Licence corrompue/falsifiée → Blocage
         └── OUI
              │
              ▼
         Date d'expiration passée ? (vérif locale)
              ├── OUI → Afficher écran de renouvellement
              └── NON
                   │
                   ▼
              Internet disponible ?
                   ├── OUI → Heartbeat → Si suspendu côté nous → Blocage
                   └── NON → Offline depuis combien de jours ?
                              ├── < 7j → ✅ App se lance normalement
                              └── ≥ 7j → Mode dégradé / Blocage
```

---

## Diagramme Global de l'Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                     NOTRE INFRASTRUCTURE                         │
│                                                                  │
│  ┌─────────────────┐      ┌──────────────────────────────────┐  │
│  │   Panel Admin   │      │      API Licences (HTTPS)        │  │
│  │   (Web App)     │─────▶│  /activate /heartbeat /status    │  │
│  └─────────────────┘      └──────────────────┬───────────────┘  │
│                                              │                   │
│                            ┌─────────────────▼──────────────┐   │
│                            │    Base de données cloud        │   │
│                            │  (PostgreSQL ou MongoDB)        │   │
│                            │  clients / licences / logs      │   │
│                            └────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────┘
                               │ HTTPS (online uniquement)
                               │
┌─────────────────────────────────────────────────────────────────┐
│                   CHEZ LE CLIENT (Desktop)                      │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                    Electron Shell                         │  │
│  │  ┌──────────────┐    ┌────────────────────────────────┐  │  │
│  │  │  Next.js UI  │    │    Backend Express (port 3005) │  │  │
│  │  │  (Renderer)  │◀──▶│  - API locale                  │  │  │
│  │  └──────────────┘    │  - License Manager             │  │  │
│  │                      │  - Arduino Handler             │  │  │
│  │                      └──────────────┬─────────────────┘  │  │
│  │                                     │                     │  │
│  │                      ┌──────────────▼─────────────────┐  │  │
│  │                      │       SQLite (locale)           │  │  │
│  │                      │  users / postes / sales /       │  │  │
│  │                      │  sessions / config / licence    │  │  │
│  │                      └────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────────┘  │
│                               │ Serial USB                      │
│                        ┌──────▼──────┐                          │
│                        │   Arduino   │                          │
│                        │  (Relais /  │                          │
│                        │   GPIO)     │                          │
│                        └─────────────┘                         │
└─────────────────────────────────────────────────────────────────┘
```

---

## Hiérarchie des Rôles

```
┌─────────────────────────────────────────────────────────┐
│                    NOUS (Fournisseur)                   │
│              Super Admin / Licences Manager             │
│  - Contrôle toutes les licences de tous les clients     │
│  - Peut suspendre / réactiver un client                 │
│  - Génère les clés de licence                           │
└──────────────────────────┬──────────────────────────────┘
                           │ Licence activée
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    CLIENT (Admin)                       │
│              Propriétaire du Game Center                │
│  - Contrôle toutes les fonctionnalités de son site      │
│  - Crée et gère ses Gérants (sans limite)               │
│  - Voit tous les rapports financiers                    │
│  - Gère les postes, tarifs, consoles                    │
└──────────────────────────┬──────────────────────────────┘
                           │ Crée des comptes
                           ▼
┌─────────────────────────────────────────────────────────┐
│                    GÉRANT (Manager)                     │
│              Employé du Game Center                     │
│  - Accès limité selon ce que l'Admin lui octroie        │
│  - Enregistre les ventes / sessions                     │
│  - Lance/arrête des postes via Arduino                  │
│  - Ne peut PAS gérer les licences ou les comptes admin  │
└─────────────────────────────────────────────────────────┘
```

---

## Plans de Licences

| Plan | Postes max | Gérants max | Arduino | Rapports avancés |
|------|-----------|-------------|---------|------------------|
| Starter | 5 | 1 | ✅ | ❌ |
| Pro | 20 | 5 | ✅ | ✅ |
| Enterprise | ∞ | ∞ | ✅ | ✅ |

---

## Feuille de Route

### Phase 1 — Notre Panel Admin (côté fournisseur)
Technologie recommandée : **Next.js** hébergé sur notre serveur

- [ ] Auth pour nous (login sécurisé super admin)
- [ ] CRUD clients (créer, voir, modifier, suspendre)
- [ ] Génération de clés de licence (HMAC signées)
- [ ] Dashboard : liste des clients, statuts, dates d'expiration
- [ ] API `/activate`, `/heartbeat`, `/status`

### Phase 2 — Activation & Licence dans l'App Electron
- [ ] Écran d'activation (première ouverture)
- [ ] Module `LicenseManager` dans le backend Express
- [ ] Heartbeat silencieux (toutes les 24h si online)
- [ ] Logic offline : vérifier `lastHeartbeat` vs date actuelle
- [ ] Blocage gracieux avec message clair si expiré/suspendu

### Phase 3 — Arduino
- [ ] Intégration `serialport` dans le backend Express
- [ ] Auto-détection du port COM/USB
- [ ] Protocole de commandes défini (`START:3`, `STOP:3`, `STATUS`, `STOP:ALL`)
- [ ] Tests de communication
- [ ] Feedback temps réel via WebSocket (UI ↔ Backend ↔ Arduino)

### Phase 4 — Packaging & Distribution
- [ ] `electron-builder` pour `.exe` Windows / `.AppImage` Linux
- [ ] Obfuscation du secret HMAC dans le binaire
- [ ] Chiffrement de la BD locale (sqlite-cipher, optionnel)
- [ ] Script de mise à jour auto (auto-updater)

---

## Résumé des Implications Techniques

| Besoin | Implication |
|--------|-------------|
| Création compte client côté nous | Panel Admin web + BD cloud |
| Activation one-shot (online) | API `/activate` HTTPS + écran dédié dans Electron |
| Usage offline quotidien | Licence signée HMAC stockée en SQLite local |
| Détection expiration offline | Comparaison `expiresAt` vs date locale + `lastHeartbeat` |
| Détection suspension online | Heartbeat 24h vers notre API |
| Anti-falsification locale | Signature HMAC vérifiée à chaque démarrage |
| Limite de jours offline | Champ `offlineTolerance` dans la licence |

---

> **Par où commencer ?** Démarrer par **Phase 1 (Panel Admin)** car c'est la fondation :
> sans elle on ne peut pas créer de clients ni générer de licences.
> On peut le développer en parallèle de l'app Electron.
