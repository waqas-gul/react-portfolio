# Waqas Gul · Portfolio

The source of [wgdeveloper.netlify.app](https://wgdeveloper.netlify.app/), the portfolio of Waqas Gul,
a full-stack software engineer working across web, mobile, desktop and cloud.

| Path | Contents |
| --- | --- |
| `site/` | The website: React Router (pre-rendered, no server), React 19, TypeScript, Tailwind CSS, GSAP and Three.js |
| `planning/` | The design and engineering plans the site was built from |
| `netlify.toml` | Build and hosting settings for Netlify |

## Run it locally

Node 22.22 or later (`site/.nvmrc`).

```sh
cd site
npm ci
npm run dev       # development server
npm run build     # production build in site/build/client
npm run preview   # serves that build at http://127.0.0.1:4173
```

## Deployment

Netlify builds `main` from `site/` with `npm run build` and publishes `site/build/client`. Only the
production build can be indexed by search engines. Deploy previews and branch deploys stay noindex.

## Branches

- `main`: the live site.
- `version_3`: this portfolio, merged into `main`.
- `version_2`: the previous portfolio (React, Vite and Tailwind CSS), kept unchanged.
- `develop` and `verion_1`: earlier work, kept unchanged.

## Rights

The code is shared for reference. Screenshots of client and company products belong to their
owners and are shown with their permission. The photograph and the CV are personal.
