# Resume Analysis · PDF resume review

A MERN application for reviewing a text-based PDF resume. Candidates can see which skills the parser detected, review suggestions, and revisit saved results. Reviewers and administrators can inspect submissions across accounts.

**React · Vite · Express · Node.js · MongoDB · JWT · Multer**

## How a review works

1. A signed-in user uploads a PDF of up to 10 MiB through the [React dashboard](client/).
2. The [Express API](server/src/index.js) extracts the text and checks it against a predefined skills list.
3. The API calculates a score from skill matches and text length, then stores the extracted text and result in MongoDB.

The rule-based score can miss synonyms or match partial words. It does not predict hiring outcomes. Use a synthetic resume when trying the app because the database retains extracted text.

## Access and API behavior

| Endpoint | Behavior |
| --- | --- |
| `GET /api/health` | Reports that the API is running. It does not check database connectivity. |
| `POST /api/analyze` | Requires authentication and a multipart PDF field named `resume`. |
| `GET /api/analyses` | Returns the latest 50 accessible records. Candidates see their own history. Reviewers and admins can see all users’ records. |
| `DELETE /api/analyses/:id` | An owner can delete their record. An administrator can delete any record. |

## Local setup

Install Node.js and npm, and start MongoDB locally or use Atlas. Run the following in PowerShell from the repository root.

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Set `MONGODB_URI`, a private `JWT_SECRET`, and `CLIENT_ORIGIN=http://localhost:5173` in the server environment file. Start the API with `npm run dev`. The default port is 5000.

In a second terminal at the repository root, start the dashboard.

```powershell
cd client
npm install
npm run dev
```

Register a candidate account and upload a sample text PDF. Verify the result is still in the history after signing in again. To create an administrator, configure the server’s `ADMIN_*` variables and run `npm run seed:admin` in `server/`.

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
