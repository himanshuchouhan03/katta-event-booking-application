# Kata frontend

React app built with Vite, Tailwind CSS, React Router, and Axios.

## Run locally

```sh
npm install
npm run dev
```

Use `npm run build` to create a production build. Set `VITE_API_URL` in a local
`.env` file to override the Axios client's default `/api` base URL.

Authentication is currently a browser-local mock. Sign in with any email and
password (at least six characters); `admin@kata.dev` uses the admin role.
Replace this behavior with the API integration when the backend is available.
