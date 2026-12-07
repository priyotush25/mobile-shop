# Mobile Shop

React + Tailwind + React Router + Firebase Auth (client), Express + MongoDB + JWT (server).

## Requirements
Node 18+ , MongoDB (local or Atlas), a Firebase project.

## 1. Firebase
1. Create a project at https://console.firebase.google.com
2. Authentication > Sign-in method > enable **Email/Password**
3. Project settings > Your apps > add a **Web app**, copy the config values
4. Project settings > Service accounts > **Generate new private key** (keep this file private)

## 2. Server
```bash
cd server
npm install
cp .env.example .env                 # Windows: copy .env.example .env
npm run encode-key -- /path/to/serviceAccountKey.json
```
Paste the printed line into `server/.env`, then set `JWT_SECRET`, `MONGODB_URI`, `ADMIN_EMAILS`.
```bash
npm run seed     # optional demo data
npm run dev
```

## 3. Client
```bash
cd client
npm install
cp .env.example .env                 # add the Firebase web config
npm run dev
```
Open http://localhost:5173

## First admin
1. Put your email in `ADMIN_EMAILS` and restart the server
2. Sign up with that email
3. Click the verification link in your inbox (check spam)
4. Log out and log in again. **Dashboard** appears
5. Dashboard > Users: create your 6 digit PIN, then assign moderators

## Roles
| Action | User | Moderator | Admin |
|---|---|---|---|
| Browse, order | yes | yes | yes |
| Add / edit mobiles, banners, offers | | yes | yes |
| Update order status | | yes | yes |
| Delete mobiles, banners, offers | | | yes |
| Manage user roles (needs PIN) | | | yes |

## How auth works
Firebase handles login, signup and password reset. The server verifies the Firebase ID token with
the Admin SDK and returns its own JWT. Firebase stores login passwords, so bcrypt is used only for
the admin security PIN.

## Notes
- Images are added by URL (no file upload)
- Payment is cash on delivery only
- Currency symbol: `client/src/lib/format.js`
