# Database design

See also: [high-level design](hld.md) · [low-level design](lld.md) · [database](database.md)

Twelve tables hold everything, and the most important rules are written into the tables themselves, so a bug in the code can't break them.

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

## Rules for every table

- **Money** is a whole number of paise. Decimals such as 0.1 + 0.2 are not exact in code.
- **Stay dates** are plain dates, and "today" always means today in India.
- **Times** are saved in UTC.
- **Columns can't be empty** unless the tables below say so.

## users

A person. The same account can travel and host.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key |
| `name` | text | Only the first name is shown to other guests |
| `email` | text | Unique, always lowercase |
| `password_hash` | text | Argon2 hash, never the password |
| `bio` | text | Shown on the host's card |
| `is_host` | true/false | Becomes true with the first home |
| `created_at` | time | |

## login_sessions

One logged-in browser. Deleting the row logs it out.

| Column | Type | Notes |
| --- | --- | --- |
| `token_hash` | text | Primary key. SHA-256 of the token in the cookie |
| `user_id` | integer | Points to `users` |
| `expires_at` | time | 30 days after logging in |

## listings

A home that guests can book.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key. A random 16-digit number, so the URL doesn't show how many homes exist |
| `host_id` | integer | Points to `users` |
| `title`, `description` | text | |
| `property_type` | text | One of 12, such as Villa or Cabin |
| `room_type` | text | `entire_home` or `private_room` |
| `category` | text | Groups the sample homes, such as beach. Empty for homes added by hosts |
| `city`, `state` | text | |
| `lat`, `lng` | decimal | Exact place. The public page rounds it to about 1 km |
| `max_guests` | integer | 1 to 16, checked by the database |
| `bedrooms`, `beds`, `bathrooms` | integer | |
| `nightly_price` | integer | Paise, more than 0 |
| `cleaning_fee` | integer | Paise, 0 or more |
| `rating_sum`, `rating_count` | integer | Running totals, so a card needs no extra query |
| `is_listed` | true/false | The host can hide a home for a while |
| `created_at` | time | |
| `deleted_at` | time, can be empty | Set when the host removes the home. The row stays, so guests keep their trips |

## listing_photos

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key, random like a listing id |
| `listing_id` | integer | Points to `listings` |
| `position` | integer | 0 is the cover. Unique together with `listing_id` |
| `url`, `alt_text` | text | |

## amenities and listing_amenities

A home has many amenities, and an amenity belongs to many homes, so a link table sits between them.

| Table | Column | Type | Notes |
| --- | --- | --- | --- |
| `amenities` | `id` | integer | Primary key |
| `amenities` | `slug` | text | Unique, used in URLs, such as `wifi` |
| `amenities` | `label` | text | Shown on screen |
| `listing_amenities` | `listing_id`, `amenity_id` | integer | Primary key together, so a home can't have wifi twice |

## bookings

One stay. The guest sleeps there from `check_in` up to, but not including, `check_out`.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key |
| `listing_id` | integer | Points to `listings` |
| `guest_id` | integer | Points to `users` |
| `check_in`, `check_out` | date | `check_out` must be later |
| `guest_count` | integer | At least 1 |
| `nights` | integer | Must match the two dates |
| `nightly_price`, `cleaning_fee`, `service_fee`, `total_price` | integer | A copy from the day of booking. The total must equal its parts |
| `request_key` | text | Unique together with `guest_id`, so a double click books once |
| `created_at` | time | |
| `cancelled_at` | time, can be empty | Empty means the booking stands |

There is no status column. Upcoming, past and cancelled follow from the dates and `cancelled_at`, so a status can never be out of date.

## booked_nights

One row for each booked night. This table makes double booking impossible.

| Column | Type | Notes |
| --- | --- | --- |
| `listing_id`, `night` | integer, date | Primary key together: one night in one home can exist only once |
| `booking_id` | integer | Points to `bookings` |

A stay from 20 to 23 December gives three rows: the 20th, 21st and 22nd. The 23rd has no row, so the next guest can arrive that day.

## reviews

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key |
| `booking_id` | integer | Points to `bookings`, unique: only a guest who booked can review, and only once |
| `listing_id` | integer | Points to `listings` |
| `rating` | integer | 1 to 5, checked by the database |
| `body` | text | |
| `created_at` | time | |

## wishlist_items

| Column | Type | Notes |
| --- | --- | --- |
| `user_id`, `listing_id` | integer | Primary key together, so a home can't be saved twice |
| `created_at` | time | Newest hearts first |

## conversations

The messages between one guest and the host of one home.

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key. A random 16-digit number, because it appears in the URL |
| `listing_id` | integer | Points to `listings`. Unique together with `guest_id`: one conversation per guest per home |
| `guest_id`, `host_id` | integer | Point to `users` |
| `guest_last_read_id`, `host_last_read_id` | integer | The last message each side has seen. Newer messages from the other side are unread |
| `created_at` | time | |

## messages

| Column | Type | Notes |
| --- | --- | --- |
| `id` | integer | Primary key. It counts up, so a bigger id is a newer message |
| `conversation_id` | integer | Points to `conversations` |
| `sender_id` | integer | Points to `users` |
| `body` | text | Phone numbers and emails may already be hidden in it |
| `created_at` | time | |

## Copies we keep on purpose

| Copy | Why |
| --- | --- |
| Prices on `bookings` | An old receipt must not change when the host changes the price |
| `rating_sum` and `rating_count` on `listings` | 20 cards would otherwise need to add up every review |
| `listing_id` on `reviews` | Reading a home's reviews doesn't need to go through `bookings` |

## Indexes

An index is a sorted list that lets SQLite jump to the right rows. Every primary key and unique rule already has one. We add nine more:

| Index on | Used for |
| --- | --- |
| `bookings (guest_id, check_in)` | My Trips |
| `bookings (listing_id, check_in)` | Does this home have upcoming guests |
| `booked_nights (booking_id)` | Freeing the nights of a cancelled booking |
| `listings (host_id)` | Your listings |
| `reviews (listing_id, created_at)` | Newest reviews of a home |
| `login_sessions (user_id)` | All logins of one person |
| `messages (conversation_id, id)` | Reading a conversation in order |
| `conversations (guest_id)` and `(host_id)` | My inbox |

The main search still reads every listing. With about 50 homes that costs nothing, and it is the first thing to index when there are thousands.

## How SQLite is set up

| Setting | What it does |
| --- | --- |
| `foreign_keys = ON` | SQLite ignores foreign keys unless asked |
| `journal_mode = WAL` | Visitors can read while someone books |
| `busy_timeout = 5000` | A second writer waits up to 5 seconds instead of failing |
| `BEGIN IMMEDIATE` for writes | Takes the write lock before checking, so nothing changes between the check and the save |

## Sample data

The seed script fills an empty database with 51 homes, 31 people, 416 bookings and 326 reviews. Every sample person can log in with the password `demo-stays`.
