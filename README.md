# Maison d'Édition Jupiter — Plateforme E-commerce Officielle

> **« Impact. Innovative. Intellectual. »**
> *Chaque livre ouvre un nouvel univers.*

Application e-commerce full-stack Next.js (App Router, TypeScript, Tailwind CSS, Framer Motion, Prisma ORM & MySQL) dédiée à la **Maison d'Édition Jupiter** (Madagascar).

---

## 1. Architecture Technique

- **Frontend** : Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons.
- **Backend** : Next.js Route Handlers (`/api/*`), Prisma ORM, transactions SQL atomiques, validation Zod, protection CSRF / Same-Origin, Rate Limiting, Hashage `bcryptjs`, Sessions JWT `HttpOnly`.
- **Base de données** : MySQL (schéma complet dans `prisma/schema.prisma`).
- **Paiements modulaires (`src/lib/payments/`)** :
  - `PapiProvider` : Passerelle unifiée [Papi.mg](https://docs.papi.mg/) (MVola, Orange Money, Airtel Money + Hosted Checkout carte Visa/BRED) avec vérification HMAC-SHA256 (`X-Papi-Signature`).
  - `MvolaProvider`, `OrangeMoneyProvider`, `AirtelMoneyProvider` : Adaptateurs directs activables via `.env`.
  - `StripeProvider` : Désactivé par défaut tant que l'entreprise ne dispose pas d'une entité légale dans un pays supporté par Stripe.

---

## 2. Configuration MySQL

1. Assurez-vous que **MySQL 8+ / MariaDB 10.6+** (ex. WAMP64 `wampmysqld64`) est démarré sur votre machine.
2. Créez la base de données MySQL :
   ```sql
   CREATE DATABASE edition_jupiter CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```
3. Copiez `.env.example` vers `.env` (un fichier `.env` local est déjà pré-généré avec des clés JWT/CSRF aléatoires) et configurez `DATABASE_URL` :
   ```env
   DATABASE_URL="mysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/edition_jupiter"
   ```
4. Poussez le schéma Prisma dans MySQL et exécutez le seed initial :
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```

---

## 3. Création du premier compte SUPER ADMIN

Le script de seed (`prisma/seed.ts`) crée automatiquement le premier compte `SUPER_ADMIN` à partir des variables d'environnement dans `.env` :

```env
SEED_SUPER_ADMIN_EMAIL="admin@edition-jupiter.mg"
SEED_SUPER_ADMIN_PASSWORD="VotreMotDePasseTresRobuste2026!"
SEED_SUPER_ADMIN_FIRST_NAME="Super"
SEED_SUPER_ADMIN_LAST_NAME="Admin"
```

Connectez-vous ensuite sur `/connexion` puis accédez au back-office sur `/admin`.
Modifiez immédiatement ce mot de passe en production ou créez vos comptes `ADMIN` et `GESTIONNAIRE` depuis `/admin/administrateurs`.

---

## 4. Configuration des passerelles de paiement

### Passerelle unifiée Papi (Recommandée pour Madagascar)
Documentation officielle : https://docs.papi.mg/

Renseignez dans `.env` :
```env
PAPI_ENABLED="true"
PAPI_SANDBOX_MODE="true" # passer à "false" en production avec vos clés prod
PAPI_API_BASE_URL="https://app.papi.mg/engine/api"
PAPI_API_KEY="VOTRE_CLE_API_PAPI"
PAPI_WEBHOOK_SECRET="VOTRE_SECRET_WEBHOOK_PAPI"
```
URL de webhook à configurer côté Papi (ou transmise automatiquement par `notificationUrl`) :
`https://votre-domaine.mg/api/payments/webhooks/papi`

**Règle de sécurité** : Aucune commande n'est validée par une simple redirection frontend. Seule la réception d'un webhook signé côté serveur déclenche la confirmation de paiement (`PAYMENT_CONFIRMED`), la décrémentation définitive du stock et l'envoi de l'email de confirmation.

### Stripe (Conditionnel)
Stripe n'autorisant pas les comptes marchands directs basés à Madagascar, ce module est **strictement désactivé** par défaut (`STRIPE_ENABLED="false"`). Ne l'activez que si vous disposez d'une entité légale enregistrée dans un pays supporté par Stripe.

---

## 5. Configuration des emails transactionnels (SMTP)

```env
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_SECURE="false"
SMTP_USER="maisondeditionjupiter@gmail.com"
SMTP_PASS="VOTRE_MOT_DE_PASSE_APPLICATION"
SMTP_FROM="Maison d'Édition Jupiter <maisondeditionjupiter@gmail.com>"
```

---

## 6. Commandes principales & Tests

```bash
npm run dev        # Serveur de développement (http://localhost:3000)
npm run typecheck  # Vérification TypeScript
npm run lint       # Vérification ESLint
npm run test       # Tests automatisés Vitest
npm run build      # Build de production Next.js
npm run start      # Démarrage production
```
