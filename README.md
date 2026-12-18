# SameDay BBPS Frontend

React 18 and Vite user portal for the SameDay BBPS credit-card bill payment workflow.

## Setup

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

`VITE_API_BASE_URL` sets the API URL used by the browser. `VITE_API_PROXY_TARGET` sets
the backend destination for the local Vite `/api` proxy. Both values are public client
configuration; never put BBPS credentials or other secrets in frontend environment files.

The defaults use the Vite proxy at `/api` and send it to `http://localhost:5000`.

When the backend runs in development, its local sign-in gate needs a private
6 digit `LOCAL_DEV_OTP` in `backend/.env`. This is a shared development code,
not an SMS OTP; the entered mobile number is not verified. Production rejects this setting.

## Build

```powershell
npm run build
npm run preview
```

No payment PAN or full card data is stored in browser storage.
