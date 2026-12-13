# DevStudio

A React app to build a resume, showcase projects, create custom forms and view GitHub profiles.

## Run
```
npm install
npm run dev      # open the address shown in the terminal
npm test         # Jest + React Testing Library
npm run build    # production build in dist/
```

## Environment variable
`VITE_GITHUB_API_URL` (optional). Copy `.env.example` to `.env` to change it.

## Deploy (Vercel)
Push to GitHub, import the repository on Vercel and deploy. Build command `npm run build`, output `dist`.
`vercel.json` makes page refreshes work with React Router.

## Folders
```
src/
  pages/       one file per screen
  components/  reusable UI
  routes/      ProtectedRoute
  store/       Redux Toolkit slices
  context/     toast messages (Context API)
  hooks/       custom hooks
  services/    REST API calls
  utils/       validation, storage, templates
  test/        tests
```
