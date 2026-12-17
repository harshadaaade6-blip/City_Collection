## Merged project package

This package combines the latest uploaded City Collection source with the original
visual styling from the earlier reference ZIP. Newer wishlist files, routes,
middleware, data, and components from the latest upload are retained.

### Setup
1. Copy `backend/.env.example` to `backend/.env`.
2. Fill in your own `JWT_SECRET` and `SELLER_SETUP_KEY` values.
3. In the project root, run `npm install` and `npm run dev`.
4. In `backend`, run `npm install` and `npm start` (or the backend script
   defined in `backend/package.json`).

The `.env` file from the uploaded ZIP is intentionally not included so local
secrets are not copied into a distributable archive.
