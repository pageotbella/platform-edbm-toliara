# Plateforme d'opportunités d'investissement — EDBM Toliara

Plateforme web interactive de valorisation des opportunités d'investissement dans la région Atsimo-Andrefana (Sud-Ouest de Madagascar) : catalogue, recherche et filtres, carte interactive, favoris, demandes d'intérêt, et espaces de gestion pour les agents de l'EDBM et les administrateurs.

Le cahier des charges complet se trouve dans [projet-context.md](projet-context.md).

## Technologies

| Partie | Technologies |
| --- | --- |
| Frontend (`client/`) | React, Vite, TypeScript, Tailwind CSS, shadcn/ui, React Router, TanStack Query, Zustand, React Hook Form, Zod, Leaflet |
| Backend (`server/`) | Node.js, Express, Drizzle ORM, PostgreSQL, Better Auth, Zod |
| Outils | npm, ESLint, drizzle-kit, tsx |

Aucun Docker n'est nécessaire : PostgreSQL s'utilise en local (ou hébergé).

## Prérequis

- Node.js 22 LTS (20.19 minimum) et npm
- PostgreSQL 16 ou plus, installé sur la machine
- Git

## Installation

```bash
git clone <url-du-depot> edbm-platform
cd edbm-platform
npm install            # outils de la racine (concurrently)
npm run install:all    # dépendances de server/ et client/
```

### 1. Base de données

Dans `psql` (ou « SQL Shell » sous Windows) :

```sql
CREATE USER edbm WITH PASSWORD 'edbm_dev';
CREATE DATABASE edbm OWNER edbm;
```

### 2. Variables d'environnement

```bash
cp server/.env.example server/.env
```

Renseigne `server/.env` :

```bash
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://edbm:edbm_dev@localhost:5432/edbm
BETTER_AUTH_SECRET=<32 caractères minimum>
BETTER_AUTH_URL=http://localhost:3000
CLIENT_URL=http://localhost:5173
```

Pour générer le secret :

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Si le mot de passe de la base contient des caractères spéciaux (`@`, `#`, `/`…), encode-les dans l'URL (`@` devient `%40`).

### 3. Tables et données initiales

```bash
cd server
npm run db:migrate     # crée les tables
npm run db:seed        # secteurs, régions (et données de démonstration si le seed les inclut)
cd ..
```

### 4. Lancer le projet

```bash
npm run dev
```

- Application : http://localhost:5173
- API : http://localhost:3000/api/health

### 5. Créer le premier administrateur

Inscris-toi sur `/inscription`, puis :

```bash
cd server
npm run make-admin -- ton-email@exemple.com
```

## Scripts

**Racine**

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Lance l'API et le client en parallèle |
| `npm run install:all` | Installe les dépendances de `server/` et `client/` |

**`server/`**

| Commande | Rôle |
| --- | --- |
| `npm run dev` | API en mode watch (tsx) |
| `npm run build` / `npm run start` | Build (tsup) puis démarrage de la version compilée |
| `npm run typecheck` | Vérification TypeScript |
| `npm run db:generate` | Génère une migration à partir du schéma Drizzle |
| `npm run db:migrate` | Applique les migrations |
| `npm run db:push` | Synchronise le schéma sans migration (développement) |
| `npm run db:studio` | Interface web Drizzle pour consulter la base |
| `npm run db:seed` | Insère les données initiales |
| `npm run make-admin -- <email>` | Passe un utilisateur existant en administrateur |

**`client/`**

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification des types puis build de production |
| `npm run lint` | ESLint |
| `npm run preview` | Prévisualisation du build |

## Docker (environnement identique sur toutes les machines)

Permet de lancer le projet sans installer Node.js ni PostgreSQL en local : les versions sont épinglées (Node 22, PostgreSQL 16). Il faut seulement Docker (Docker Desktop sous Windows/macOS, ou le moteur Docker + plugin Compose).

### Développement

```bash
cp .env.example .env   # optionnel : des valeurs par défaut fonctionnent déjà
docker compose up --build
```

- Application : http://localhost:5173
- API : http://localhost:3000/api/health
- PostgreSQL : localhost:5432 (`edbm` / `edbm_dev`)

Au démarrage, le conteneur `api` applique automatiquement `db:migrate` puis `db:seed` (idempotent, données de référence + comptes de démo). Le code source est monté en volume : le rechargement à chaud fonctionne (`tsx watch` côté API, Vite côté client).

Créer le premier administrateur (après inscription sur `/inscription`) :

```bash
docker compose run --rm api npm run make-admin -- ton-email@exemple.com
```

### Production

`docker-compose.prod.yml` lance quatre services : **Caddy** (HTTPS automatique Let's Encrypt, ports 80/443) → **nginx** (client `dist` + reverse-proxy `/api`, une seule origine pour le cookie Better Auth) → **API** → **PostgreSQL**. La base, les fichiers téléversés et les certificats sont dans des volumes Docker. La procédure complète sur un serveur est dans « Déploiement sur un VPS OVH » ci-dessous.

## Structure

```
edbm-platform/
├─ client/     # React + Vite (routes/, features/, components/, stores/, lib/)
└─ server/     # Express + Drizzle (modules/, db/, middlewares/, lib/, config/)
```

Le détail des dossiers et des conventions est dans [CLAUDE.md](CLAUDE.md).

## Rôles

| Rôle | Accès |
| --- | --- |
| Visiteur | Catalogue, recherche, carte, fiches publiques |
| Investisseur | Favoris, demandes d'intérêt, suivi, notifications, profil |
| Agent EDBM | Gestion des opportunités et des demandes, selon ses permissions |
| Administrateur | Utilisateurs, rôles et permissions, secteurs, régions, journal d'activité, paramètres |

Les droits sont vérifiés côté serveur sur chaque route ; les gardes de routes du client servent uniquement à l'affichage.

## Déploiement sur un VPS OVH

### 1. Serveur et nom de domaine

- Commander un **VPS OVHcloud** (2 Go de RAM minimum, 4 Go conseillés pour les builds) sous **Ubuntu 24.04**, avec une clé SSH.
- Chez le gestionnaire du domaine, créer un enregistrement **A** (et AAAA si IPv6) de `DOMAIN` (ex. `invest.edbm.mg`) vers l'IP du VPS.
- Dans **Resend**, vérifier ce domaine (enregistrements DNS fournis par Resend) et créer une clé API.

### 2. Préparer le serveur (une fois)

```bash
ssh ubuntu@IP_DU_VPS
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER && exit        # se reconnecter ensuite
sudo ufw allow OpenSSH && sudo ufw allow 80 && sudo ufw allow 443/tcp && sudo ufw allow 443/udp && sudo ufw enable
```

### 3. Installer l'application

```bash
sudo mkdir -p /opt/edbm && sudo chown $USER /opt/edbm
git clone https://github.com/pageotbella/platform-edbm-toliara.git /opt/edbm && cd /opt/edbm
cp .env.example .env && nano .env
#   POSTGRES_PASSWORD      → mot de passe fort (openssl rand -base64 24)
#   BETTER_AUTH_SECRET     → openssl rand -base64 32
#   DOMAIN                 → invest.edbm.mg (sans https://)
#   RESEND_API_KEY, MAIL_FROM="EDBM Toliara <noreply@votre-domaine>"
#   SEED_*_PASSWORD        → mots de passe des comptes nominatifs
chmod 600 .env

docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml run --rm api npm run db:migrate
docker compose -f docker-compose.prod.yml run --rm api npm run db:seed -- --no-demo
docker compose -f docker-compose.prod.yml up -d
```

`--no-demo` charge les référentiels et les comptes nominatifs, sans les comptes ni les opportunités de démonstration. Ouvrir ensuite `https://DOMAIN` : le premier accès peut prendre quelques secondes, le temps que Caddy obtienne le certificat (`docker compose -f docker-compose.prod.yml logs caddy` en cas de souci).

### 4. Mettre à jour

```bash
cd /opt/edbm && git pull
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml run --rm api npm run db:migrate
docker compose -f docker-compose.prod.yml up -d
```

### 5. Sauvegardes

`deploy/backup.sh` exporte la base (`pg_dump`) et les fichiers téléversés dans `/var/backups/edbm`, et supprime les sauvegardes de plus de 14 jours. À planifier avec `crontab -e` :

```
30 2 * * * cd /opt/edbm && ./deploy/backup.sh >> /var/log/edbm-backup.log 2>&1
```

Copier régulièrement ce dossier hors du VPS (ou activer l'option de sauvegarde automatique OVH). Restauration de la base : `docker compose -f docker-compose.prod.yml exec -T db pg_restore -U edbm -d edbm --clean < db_AAAA-MM-JJ_HHMM.dump`.
