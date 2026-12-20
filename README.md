# Maison Orél

A cinematic, full-stack perfume storefront. Golden silk moves in the background, the bottle's liquid shifts from amber to blue as you scroll, violet light and wavy text respond to scrolling, and the shop, bag and accounts are backed by a real API.

## Preview

| Hero | Craft | Collection |
|---|---|---|
| ![Hero](https://drive.google.com/uc?export=view&id=1kGIOod4n294ZkGRRqPambWejcMUi7uYP) | ![Craft](https://drive.google.com/uc?export=view&id=17iIB0z2ZxQZWw_ZQcElJOQfdlGRwhq4Y) | ![Collection](https://drive.google.com/uc?export=view&id=17Ubnfemz-6ikOiLAinJPO_IGolZ73Jwf) |

## Features

**Experience**
- Animated amber silk on canvas, with violet strands that appear on scroll
- Floating bottle with two-layer liquid and a purple rim light
- Scroll-driven liquid colour shift (amber to blue), tint and moving light
- Violet wave animation on scroll-revealed headline words
- Cursor-following spotlight, film grain and 3D tilt on product cards
- Fully responsive, with reduced-motion support

**Commerce and accounts**
- Six-product catalogue served from the API
- Register and sign in with hashed passwords (bcrypt) and JWT sessions
- Server-side bag per user, persisted across visits
- Clean, accessible forms with validation messages

## Tech stack
- **Frontend:** HTML, CSS, vanilla JavaScript, SVG and Canvas animation
- **Backend:** Node.js, Express, JSON Web Tokens, bcryptjs
- **Storage:** JSON file (`server/data.json`), easy to swap for a database

## Project structure

```
server/
  index.js        API routes and static file server
  package.json
site/
  index.html      Storefront (single file, served by the API)
resume/
  cv-resume.html  Printable resume template
```

## API

| Method | Route | Auth | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | No | Create an account |
| POST | `/api/auth/login` | No | Sign in, returns a token |
| GET | `/api/auth/me` | Yes | Current user |
| GET | `/api/products` | No | Product catalogue |
| GET | `/api/cart` | Yes | Current bag |
| POST | `/api/cart` | Yes | Add a product |
| DELETE | `/api/cart/:productId` | Yes | Remove a product |

## Getting started

```bash
cd server
npm install
npm start
```

Open http://localhost:4000 in your browser.

To set a production secret:

```bash
JWT_SECRET=your-long-random-secret npm start
```

## Notes
- Product images and copy are placeholders for a real catalogue.
- Checkout is intentionally not connected to a payment provider.
