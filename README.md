# Banking Management Repository

This repository now contains:

1. **Legacy C CLI banking app** (modularized C implementation)
2. **New Node.js + Express + MongoDB backend** in `backend/`

---

## 1) Legacy C CLI App

### Compile
```bash
gcc -Wall -Wextra -Werror main.c account.c storage.c -o bank
```

### Run
```bash
./bank
```

### Features
- Create account
- Deposit money
- Withdraw money
- Check balance

---

## 2) Node.js + Express + MongoDB Backend

### Folder Structure
```text
backend/
  src/
    config/
    controllers/
    middlewares/
    models/
    routes/
    services/
    utils/
  app.js
  server.js
  package.json
```

### Setup
```bash
cd backend
cp .env.example .env
npm install
npm start
```

### Environment Variables
- `PORT` (default: 5000)
- `MONGODB_URI` (Mongo connection string)
- `JWT_SECRET` (JWT signing secret)
- `JWT_EXPIRES_IN` (e.g., `1d`)
- `CORS_ORIGIN` (comma-separated allowed frontend origins)

### API Endpoints

#### Auth
- `POST /api/auth/register`
- `POST /api/auth/login`

#### Account (JWT required)
- `GET /api/account/me`
- `POST /api/account/deposit`
- `POST /api/account/withdraw`
- `POST /api/account/transfer`

### Example Requests

#### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

#### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "alice@example.com",
  "password": "secret123"
}
```

#### Deposit
```http
POST /api/account/deposit
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "amount": 500
}
```

#### Withdraw
```http
POST /api/account/withdraw
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json

{
  "amount": 200
}
```

### Mapping from Old C Logic
- C `create_account()` → `POST /api/auth/register`
- C `deposit_money()` → `POST /api/account/deposit`
- C `withdraw_money()` → `POST /api/account/withdraw`
- File storage (`account.dat`) → MongoDB (`users`, `transactions`)

### Notes
- Passwords are hashed with bcrypt.
- JWT protects account routes.
- Input validation and centralized error handling middleware are included.
- Optional transaction history is implemented via `Transaction` model.

---

## 3) React Frontend (`frontend/`)

### Pages
- Login
- Register
- Dashboard

### Setup
```bash
cd frontend
npm install
npm start
```

### Environment (optional)
Create `.env` in `frontend/`:
```bash
VITE_API_BASE_URL=http://localhost:5000
```

### Backend API integration
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/account/me`
- `POST /api/account/deposit`
- `POST /api/account/withdraw`
- `POST /api/account/transfer`

### Auth handling
- Axios client with request interceptor for Bearer token.
- JWT stored in `localStorage`.
- Protected dashboard route via `PrivateRoute`.

---

## 4) Backend Deployment on Render

### Backend is deployment-ready
- Start script is configured in `backend/package.json`:
  - `npm start` → `node server.js`
- App reads environment variables from runtime (`process.env`) for:
  - `PORT`
  - `MONGODB_URI`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN`

### Option A: Blueprint deployment (recommended)
1. Push this repository to GitHub.
2. In Render, choose **New +** → **Blueprint**.
3. Select this repo; Render reads `backend/render.yaml`.
4. Set secret env vars in Render dashboard:
   - `MONGODB_URI`
   - `JWT_SECRET`
5. Deploy.

### Option B: Manual Web Service setup
1. Create a new **Web Service** in Render.
2. Configure:
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add environment variables:
   - `NODE_ENV=production`
   - `PORT=10000` (Render typically provides this automatically)
   - `MONGODB_URI=<your Mongo URI>`
   - `JWT_SECRET=<strong secret>`
   - `JWT_EXPIRES_IN=1d`
4. Deploy and check `/health` endpoint.

---

## 5) Frontend Deployment on Netlify

### Frontend is deployment-ready
- Build scripts are available in `frontend/package.json`:
  - `npm run build`
  - `npm run preview`
- Netlify config is included in `frontend/netlify.toml`.
- SPA fallback is configured via `frontend/public/_redirects`.

### Environment variable for production API
Set this variable in Netlify Site settings:
- `VITE_API_BASE_URL=https://<your-backend-domain>`

The frontend axios client uses `VITE_API_BASE_URL` in production and falls back to `http://localhost:5000` for local development.

### Deploy steps
1. Push repository to GitHub.
2. In Netlify, **Add new site** -> **Import an existing project**.
3. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/dist` (or `dist` if base directory is set)
4. Add environment variable:
   - `VITE_API_BASE_URL=https://<your-backend-domain>`
5. Deploy.

### Verify
- Open deployed app URL.
- Register/Login should call your backend.
- Dashboard operations (deposit, withdraw, transfer) should work with your production API.


### Integration Notes
- Ensure backend `CORS_ORIGIN` includes your frontend URL (local Vite default: `http://localhost:5173`).
- Ensure frontend `VITE_API_BASE_URL` points to your backend base URL.
- If you get 401 on dashboard load, login again to refresh JWT in localStorage.
