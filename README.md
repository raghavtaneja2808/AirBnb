# Stays

A full-stack demo of an Airbnb-style marketplace: search homes, book dates and host your own listings.

**Live demo:** [https://frontend-rose-eight-50.vercel.app](https://staysbnb.vercel.app). Open the login pop-up and choose
**Try as a guest** or **Try as a host**, or sign up with any email.

> This is a demo project and is not affiliated with Airbnb. It follows Airbnb's layout and interaction
> patterns but uses its own name and logo, so that nobody mistakes the login page for the real site.

## What you can do

- **Browse and search.** Homes in a grid with photos, price and rating. Search by place, dates and guests,
  with infinite scroll on the home page and numbered pages in search results.
- **Filter.** Narrow a search by nightly price, type of place, property type and amenities. The button
  shows how many homes match before you apply.
- **Open a home.** Photo gallery, description, amenities, host, map, reviews, a calendar of free nights
  and the full price of the chosen dates.
- **Book.** Pick dates and guests, check the summary, pay with a mock checkout and get a confirmation.
  Booked nights are blocked for everyone else.
- **My Trips.** Upcoming, past and cancelled stays. Cancel for free until the day before check-in.
- **Wishlist.** Tap the heart on a home to save it, and find your saved homes in one place.
- **Messages.** Guests and hosts chat live. Phone numbers and emails stay hidden until a booking exists.
- **Host.** Add a home step by step, edit it, hide it or remove it, and see the reservations of your homes.
- **Accounts.** Sign up, log in and log out, or use a demo login as a guest or as a host.
- **Welcome.** New visitors see once that prices include all fees, and a later visit invites them to
  log in, as on Airbnb.

## Tech stack

| Part | Choice |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS 4, TanStack Query |
| Backend | Python 3.13, FastAPI, SQLAlchemy 2.0, Pydantic |
| Database | SQLite |
| Hosting | Website on Vercel. API and SQLite in a Docker container on one AWS EC2 server |
| Checks and builds | GitHub Actions: tests every push, then builds the Docker images |

## Run it locally

You need [uv](https://docs.astral.sh/uv/) and Node.js 24. uv reads `backend/.python-version` and uses
Python 3.13.

```bash
# Terminal 1: API on http://localhost:8000
cd backend
uv sync
uv run python -m app.seed.run          # add sample data (--reset starts again)
uv run uvicorn app.main:app --reload

# Terminal 2: website on http://localhost:3000
cd frontend
npm ci
npm run dev
```

API docs: http://localhost:8000/api/docs

The database is the file `backend/app.db`. Delete it, or run the seed with `--reset`, to start again.

**Other ports.** If 8000 or 3000 is taken, choose your own and tell the website where the API is:

```bash
uv run uvicorn app.main:app --reload --port 8100                  # in backend/
API_ORIGIN=http://localhost:8100 npm run dev -- --port 3100       # in frontend/
```

### Demo accounts

Open the login pop-up and choose **Try as a guest** or **Try as a host**. Every sample person can log
in with the password `demo-stays`, for example `riya@example.com` (a guest) or `arjun@example.com` (a host).
You can also sign up with your own email. No email is ever sent.

### Or with Docker, as in production

```bash
cp .env.example .env
docker compose up --build -d            # http://localhost:8080
docker compose exec backend python -m app.seed.run
```

`docker compose down` stops it and keeps the data. `docker compose down -v` also deletes the database.

The login cookie is marked `Secure` here, as in production. Browsers treat `http://localhost` as safe
and keep the cookie, but they drop it on a plain `http://` address of another machine. So open the site
as `localhost`, or set `SECURE_COOKIES: "false"` in `compose.yaml` for a test on your network.

## Checks

The same checks run on GitHub for every push to `main`.

```bash
cd backend && uv run ruff check . && uv run ruff format --check . && uv run pytest
cd frontend && npm run typecheck && npm run lint && npm test
```

The backend has 184 tests: two guests booking at the same moment, same-day turnover, cancel and rebook,
price changes, filters, the wishlist, live messages, and who may see what. The website has 21 tests for
dates, search, filters and message times, and runs them in
two time zones.

## Architecture

The full design is in three short documents:

- [High-level design](docs/hld.md): the parts, how they talk to each other, and why
- [Low-level design](docs/lld.md): folders, the API, and how booking, search, login and hosting work
- [Database design](docs/database.md): every table, column, rule and index

```
Browser --HTTPS--> Next.js on Vercel --/api/*--> FastAPI in Docker on EC2 --> SQLite file
```

The browser sees a single address, because Next.js forwards `/api/*` to FastAPI. That means there is
no CORS setup and cookies stay first-party. On your own machine the same two programs run on ports 3000
and 8000.

| Part | Job | Never does |
|---|---|---|
| Next.js website | Shows pages, remembers what the visitor typed, forwards `/api/*` | Calculate a price or decide if dates are free |
| FastAPI | Checks input, checks who is asking, applies the rules | Build HTML |
| SQLite | Stores everything, refuses rows that break a rule | Run as a separate server: it is a file |

In the backend every request takes the same three steps: a router in `routers/` reads it, a service in
`services/` applies the rules, and a model in `models.py` saves it.

### Logging in

- Passwords are saved as Argon2 hashes, so the database never holds the password itself.
- Logging in creates a random token. The browser keeps it in an `HttpOnly` cookie, which JavaScript can't
  read, and the database keeps only a hash of it. Logging out deletes that row, so the token stops working.
- One account can both travel and host. Publishing your first home makes you a host.
- Left out of this demo: checking that an email is real, resetting a password, and limiting login attempts.

### Booking

- Every booked night is one row in `booked_nights`, and its primary key is the home plus the night. So the
  database itself refuses a second booking for the same night, even when two guests confirm together.
- The checkout day has no row, so the next guest can arrive that day.
- The server works out the price. If it changed while the guest was looking, they see the new total first.
- Each checkout sends its own key, so a double click creates one booking.
- Payment is a mock: the guest picks a method, and no payment details are asked for.
- A guest can cancel for free until the day before check-in, and the nights are free again at once.

### Messages

- Sending a message is a normal request. New messages arrive live over a WebSocket, which uses the
  same `/api/*` forwarding and the same login cookie as everything else.
- Until the guest has a booking of that home, phone numbers and emails are replaced before the message
  is saved, as Airbnb does. The original text is never stored.
- If the connection drops, the browser reconnects by itself and reloads the inbox.
- On the hosted demo, Vercel doesn't pass WebSockets on to the API, so a new message appears when you
  open the conversation or reload. Live delivery works when you run the site yourself, locally or with
  Docker Compose.

### Hosting

- "Add a home" asks one question per screen. An unfinished home stays in the browser as a draft.
- The editor uses the same question components, so each one is written once.
- A host can hide a home (unlist it) or remove it. Removing only marks the row as deleted, so past guests
  keep their trips. A home with upcoming guests can't be removed.
- The server checks the owner on every request. Someone else's home answers 404.
- Photos are links, checked in the browser before they are added.

## Database schema

Twelve tables. The most important rules are written into the tables themselves, so a bug in the code
can't break them.

```mermaid
erDiagram
    users ||--o{ login_sessions : "logs in with"
    users ||--o{ listings : hosts
    users ||--o{ bookings : makes
    users ||--o{ wishlist_items : saves
    listings ||--o{ wishlist_items : "is saved in"
    listings ||--o{ listing_photos : has
    listings ||--o{ listing_amenities : has
    amenities ||--o{ listing_amenities : "is in"
    listings ||--o{ bookings : "is booked by"
    listings ||--o{ booked_nights : "is taken on"
    bookings ||--o{ booked_nights : blocks
    bookings ||--o| reviews : "can get"
    listings ||--o{ reviews : has
    listings ||--o{ conversations : "is asked about in"
    users ||--o{ conversations : "takes part in"
    conversations ||--o{ messages : holds
    users ||--o{ messages : sends
```

| Table | One row is |
|---|---|
| `users` | A person. The same account can travel and host |
| `login_sessions` | One logged-in browser, saved as a hash of its token |
| `listings` | A home: place, size, prices, and running rating totals |
| `listing_photos` | One photo link of a home, in order. Position 0 is the cover |
| `amenities` | Something a home can have, such as wifi |
| `listing_amenities` | Links a home to one of its amenities |
| `bookings` | One stay, with a copy of its prices |
| `booked_nights` | One booked night of one home |
| `reviews` | A guest's review of one finished booking |
| `wishlist_items` | A home a user has saved |
| `conversations` | The chat between one guest and the host of one home |
| `messages` | One message in a conversation |

The main design points:

- **One row per booked night.** `booked_nights` has the primary key (home, night), so SQLite itself
  refuses a double booking. A stay from 20 to 23 December gives rows for the 20th, 21st and 22nd only,
  so the next guest can arrive on the 23rd.
- **Money in paise.** Every amount is a whole number of paise, because decimals such as 0.1 + 0.2 are not
  exact in code.
- **The price is copied onto the booking.** Nightly price, cleaning fee, service fee and total are saved
  with the booking, so an old receipt doesn't change when the host changes the price. The database checks
  that the total equals its parts.
- **Soft delete.** Removing a home sets `deleted_at` and keeps the row, so guests keep their trips.
  Bookings have no status column either: upcoming, past and cancelled follow from the dates and
  `cancelled_at`, so a status can never be out of date.

Every column, rule and index is in [docs/database.md](docs/database.md).

## API overview

Interactive docs are at `/api/docs` (http://localhost:8000/api/docs when running locally). Money is in
paise, and stay dates look like `2026-12-20`. "Login" means the request needs the login cookie.

| Address | What it does | Login |
|---|---|---|
| `GET /api/health` | Is the API up, and can it reach SQLite | No |
| `POST /api/auth/check-email` | Does this email have an account | No |
| `POST /api/auth/signup`, `/login`, `/logout` | Create an account, start or end a login | No |
| `GET /api/auth/me` | The logged-in user, or null | No |
| `GET /api/listings` | Search. Takes `location`, `category`, `guests`, `check_in`, `check_out`, `page`, `page_size` | No |
| `GET /api/listings` (filters) | Also takes `min_price`, `max_price` (paise), `room_type`, `property_type` and `amenities` (both can be repeated) | No |
| `GET /api/listings/{id}` | Everything about one home | No |
| `GET /api/listings/{id}/reviews` | Reviews, page by page | No |
| `GET /api/listings/{id}/booked-nights` | Nights the calendar must block | No |
| `GET /api/listings/{id}/quote` | Price of a stay, or why it can't be booked | No |
| `GET /api/amenities` | Every amenity a home can have | No |
| `POST /api/bookings` | Book a home | Yes |
| `GET /api/bookings`, `GET /api/bookings/{id}` | My Trips, and one trip | Yes |
| `POST /api/bookings/{id}/cancel` | Cancel before check-in day | Yes |
| `GET /api/wishlist` | Saved homes as cards, newest first | Yes |
| `PUT /api/wishlist/{listing_id}` | Save a home. Saving twice is fine | Yes |
| `DELETE /api/wishlist/{listing_id}` | Take the heart away | Yes |
| `POST /api/conversations` | Open my conversation with the host of a home | Yes |
| `GET /api/conversations` | My inbox, with unread counts | Yes |
| `GET`, `POST /api/conversations/{id}/messages` | Read a conversation, and send a message | Yes |
| `WebSocket /api/ws` | New messages, pushed live | Yes |
| `GET`, `POST /api/host/listings` | My homes, and add one | Yes |
| `GET`, `PUT`, `DELETE /api/host/listings/{id}` | Read, change or remove my home | Yes |
| `GET /api/host/reservations` | Bookings of my homes | Yes |

With the filters, a home must match all of them. Any one of the chosen property types is enough, but a
home must have every chosen amenity.

Every refusal made by our rules has the same shape, so the website can show the message as it is:

```json
{"error": {"code": "dates_unavailable", "message": "Those dates are already booked."}}
```

| Status | Example codes |
|---|---|
| 401 | `login_required`, `wrong_login` |
| 403 | `own_listing` (a host can't book their own home) |
| 404 | `listing_not_found`, `booking_not_found`, also for someone else's booking or home |
| 409 | `dates_unavailable`, `price_changed`, `email_taken`, `stay_started` |
| 422 | `invalid_dates`, `too_many_guests` |

A request with a missing or wrongly typed field gets FastAPI's standard 422 answer, with a `detail` list.

## Assumptions and limits

The design fits a demo with modest traffic on one server.

- **Assumptions:** all homes are in India and all prices are in rupees. "Today" means today in India.
  Guests book instantly, without asking the host.
- **Mocked:** payment is a mock checkout. The host calendar, experiences and services are
  "Coming soon" pages.
- **Messages:** hiding phone numbers and emails before a booking is a best effort, and can be tricked.
  Open chat connections live in the API's memory, so the API must run as one process.
- **Not included:** sending email, checking that an email is real, password reset, limiting login
  attempts, and uploading photo files. Hosts add photos as links.
- **Known trade-off:** the login form says whether an email has an account, as Airbnb's does. A stricter
  site would hide that.
- **Changing a table:** the app creates missing tables when it starts, but doesn't change existing ones.
- **One writer at a time:** SQLite lets one request write at a time. Others wait up to 5 seconds.
- **Sample dates move with time:** the seed places past and upcoming stays around the day it runs.
  Reset the sample data to bring them back around today.
- **Hosted demo:** the hop from Vercel to the API is plain HTTP, and the API's port is open to the
  internet. Fine for sample accounts, not for real users. Details in [docs/deploy.md](docs/deploy.md).

## What I would do next

- Add Alembic, so a table can change without resetting the data.
- Limit login attempts, and add password reset with real email.
- Let a guest review a stay after checkout. The `reviews` table already allows one review per booking.
- Add browser tests of the main flows (search, book, cancel, host) with Playwright.
- Let hosts upload photos to S3, and keep only links in the database.
- Put the API behind HTTPS with its own domain, or run the website on the same server with Docker
  Compose, so every hop is encrypted and chat is live on the hosted site too.
- Back up the database to S3 every night, and deploy the API automatically after its image is built.
- If traffic grows: move to PostgreSQL for many writers, and add indexes for city and price, then a
  search engine.

## Deploying

- **Website on Vercel.** The project's root directory is `frontend`, and the environment variable
  `API_ORIGIN` tells it where the API is. Vercel builds the site again on every push to `main`.
- **API on AWS EC2.** One Docker container runs the API image, with a memory limit of 384 MB, next to
  other apps on a 2 GB server. Port 8080 on the server goes to the API.
- **GitHub Actions** ([build.yml](.github/workflows/build.yml)) tests every push to `main`, then builds
  the images and pushes them to GitHub's container registry, tagged with the commit SHA. The server only
  downloads them, so it never builds anything itself.
- **The SQLite file** lives on the Docker volume `stays_database`, so accounts and bookings survive
  restarts and new versions.

On the server:

```bash
# Start the API: this is the version running now (to update, first: docker rm -f stays-backend)
sudo docker run -d --name stays-backend --restart unless-stopped -p 8080:8000 \
  -e DATABASE_URL=sqlite:////data/app.db -e SECURE_COOKIES=true \
  -v stays_database:/data --memory 384m \
  ghcr.io/raghavtaneja2808/stays-backend:9a31a230df2cbe1351c738629131fa447801e5f3

# Add the sample data (only fills an empty database)
sudo docker exec stays-backend python -m app.seed.run

# Back up the database with SQLite's own backup, then copy it out of the container
sudo docker exec stays-backend python -c "import sqlite3; sqlite3.connect('/data/app.db').backup(sqlite3.connect('/data/backup.db'))"
sudo docker cp stays-backend:/data/backup.db ./stays-$(date +%F).db
sudo docker exec stays-backend rm /data/backup.db

# Reset the demo data (deletes every account and booking made on the site)
sudo docker exec stays-backend python -m app.seed.run --reset
```

The full runbook, with Vercel setup, restore, rollback, known limits, and how to run the whole site on
one server with Docker Compose, is in [docs/deploy.md](docs/deploy.md).

## Credits

- **Font:** [Google Sans](https://fonts.google.com/specimen/Google+Sans), SIL Open Font License.
- **Guest favourite laurels:** © Airbnb, loaded from their image server and not stored in this repo.
- **3D icons (tabs, price tags, welcome house):** our own models, rendered in Blender. The globe uses public-domain map data from
  [Natural Earth](https://www.naturalearthdata.com).
- **Photos:** [Unsplash](https://unsplash.com).
- **Maps:** [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors, drawn with
  [Leaflet](https://leafletjs.com).
