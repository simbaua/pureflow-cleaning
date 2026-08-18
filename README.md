# PureFlow Cleaning

Netlify-ready Vite + React demo for a cleaning company reveal landing page.

## Local Run

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```

Netlify settings:

- Build command: `npm run build`
- Publish directory: `dist`

## Deploy Through GitHub + Netlify

1. Create a new GitHub repository.
2. Upload all files from this project folder to the repository.
3. In Netlify, choose **Add new site** -> **Import an existing project**.
4. Connect GitHub and select the repository.
5. Confirm build settings:
   - Build command: `npm run build`
   - Publish directory: `dist`
6. Deploy.
