# Allelouia Bag Brand Website

A simple, responsive storefront homepage for a modern bag brand.

## Run locally

The admin editor, product API, and image uploads require the Express server. Start it from the project directory:

```powershell
node server.js
```

Visit `http://localhost:5500`. A static server such as Python's `http.server`, or opening `index.html` directly, cannot provide the admin/API features.

## Deploy with GitHub Pages and Render

GitHub Pages hosts only the static frontend; it cannot run the Express API or persist admin changes. Deploy this repository as a Render web service using `render.yaml`, with a persistent disk enabled for `/var/data`. The disk stores products, uploaded images, and the session secret across restarts.

1. Deploy the Render service and set `ALLOWED_ORIGINS` to the GitHub Pages **origin** (for example, `https://your-account.github.io`; do not include the repository path). Set a strong `ADMIN_PASSWORD`.
2. In the Render service shell, run `npm run setup:admin` once to create the administrator account on the persistent disk. `ADMIN_EMAIL` defaults to `admin@allelouia.com`.
3. Copy the Render service URL (for example, `https://allelouia-api.onrender.com`) into `api-config.js` as `window.ALLELOUIA_API_BASE_URL`, without a trailing slash.
4. Commit and push that config change, then publish the static files to GitHub Pages. Confirm `https://<render-service>/api/products` returns the product list.

The API uses credentialed cross-origin requests for admin sessions. Set `ALLOWED_ORIGINS` to the exact Pages origin. Some browsers restrict cross-site cookies; using a custom domain for the Pages site and an API subdomain under that same domain is the most reliable option for admin sign-in.

## Features

- Responsive hero and product grid
- Brand story and editorial sections
- Interactive shopping bag count
- Search overlay
- Placeholder photography from Unsplash
- Admin-managed products, backed by the Express API
