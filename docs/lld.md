# Low-level design

See also: [high-level design](hld.md) · [low-level design](lld.md) · [database](database.md)

Each request goes through the same three backend steps: a router reads it, a service applies the rules, and a model saves it.

## Backend folders

| Folder in `backend/app` | Job | Example |
| --- | --- | --- |
| `routers/` | The addresses. Almost no logic | `bookings.py` has `POST /api/bookings` |
| `schemas/` | What may come in and go out, checked by Pydantic | `HomeForm`, `Trip`, `ListingSearch` |
| `services/` | The rules, as plain functions | `create_booking`, `calculate_price` |
| `models.py` | The tables | `Listing`, `BookedNight` |
| `dependencies.py` | Things a route can ask for: a database session, the logged-in user | `Read`, `Write`, `LoggedIn` |
| `database.py` | Opens SQLite with the right settings | `BEGIN IMMEDIATE` for writes |
| `seed/` | Sample people, homes, stays and reviews | `python -m app.seed.run` |

## Website folders

| Folder in `frontend/src` | Job |
| --- | --- |
| `app/` | One folder per address. `app/rooms/[id]/page.tsx` is `/rooms/123` |
| `components/` | Grouped by feature: `search`, `listing`, `room`, `checkout`, `trips`, `host`, `account`, `layout`, and shared pieces in `ui` |
| `lib/api/` | Every question the website asks the API, and the types of the answers |
| `lib/` | Plain functions: dates, prices, reading the URL, calendar rules |

## API

Interactive docs are at `/api/docs`. Money is in paise, and stay dates look like `2026-12-20`.

| Address | What it does | Login |
| --- | --- | --- |
| `GET /api/health` | Is the API up, and can it reach SQLite | No |
| `POST /api/auth/check-email` | Does this email have an account | No |
| `POST /api/auth/signup`, `/login`, `/logout` | Create an account, start or end a login | No |
| `GET /api/auth/me` | The logged-in user, or null | No |
| `GET /api/listings` | Search. Takes `location`, `category`, `guests`, `check_in`, `check_out`, `page`, `page_size`, and the filters below | No |
| `GET /api/listings/{id}` | Everything about one home | No |
| `GET /api/listings/{id}/reviews` | Reviews, page by page | No |
| `GET /api/listings/{id}/booked-nights` | Nights the calendar must block | No |
| `GET /api/listings/{id}/quote` | Price of a stay, or why it can't be booked | No |
| `GET /api/amenities` | Every amenity a home can have | No |
| `POST /api/bookings` | Book a home | Yes |
| `GET /api/bookings`, `GET /api/bookings/{id}` | My Trips, and one trip | Yes |
| `POST /api/bookings/{id}/cancel` | Cancel before check-in day | Yes |
| `GET /api/wishlist`, `PUT` and `DELETE /api/wishlist/{listing_id}` | Saved homes; save one, or take the heart away | Yes |
| `POST /api/conversations` | Open my conversation with the host of a home, or get it back | Yes |
| `GET /api/conversations` | My inbox, as guest and as host, with unread counts | Yes |
| `GET`, `POST /api/conversations/{id}/messages` | Read a conversation (this marks it read), and send a message | Yes |
| `WebSocket /api/ws` | New messages, pushed live | Yes |
| `GET`, `POST /api/host/listings` | My homes, and add one | Yes |
| `GET`, `PUT`, `DELETE /api/host/listings/{id}` | Read, change or remove my home | Yes |
| `GET /api/host/reservations` | Bookings of my homes | Yes |

Every refusal made by our rules has the same shape, so the website can show the message as it is:

```json
{"error": {"code": "dates_unavailable", "message": "Those dates are already booked."}}
```

## Booking

```mermaid
flowchart TD
    login{"Logged in, and<br/>the form is valid?"} -- no --> e1["401 login_required, or 422"]
    login -- yes --> key
    subgraph tx["One transaction"]
        key{"Is this request key new?"} -- yes --> home{"Can this guest<br/>book this home?"}
        home -- yes --> dates{"Dates allowed and<br/>every night free?"}
        dates -- yes --> price{"Same total as<br/>the guest saw?"}
        price -- yes --> save["<b>Save</b> 1 booking row<br/>and 1 row for each night"]
    end
    key -- no --> e2["Return the first booking again,<br/>or 409 if the details are different"]
    home -- no --> e3["404 not found, 403 own home,<br/>or 422 too many guests"]
    dates -- no --> e4["409 dates_unavailable,<br/>or 422 invalid_dates"]
    price -- no --> e5["409 price_changed"]
    save --> ok["201 with the booking id"]
```

The check and the save happen inside one transaction. `BEGIN IMMEDIATE` takes SQLite's write lock at the start, so a second guest waits, then finds the nights taken. If a clash ever got past the check, the primary key of `booked_nights` would still refuse it.

Cancelling does two things in one transaction: it sets `cancelled_at` and deletes the night rows. Someone else can book those dates at once.

## Price

- Total = nights × nightly price + cleaning fee + 14% service fee on the nights.
- The service fee is rounded to a whole rupee, so the lines on screen always add up.
- Only `services/pricing.py` calculates prices. Cards, quotes, checkout and sample data all use it.

## Search

1. Start with homes that are listed, not removed, and big enough for the guests.
2. If a place is typed, the city or the state must contain it.
3. If dates are chosen, leave out every home with a booked night from check-in up to, but not including, checkout.
4. Sort newest first, take one page, and load all the photos of that page with one extra query.

Without dates, each card shows the price of that home's next free weekend. One query finds the booked nights for the whole page.

## Login

1. Signing up saves an Argon2 hash of the password. Passwords are hashed one at a time, because each hash needs a lot of memory.
2. Logging in creates a random token. The browser keeps it in a cookie for 30 days, and the database keeps only its SHA-256 hash.
3. Every request looks the token up. Logging out deletes the row, so the token stops working.

## Hosting

- `questions.ts` lists the nine questions about a home. "Add a home" shows them one by one, and the editor shows them in two columns.
- An unfinished home is a draft in the browser. The server only receives a complete home.
- Publishing the first home sets `is_host`.
- A home with upcoming guests can't be removed. The host can unlist it, which hides it from new guests.

## Where the website keeps things

| Kind of data | Kept in | Why |
| --- | --- | --- |
| Search and chosen dates | The URL | A refresh or a shared link shows the same thing |
| Answers from the API | TanStack Query | Loading, errors and reloading are handled for us |
| The logged-in user | `AccountProvider` | Many components need it |
| Unfinished home | The browser's storage | Closing the tab doesn't lose it |
| Open menus, typed text | `useState` | Nobody else needs it |

## Filters

`GET /api/listings` takes five more optional parameters. A home must match all of them.

| Parameter | Meaning |
| --- | --- |
| `min_price`, `max_price` | Nightly price, in paise |
| `room_type` | `entire_home` or `private_room` |
| `property_type` | Can be repeated. Any of them is enough |
| `amenities` | Can be repeated. The home must have all of them |

Each filter becomes one more SQL condition. Each chosen amenity adds its own "this home is in the list of homes with that amenity" condition, which is how a home must have all of them.

The website keeps the filters in the URL next to the search, so a refresh, a shared link or the next page keeps them. Changing a filter goes back to page 1. Values in the URL that make no sense are ignored.

The pop-up keeps unsaved choices in React state. Its button shows how many homes match by asking the same address with `page_size=1` and reading `total`.

## Wishlist

| Address | What it does |
| --- | --- |
| `GET /api/wishlist` | Saved homes as cards, newest first |
| `PUT /api/wishlist/{listing_id}` | Save a home. Saving twice is fine |
| `DELETE /api/wishlist/{listing_id}` | Take the heart away |

Each heart is one row in `wishlist_items`. A home that its host hid or removed stays saved, but isn't shown.

In the browser, one TanStack Query entry holds the saved homes and every heart reads from it, so a page with 50 cards asks the server once. The heart turns red immediately. If the server refuses, it turns back and a message appears. A visitor who isn't logged in gets the login pop-up.

## Messages

A guest starts a conversation from a home's page or from a trip. There is one conversation per guest per home, and the host sees it after the first message.

1. **Sending** is a normal `POST`, so the checks and errors work as everywhere else.
2. **Receiving** is live. Each logged-in tab opens one WebSocket to `/api/ws`. It goes through the same `/api/*` forwarding as every other request, and the login cookie is checked when it opens.
3. **The hub** (`chat_hub.py`) is a dictionary in the API's memory: user id to that user's open sockets. After a message is saved, the hub sends it to every open tab of both people. This works because the API runs as one process.
4. **The website** adds the new message to the open conversation and refreshes the inbox. On another page it shows a "New message" pop-up message.
5. **If the connection drops**, the browser tries again after 1, 2, 4 and up to 30 seconds, then reloads the inbox so nothing is missed.

On the hosted demo the website runs on Vercel, whose forwarding doesn't carry WebSockets on to the API. There, sending still works, and new messages appear when the conversation is opened or the page reloads. Live delivery works wherever Next.js runs as its own server: locally, and with Docker Compose.

Unread counts compare message ids with the last id each side has seen. Opening a conversation moves that mark forward.

### Hiding contact details

Until the guest has a booking of that home that isn't cancelled, phone numbers and email addresses are replaced before the message is saved, for example with "(phone number hidden)". The original text is never stored, and the sender sees a short notice. This is what Airbnb does, so that people keep talking on the site until a booking exists.

One function in `services/contact_filter.py` does it:

- **Phone numbers:** 10 or more digits in a row, even split by spaces, dots, dashes or brackets, or written as words ("nine eight seven").
- **Emails:** `name@site.com`, and also "name (at) site (dot) com".
- **Left alone:** prices, single dates and times, because they have fewer digits in a row.

It is a best effort. A determined person can get around it, and a few harmless texts are hidden by mistake, such as two full dates joined by a dash.

## Tests

The backend has 184 tests. They cover two guests booking at the same moment, same-day turnover, cancel and rebook, price changes, filters, the wishlist, messages over a WebSocket, the contact-details filter, and who may see what. The website has 21 tests for dates, search, filters and message times.
