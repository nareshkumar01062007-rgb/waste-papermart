# ♻️ R.H WASTE PAPER MART

![Version](https://img.shields.io/badge/version-2.0.0-15803d)
![React](https://img.shields.io/badge/React-18-61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![Vite](https://img.shields.io/badge/Vite-6-646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4)
![Netlify](https://img.shields.io/badge/Netlify-Serverless-00C7B7)

A modern, responsive and database-driven website for **R.H WASTE PAPER MART**, a scrap trading and recycling business established in 2007 in Chennai, Tamil Nadu, India.

The platform simplifies recyclable material enquiries, scrap pickup requests, buying price management and business operations through an integrated owner administration dashboard.

## Features

### Customer Website

- Modern and responsive user interface
- Dynamic material listings
- Real-time buying price information from the database
- Material-specific sale enquiries
- Online scrap pickup request form
- Customer photo attachments
- Dynamic minimum pickup quantity validation
- Business services and information
- Image gallery
- Phone and WhatsApp communication
- Business location and directions

### Owner Administration Dashboard

- Secure owner authentication
- Business dashboard overview
- Customer enquiry management
- Material management
- Buying price management
- Gallery image upload and management
- Private customer photo access and deletion
- Dynamic business information management
- Minimum pickup quantity configuration
- Responsive administration interface

Business information, material prices and supported content can be updated through the administration dashboard without modifying the source code or redeploying the website.

## Technology Stack

| Technology | Purpose |
|---|---|
| React 18 | Frontend framework |
| TypeScript 5 | Type-safe application development |
| Vite 6 | Development server and production build |
| Tailwind CSS 3 | Responsive styling |
| React Router | Client-side navigation |
| Lucide React | Interface icons |
| Netlify Functions | Serverless backend APIs |
| TiDB Cloud Starter | MySQL-compatible database |
| MySQL2 | Database connectivity |
| Supabase Storage | Image storage |
| Zod | Server-side input validation |
| bcryptjs | Password hashing |
| JOSE | Signed authentication sessions |
| Netlify | Website hosting |
| GitHub | Source code version control |

## System Architecture

```text
          Customers / Business Owner
                      |
             React + TypeScript
                      |
              Netlify Functions
                 /         \
                /           \
         TiDB Cloud     Supabase Storage
          Database         /        \
                       Public      Private
                       Gallery     Photos
```

### Database

TiDB Cloud is the primary database responsible for storing:

- Business settings
- Materials
- Buying prices
- Customer enquiries
- Enquiry material selections
- Gallery image records
- Notification delivery logs
- Database migration history

### Image Storage

Supabase Storage is used exclusively for images. Application and business records are stored in TiDB.

## Website Pages

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About the business |
| `/materials` | Accepted materials |
| `/prices` | Current buying prices |
| `/services` | Business services |
| `/gallery` | Image gallery |
| `/contact` | Contact information |
| `/pickup` | Scrap pickup request |
| `/admin` | Owner administration dashboard |

## Project Structure

```text
waste-papermart/
├── migrations/
│   ├── 001_initial_schema.sql
│   └── 002_confirmed_business_seed.sql
├── netlify/
│   └── functions/
│       ├── api.ts
│       ├── db.ts
│       ├── mysql-options.ts
│       ├── security.ts
│       └── storage.ts
├── scripts/
│   ├── migrate.ts
│   ├── netlify-dev.mjs
│   ├── setup-admin.ts
│   └── write-netlify-redirects.mjs
├── src/
│   ├── components/
│   │   ├── Layout.tsx
│   │   ├── MaterialCards.tsx
│   │   └── SectionTitle.tsx
│   ├── pages/
│   │   ├── About.tsx
│   │   ├── Admin.tsx
│   │   ├── Contact.tsx
│   │   ├── Gallery.tsx
│   │   ├── Home.tsx
│   │   ├── Materials.tsx
│   │   ├── Pickup.tsx
│   │   ├── Prices.tsx
│   │   └── Services.tsx
│   ├── api.ts
│   ├── App.tsx
│   ├── BusinessContext.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── .gitignore
├── index.html
├── netlify.toml
├── package.json
├── package-lock.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── vite.config.mjs
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20 or newer
- npm
- Git
- TiDB Cloud account
- Supabase account

### Installation

Clone the repository:

```bash
git clone https://github.com/nareshkumar01062007-rgb/waste-papermart.git
cd waste-papermart
```

Install dependencies:

```bash
npm install
```

Create a local `.env` file using `.env.example` as a reference.

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux or macOS:

```bash
cp .env.example .env
```

Only create a new environment file if one does not already exist. Never overwrite an existing configuration containing valid credentials.

## Environment Variables

Configure the following variables in the local `.env` file or the Netlify environment configuration.

| Variable | Description |
|---|---|
| `DATABASE_URL` | TLS-enabled TiDB MySQL connection URL |
| `SESSION_SECRET` | Random session signing secret of at least 32 bytes |
| `ADMIN_EMAIL` | Authorized owner login email |
| `ADMIN_INITIAL_PASSWORD` | Temporary owner provisioning password |
| `APP_BASE_URL` | Application base URL |
| `ALLOWED_ORIGIN` | Authorized browser origin |
| `SUPABASE_URL` | Supabase project API base URL |
| `SUPABASE_SECRET_KEY` | Server-only Supabase secret key |
| `SUPABASE_BUCKET` | Public gallery bucket |
| `SUPABASE_PRIVATE_BUCKET` | Private customer photo bucket |
| `BUSINESS_WHATSAPP` | Business WhatsApp number used by pickup requests |
| `UPLOAD_MAX_BYTES` | Maximum image upload size |
| `RATE_LIMIT_MAX_REQUESTS` | Enquiry rate limit configuration |

### Local Configuration Example

```env
DATABASE_URL=
SESSION_SECRET=
ADMIN_EMAIL=
ADMIN_INITIAL_PASSWORD=

APP_BASE_URL=http://localhost:8888
ALLOWED_ORIGIN=http://localhost:8888

SUPABASE_URL=
SUPABASE_SECRET_KEY=
SUPABASE_BUCKET=rh-waste-paper-mart
SUPABASE_PRIVATE_BUCKET=rh-waste-paper-mart-private

BUSINESS_WHATSAPP=

UPLOAD_MAX_BYTES=5242880
RATE_LIMIT_MAX_REQUESTS=8
```

Replace empty values with the appropriate private configuration.

Never commit actual database credentials, authentication secrets, passwords or storage API keys to GitHub.

### Optional Email Integration

The current business workflow does not require email notifications. Customer pickup requests are stored in TiDB and managed through the administration dashboard.

The source code retains optional Resend integration for future use. The following variables can remain unconfigured:

```env
RESEND_API_KEY=
EMAIL_FROM=
EMAIL_TO=
```

An unavailable or unconfigured email provider does not roll back a successfully saved customer enquiry. Notification failures may still be recorded in the delivery logs.

## Database Setup

The application uses a TiDB Cloud Starter MySQL-compatible database.

For a new installation:

1. Create a TiDB Cloud Starter instance.
2. Create the application database.
3. Configure a dedicated database user with appropriate privileges.
4. Obtain the TLS-enabled MySQL connection URL.
5. Configure `DATABASE_URL` in the environment file.

### Database Migrations

Apply the database schema and initial business data:

```bash
npm run db:migrate
```

The migration runner tracks applied migration files in the `schema_migrations` table and skips previously completed migrations.

Back up existing business records before applying future schema changes.

### Owner Account Provisioning

Configure the authorized owner email and a unique initial password containing at least 14 characters.

Run:

```bash
npm run admin:setup
```

After successful provisioning, remove `ADMIN_INITIAL_PASSWORD` from the environment configuration.

Existing installations do not require the owner account to be provisioned again unless an authorized account maintenance operation is necessary.

## Supabase Storage Setup

Create or configure the following storage buckets:

| Bucket | Access | Purpose |
|---|---|---|
| `rh-waste-paper-mart` | Public | Website gallery images |
| `rh-waste-paper-mart-private` | Private | Customer pickup request photos |

### Supported Image Formats

- JPEG
- PNG
- WebP

Default maximum upload size: **5 MB per image**.

Gallery images are publicly readable, while customer pickup photos remain private.

Authenticated owner requests receive short-lived signed URLs for accessing private customer photos.

Image uploads are validated on the server using file signatures and size restrictions.

The Supabase secret key must remain server-side. Do not expose it through frontend code or variables using the `VITE_` prefix.

## Running the Application Locally

Start the complete development environment:

```bash
npm run netlify:dev
```

Open the application at:

**http://localhost:8888**

This starts the Vite frontend and Netlify Functions environment.

| Port | Purpose |
|---|---|
| `3000` | Vite frontend development server |
| `8888` | Complete Netlify development environment |

Always use port `8888` when testing database operations, administration features, customer enquiries and image uploads.

To run only the frontend development server:

```bash
npm run dev
```

The frontend-only server does not provide the complete backend functionality.

## Available Commands

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start Vite development server |
| `npm run netlify:dev` | Start frontend and backend development environment |
| `npm run db:migrate` | Apply database migrations |
| `npm run admin:setup` | Provision the authorized owner |
| `npm run lint` | Run TypeScript type checking |
| `npm run build` | Generate production build |
| `npm run preview` | Preview the production frontend build |

## Production Build

Run TypeScript checks:

```bash
npm run lint
```

Generate the production build:

```bash
npm run build
```

The production frontend output is generated in the `dist/` directory.

The build process also generates the Netlify SPA fallback configuration in `dist/_redirects`, keeping development module requests separate from production routing.

To preview the static production build:

```bash
npm run preview
```

Use the full Netlify environment when validating serverless API functionality.

## Dynamic Business Management

The application uses database-driven settings to manage supported business content.

The owner can update:

- Business name and information
- Established year
- Contact details
- WhatsApp information
- Business operating hours
- Service area
- Minimum pickup quantity
- Material listings
- Buying prices
- Gallery images

Minimum pickup quantity is validated against the current database configuration rather than a fixed quantity embedded in the frontend.

Supported business updates do not require source-code modifications.

## Responsive Design

The website and administration dashboard are designed for:

- Mobile phones
- Tablets
- Laptops
- Desktop computers

The interface uses responsive layouts, consistent typography, reusable components and accessible interaction controls.

## Security

The application implements the following security measures:

- Server-side owner authentication
- Password hashing using bcrypt
- Signed authentication sessions
- Protected administration APIs
- Server-side input validation using Zod
- TLS-enabled database connectivity
- Private customer photo storage
- Short-lived signed image URLs
- Image file signature validation
- File size restrictions
- Same-origin request validation
- Best-effort IP-based enquiry rate limiting
- Server-only credential handling

### Credential Protection

Never commit:

- `.env` files containing credentials
- Database connection passwords
- Owner passwords
- Session signing secrets
- Supabase secret keys
- Private API keys
- Customer information or database exports

Only sanitized environment templates containing placeholders should be included in the public repository.

## Production Deployment

The application is designed for deployment through Netlify.

| Setting | Configuration |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Functions directory | `netlify/functions` |
| Database | TiDB Cloud |
| Image storage | Supabase Storage |

### Deployment Checklist

- Verify the existing GitHub repository and deployment branch.
- Review the Netlify project configuration.
- Confirm database connectivity and schema configuration.
- Verify public and private storage buckets.
- Configure required Netlify environment variables.
- Set the application base URL and allowed origin to the appropriate deployment URL.
- Run TypeScript checks and production build.
- Validate a preview deployment.
- Test customer enquiries and administration functionality.
- Verify image uploads and private photo access.
- Confirm backup and rollback procedures.
- Obtain owner approval before publishing to production.

Production deployment must not modify the existing domain, DNS settings or live website without authorization.

## Operational Notes

- TiDB is the primary application database.
- Supabase is used only for image storage.
- Customer enquiries are managed through the administration dashboard.
- Email notifications are optional and are not required for the current workflow.
- Public upload rate limiting is best-effort across serverless instances.
- Illustrative gallery images may depend on external image availability.
- Database, storage and hosting usage remain subject to provider quotas.
- Review free-tier usage limits before enabling paid plans or automatic upgrades.

## Repository

**GitHub:** https://github.com/nareshkumar01062007-rgb/waste-papermart

## About the Business

**R.H WASTE PAPER MART**

Scrap Trading & Recycling Services

Established in 2007

Chennai, Tamil Nadu, India

Committed to responsible scrap collection, recyclable material trading and sustainable waste management.

---

© R.H WASTE PAPER MART. All rights reserved.