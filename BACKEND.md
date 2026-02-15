# Namaste Bharat Backend API

Base URL (local): `http://localhost:3000/api`

## Health
- `GET /health`

## Home Snapshot
- `GET /home`

Returns featured businesses, active offers, categories, and quick filters for home screen rendering.

## Businesses
- `GET /businesses`
- `GET /businesses/:id`
- `POST /businesses`
- `PATCH /businesses/:id`
- `DELETE /businesses/:id`

### Query params for `GET /businesses`
- `q`: full-text search across name/category/locality/city
- `q` now also searches keywords, services, description, service areas, highlights, and FAQ text for detailed listings
- `category`: exact category filter (case-insensitive)
- `city`: exact city filter (case-insensitive)
- `verified`: `true|false`
- `openNow`: `true|false`
- `sort`: `rating_desc|rating_asc|reviews_desc|newest`
- `page`: default `1`
- `limit`: default `12`, max `50`

### Detailed fields accepted in `POST /businesses` and `PATCH /businesses/:id`
- Optional profile fields:
  - `tagline`, `description`, `ownerName`, `establishedYear`
  - `addressLine1`, `addressLine2`, `pincode`, `email`, `website`
- Optional arrays:
  - `keywords`, `serviceAreas`, `languages`, `highlights`
- Optional structured fields:
  - `services` -> `[{ name, priceLabel?, description? }]`
  - `businessHours` -> `[{ day, open?, close?, closed? }]`
  - `faqs` -> `[{ question, answer }]`
  - `media` -> `{ logo?, coverImages?, gallery?, videos?, certificates? }`
  - `policies` -> `{ paymentMethods?, homeService?, emergencyService?, appointmentRequired?, cancellationPolicy? }`
  - `socialLinks` -> `{ instagram?, facebook?, youtube? }`
  - `verification` -> `{ gstNumber?, licenseNumber?, verifiedOn? }`

## Reels
- `GET /reels`

### Query params
- `q`
- `city`
- `verified`
- `page`
- `limit`

## Offers
- `GET /offers`

### Query params
- `activeOnly`: default `true`

## Leads
- `GET /leads`
- `POST /leads`

### `POST /leads` payload
```json
{
  "businessId": "b-1",
  "name": "Rahul Patil",
  "phone": "+919888777666",
  "message": "Need quote for home wiring",
  "source": "search"
}
```

## Categories
- `GET /categories`

## Auth (Testing)
- `POST /auth/register`
- `POST /auth/login`
- `POST /auth/logout`
- `GET /auth/session`
- `GET /auth/google` (redirects to Google sign-in page)

## Data persistence
- Data is persisted in `data/db.json`.
- On first run, it is seeded from `lib/backend/seed.ts`.
