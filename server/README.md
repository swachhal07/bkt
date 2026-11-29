# BKT Tyres Nepal — content API

Express + MongoDB + Cloudinary backend for the website. It stores the products,
the leadership team, blog posts, dealers and dealer applications, and powers the
admin panel at **`/admin`** on the website.

## What the admin can do

| Section | Add | Edit | Delete | Notes |
| --- | --- | --- | --- | --- |
| Products | ✓ | ✓ | ✓ | Name, sectors, description, machines, features, size table, images, 3D model, video, “New” badge, show/hide |
| Leadership | ✓ | ✓ | ✓ | Board of Directors and Management Team — name, role, bio, photo, order |
| Blog | ✓ | ✓ | ✓ | Title, category, date, excerpt, cover image, body (paragraphs, subheadings, quotes), draft/published |
| Dealers | ✓ | ✓ | ✓ | Business, contact, phone, email, province, city, address, active |
| Applications | from the website form | status + notes | ✓ | “Approve & add dealer” copies the applicant into Dealers |

## Run it locally

Needs Node 20+ and MongoDB (local install or Atlas).

```bash
cd server
npm install
cp .env.example .env        # then fill it in — see below
npm run create-admin        # creates the admin login from ADMIN_EMAIL / ADMIN_PASSWORD
npm run seed                # loads the site's current products, team and posts
npm run dev                 # API on http://localhost:4000
```

In the site folder, create `.env.local` with:

```
VITE_API_URL=http://localhost:4000
```

then run the site as usual (`npm run dev`) and open http://localhost:5173/admin.

`npm test` runs the API tests against a throwaway `bkt_tyres_test` database.

## Environment variables (`server/.env`)

| Variable | What it is |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string (Atlas in production) |
| `JWT_SECRET` | Long random string that signs admin logins. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CORS_ORIGIN` | The website's address(es), comma-separated, e.g. `https://bkt.example.com,https://www.bkt.example.com` |
| `CLOUDINARY_CLOUD_NAME` / `_API_KEY` / `_API_SECRET` | From the Cloudinary dashboard. Image uploads are off until these are set |
| `CLOUDINARY_FOLDER` | Folder for uploads (default `bkt`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Only used by `npm run create-admin` (also resets a forgotten password) |

## Images and Cloudinary

- Uploads from the admin go to Cloudinary under `bkt/products`, `bkt/team` and `bkt/posts`.
- Replacing or removing an image, or deleting its record, deletes the old file from Cloudinary.
- Records seeded **without** Cloudinary keys have no image of their own; the website keeps
  showing the pictures bundled with it. Once the keys are set, run
  `npm run seed -- --reset` to upload every bundled image to Cloudinary
  (this replaces products, team and posts with the bundled copies — do it before you start editing in admin).

## Deploying

1. **Database** — create a free MongoDB Atlas cluster, add a database user, allow your API host's IPs, and copy the connection string into `MONGODB_URI`.
2. **API** — deploy the `server/` folder to a Node host (Render, Railway, a VPS…). Start command `npm start`; set the environment variables above with `NODE_ENV=production`. Then run `npm run create-admin` and `npm run seed` once against the production database.
3. **Website (Vercel)** — add the environment variable `VITE_API_URL=https://<your-api-host>` in the Vercel project and redeploy.
4. Set `CORS_ORIGIN` on the API to the live website address.

If the API is down, the public website keeps working on its bundled content; only
the admin panel and the dealer form (which falls back to opening the visitor's email app) need it.

## Security notes

- There is no public sign-up. Admin logins are created with `npm run create-admin`.
- Sign-in is rate-limited (10 failed tries per 15 minutes per address); the dealer form allows 10 submissions per hour per address and has a hidden spam trap.
- Admin sessions last 12 hours and end when the browser tab is closed.
- The public dealer list (`GET /api/dealers`) never exposes dealers' emails.
