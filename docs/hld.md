# High-level design

See also: [high-level design](hld.md) · [low-level design](lld.md) · [database](database.md)

## Overview

Stays is an Airbnb-style marketplace: guests search homes and book dates, and hosts list homes and see their reservations. It is one website, one API and one SQLite file. The website runs on Vercel, and the API with its SQLite file runs in Docker on one small AWS EC2 server.

| Feature | State |
| --- | --- |
| Home page, search by place, dates and guests, infinite scroll and numbered pages | Built |
| Home details: gallery, calendar, price breakdown, reviews, map | Built |
| Accounts: sign up, log in, log out, demo logins | Built |
| Hosting: add, edit, hide and remove homes, dashboard, reservations | Built |
| Booking: mock checkout, confirmation, My Trips, cancel | Built |
| Filters: price, type of place, property type, amenities | Built |
| Wishlist: hearts on homes, and a saved homes page | Built |
| Messages: live chat between guest and host, with contact details hidden before a booking | Built |
| Welcome pop-ups for new visitors | Built |
| Live site: website on Vercel, API on EC2 | Built |
| Host calendar, experiences, services | "Coming soon" pages, which the assignment allows |

Three goals shaped the design:

- **Correct bookings.** Two guests can never book the same night, and the price shown is the price saved.
- **Small server.** Everything must fit in 2 GB of memory, next to other apps.
- **Simple code.** Small files and plain steps, so that one person can explain every line.

## Architecture

The browser talks to one address, Next.js serves the pages, and FastAPI owns every rule and all the data.

```mermaid
flowchart TD
    browser["<b>Browser</b><br/>React pages"]
    outside["<b>Outside services</b><br/>Unsplash photos, OpenStreetMap tiles"]
    next["<b>Next.js website on Vercel</b><br/>Builds the public pages, forwards /api"]
    subgraph server["AWS EC2 server, Docker"]
        api["<b>FastAPI</b> (max 384 MB)<br/>All the rules. The only part that touches the database"]
        db[("<b>SQLite file</b><br/>on a Docker volume")]
    end
    browser --> outside
    browser -- HTTPS --> next
    next -- "HTTP, port 8080" --> api
    api -- "SQL, written by SQLAlchemy" --> db
```

On a developer's machine the same two programs run without Docker: Next.js on port 3000 and FastAPI on port 8000. `compose.yaml` can also run both on one server, with the website in front of the API on Docker's private network.

## What each part does

| Part | Job | Never does |
| --- | --- | --- |
| Next.js website | Shows pages, remembers what the visitor typed, forwards `/api/*` | Calculate a price or decide if dates are free |
| FastAPI | Checks input, checks who is asking, applies the rules | Build HTML |
| SQLite | Stores everything, refuses rows that break a rule | Run as a separate server: it is a file |
| Vercel | Builds the website on every push and serves it over HTTPS | Store data |
| Docker on EC2 | Runs the API image that GitHub Actions built, with a memory limit | Build anything |

## What happens when someone opens a home

1. The browser asks for `/rooms/{id}`.
2. Next.js asks FastAPI for the home, its booked nights and its first reviews, always fresh, and sends back a finished page. The page is readable before any JavaScript runs.
3. The browser then asks for what depends on the visitor: the price of the chosen dates, and who is logged in.
4. Photos come straight from Unsplash and map tiles from OpenStreetMap, so they cost our server nothing.

## Main decisions

| Decision | Why | What we give up |
| --- | --- | --- |
| Next.js and FastAPI as two programs | The assignment asks for both, and the rules stay in one place | One extra hop inside the server |
| One address, `/api/*` forwarded | No CORS setup, and the login cookie belongs to our own site | API traffic passes through Next.js |
| SQLite | Required, and it needs no extra server or memory | One writer at a time |
| Server builds the public pages | Fast first view, and search engines can read them | Some work on every visit |
| Login kept in our database, not in a JWT | Logging out really ends the login | One small lookup per request |
| One account for travelling and hosting | This is how Airbnb works | None for this app |
| Photos as links | No storage or resizing on a 2 GB server | Hosts can't upload files |
| Website on Vercel, API on EC2 | Vercel builds and serves Next.js for free, and the shared 2 GB server only runs the small API | The hop between them is plain HTTP for now, and Vercel doesn't pass WebSockets on, so chat on the hosted site needs a reload |
| Images built by GitHub Actions | Building Next.js needs more memory than the shared server can spare | Each deploy waits for the build |
| Chat: send with a normal request, receive over a WebSocket | Sending keeps the usual checks and errors, and new messages still arrive at once | Two ways of talking to the API |
| Open chat connections kept in the API's memory | No extra server such as Redis | The API must run as one process |

## Security in short

- Passwords are stored as Argon2 hashes. The login cookie is `HttpOnly`, `SameSite=Lax` and, in production, `Secure`.
- The server takes the guest or host from the cookie, never from the request body.
- Someone else's booking or home answers 404, so nobody can find out which ids exist.
- The public page of a home shows a rounded location. The exact place appears only on the guest's trip.
- In messages, phone numbers and emails are hidden until the guest has a booking of that home.
- Known gap on the hosted demo: the hop from Vercel to the API is plain HTTP, and the API's port is open to the internet. The next step is HTTPS in front of the API.

## Limits and assumptions

The design fits a demo with modest traffic on one server.

- **Assumptions:** all homes are in India and all prices are in rupees. Guests book instantly, without asking the host.
- **Not included:** real payments, sending email, password reset, limiting login attempts, and uploading photo files.
- **Known trade-off:** the login form says whether an email has an account, as Airbnb's does. A stricter site would hide that.
- **Changing a table:** the app creates missing tables when it starts, but doesn't change existing ones. The next step would be a migration tool such as Alembic.

| If the site grew | First change |
| --- | --- |
| Many bookings every second | Move from SQLite to PostgreSQL, which allows many writers |
| Thousands of homes | Add indexes for city and price, then a search engine |
| More than one API server | The database must move off the server first, and chat needs Redis pub/sub so servers can pass messages on. Logins already live in the database |
| Hosts uploading photos | Store files in S3 and keep only links in the database |
