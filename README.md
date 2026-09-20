# Resume Review

MERN mini project for the School of Computer Applications synopsis. The project is intentionally split into independent frontend and backend applications.

## Structure

- `client/` React + Vite dashboard
- `server/` Express API with MongoDB connection and PDF analysis

## Run separately

Frontend:

```powershell
cd client
npm install
npm run dev
```

Backend:

```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```

The API runs on `http://localhost:5000`. Use `GET /api/health` to check it and `POST /api/analyze` with a `resume` PDF field to analyze a resume. MongoDB is used for the persistence-ready architecture; the analysis route remains available when MongoDB is not running.

The application includes account registration/login, JWT sessions, candidate ownership rules, reviewer/admin roles, rate limiting, PDF text extraction, and persisted analysis history. Set a strong `JWT_SECRET` in `server/.env` before presenting or deploying it.

To provision an administrator after MongoDB is running, set the `ADMIN_*` values in `.env` and run `npm run seed:admin` from `server/`. New public registrations are candidates by default; reviewer and admin access is intentionally controlled by the server.

## Deploy to Render and Vercel

### 1. MongoDB Atlas

Create a MongoDB Atlas database, allow the Render service to connect, and copy its connection string. The database name can be `resume_review`.

### 2. Render API

Create a Render Blueprint from the repository using the root `render.yaml`, or create a Web Service manually with:

- Root directory: `server`
- Build command: `npm ci`
- Start command: `npm start`
- Health check: `/api/health`

Set these Render environment variables:

```text
MONGODB_URI=<your MongoDB Atlas connection string>
JWT_SECRET=<long random production secret>
CLIENT_ORIGIN=https://<your-vercel-domain>
NODE_ENV=production
```

After deployment, verify `https://<your-render-service>.onrender.com/api/health` returns a JSON `status` of `ok`.

### 3. Vercel client

Import the repository into Vercel and set the project root directory to `client`. Vercel will use `client/vercel.json` for SPA routing and `npm run build` for the production build.

Set this Vercel environment variable:

```text
VITE_API_URL=https://<your-render-service>.onrender.com/api
```

Redeploy after setting the variable. Finally, replace `CLIENT_ORIGIN` on Render with the exact Vercel URL, including `https://`, and redeploy the API so browser requests are accepted.
