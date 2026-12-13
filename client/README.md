# MediSync AI - Client

React 19 + Vite frontend for the MediSync AI healthcare workspace.

## Scripts

```bash
npm run dev       # Start Vite on http://localhost:5173
npm run build     # Production build to dist/
npm run preview   # Preview the production build
npm run lint      # ESLint
npm test          # Vitest
```

## API configuration

Create a `.env` file in this directory with:

```bash
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

Both values are optional in local development if the defaults match the backend. In production, point them at the deployed API and socket server.

## Structure

- `src/pages/landing` - public marketing, documentation, support, privacy, and terms pages
- `src/pages/auth` - sign-in, registration, verification, and password reset
- `src/pages/patient` - patient workspace
- `src/pages/doctor` - doctor workspace
- `src/pages/admin` - administrator workspace
- `src/components/layouts` - navbar, sidebar, footer, and layout shells
- `src/components/ui` - design-system primitives
- `src/routes` - route constants, guards, and the router
- `src/services` - API modules built on the shared Axios client
- `src/store` - Zustand stores for auth, app state, and sockets

## Design system

Tailwind CSS 4 with CSS custom properties defined in `src/index.css`. The palette is deep teal on warm clinical slate, with solid surfaces, explicit borders, and no decorative gradients. Inter is the interface typeface.

All public pages share metadata and outbound links through `src/config/site.js`.

## Security notes

Authentication state is handled by `authStore` and the Axios interceptors. Access tokens are kept in memory; refresh happens through an httpOnly cookie. Role checks in the client are a UX layer only - the API enforces access control.

This client is part of a project that is not HIPAA-certified or SOC 2 audited. Do not use the deployment for protected health information.
