# Ecommerce Website

Full-stack ecommerce project with a React/Vite frontend and an Express/MongoDB backend.

## Structure

- `frontend/` contains the customer-facing React app.
- `backend/` contains API routes, controllers, models, middleware, and database config.

## Run

Install dependencies in each app:

```bash
cd frontend
npm install
npm run dev
```

```bash
cd backend
npm install
npm run dev
```

## Deploy to Vercel

This repository deploys as one Vercel project: `vercel.json` builds the Vite app
from `frontend/`, and `api/[...path].js` routes `/api/*` requests to Express.

1. Push the deployment files to your GitHub repository. Do not commit `.env`
   files or put secret values in this README.
2. In Vercel, select **Add New → Project** and import the repository.
3. Set **Root Directory** to `./` (the repository root containing this
   `README.md`, `vercel.json`, `frontend/`, and `backend/`).
4. Before deploying, open **Settings → Environment Variables** and add the
   variables below. Enter their values directly in Vercel from your private
   configuration; do not paste secrets into chat or source files. Select the
   environments that need them (at least Production; add Preview/Development
   if you use those deployments).

   | Variable | Required | Purpose |
   | --- | --- | --- |
   | `MONGO_URI` | Yes | MongoDB connection string |
   | `MONGO_DB_NAME` | No | Database name, if it is not already in the connection string |
   | `ADMIN_EMAIL` | No | Email for the admin account seeded at startup |
   | `ADMIN_PASSWORD` | No | Password for the seeded admin account; set with `ADMIN_EMAIL` |
   | `ADMIN_NAME` | No | Optional display name for the seeded admin |
   | `GOOGLE_CLIENT_ID` | For Google sign-in | Client ID used by the backend to verify Google credentials |
   | `VITE_GOOGLE_CLIENT_ID` | For Google sign-in | Same client ID, made available to the frontend |

5. Ensure your MongoDB network settings allow connections from the Vercel
   deployment. Prefer a supported static egress IP configuration over
   unrestricted network access.
6. Select **Deploy**. If you add or change environment variables later, trigger
   a new deployment for the changes to take effect.
7. Open the deployed site and check `/api/products` to confirm the API can
   reach MongoDB.

The frontend uses the deployed site's `/api` path by default, so `VITE_API_URL`
is not required. If you set it, use the full API base URL ending in `/api`.
For Google sign-in, add the deployed site's origin (for example,
`https://your-project.vercel.app`) to the OAuth client's authorized JavaScript
origins. Do not put backend secrets in `VITE_` variables.
