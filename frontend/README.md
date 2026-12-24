# Pet Bazaar website

Next.js 16, React 19, TypeScript and Tailwind CSS 4. It uses the NestJS API in the `backend` folder.

## Run it

You need Node.js 22 or newer and pnpm, and the backend must be running on port 5000.

```bash
cp .env.example .env.local
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Fill it with demo data

This clears the database, so only do it on your own computer.

```bash
cd ../backend && pnpm seeder:refresh:dev && pnpm start:dev
cd ../frontend && pnpm demo:data
```

It adds 44 pets, 28 products, auctions with bids, vets, orders and reviews through the normal API. Every account uses the password `123456`. Some extra photos come from Unsplash while it runs. Without internet it still works, those listings only have fewer photos.

| Who | Email |
|-----|-------|
| Admin | admin@petbazaar.com |
| Buyers | rahim@gmail.com, karim@gmail.com, imran@gmail.com, sadia@gmail.com, jahid@gmail.com |
| Sellers | sabbir@gmail.com, nusrat@gmail.com, tanvir@gmail.com |
| Vets | hasan.vet@gmail.com, mitu.vet@gmail.com, lamia.vet@gmail.com, arif.vet@gmail.com |
| Waiting for approval | farhana@gmail.com (seller), rokeya.vet@gmail.com (vet) |

## Commands

| Command | What it does |
|---------|--------------|
| `pnpm dev` | Starts the site for development |
| `pnpm build` then `pnpm start` | Builds and starts the fast version |
| `pnpm lint` | Checks the code style |
| `pnpm typecheck` | Checks the types |
| `pnpm demo:data` | Adds the demo data |

## Folders

| Folder | What is inside |
|--------|----------------|
| `app/(site)` | Public pages, cart, checkout and the account, seller and vet pages |
| `app/(auth)` | Login and register |
| `app/(admin)` | Admin pages |
| `components` | Everything you see, grouped by topic. Basic parts are in `components/ui` |
| `lib/actions` | Server actions. Every change (order, bid, booking) goes through one of these |
| `lib` | API calls, login session, filters, search and formats |
| `types/api.ts` | Shapes of the data the API returns |

## How it works

- The browser never talks to the API. Pages and server actions call it from the Next.js server, and the login token stays in an httpOnly cookie that scripts can not read.
- `proxy.ts` sends people without a login to the login page. Each page and the API check the role again.
- Forms use React Hook Form with Zod. The same rules run in the browser and in the server action.
- Filters, sorting and page numbers live in the address, so Back works and links can be shared.
- A pet or product can have six photos and one YouTube video. The first photo is the main one, the video is always last. The owner changes them on the edit page, and the admin can set the video under Listings.
- The YouTube player loads only after somebody presses play.
- Uploaded photos come through `/uploads/...`, which passes them on from the API.

## Host it

Host the two folders separately. For the website, on Vercel for example:

1. Import the repository and set the root directory to `frontend`.
2. Add `API_URL` (the address of the hosted backend) and `NEXT_PUBLIC_SITE_URL` (the address of the site).
3. Deploy. The build does not need the backend to be running.

The database should use the time zone `Asia/Dhaka`, otherwise auction and booking times are 6 hours wrong.

Photo credits are in [`scripts/demo-photos/CREDITS.md`](scripts/demo-photos/CREDITS.md).
