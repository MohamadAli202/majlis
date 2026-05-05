# Majlis Venues

Premium venue booking platform for Kuwait — wedding halls, conference centres,
boardrooms, and training studios. Owned by **Mohamad Ali**.

Built with Next.js 14 (App Router), React Server Components, TypeScript, and
Tailwind CSS. Uses an in-memory data store (no database required).

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>.

- **Customer:** `/` → `/booking` → `/booking/details` → `/confirmation/[id]`
- **Admin:** `/admin` (Dashboard / Bookings / Slot Manager)

The store is seeded with 6 realistic bookings and the dashboard reflects them
on first load.

## What's inside

### Customer experience
- Premium landing page with hero, stats, venue types, featured venues,
  add-ons teaser, why-us, testimonials, and final CTA.
- `/booking` — venue picker, dual-month calendar with multi-day range
  selection, time-slot picker (for venues that support it), add-ons
  checklist, **live dynamic pricing** in a sticky summary panel.
- `/booking/details` — pre-filled summary, customer details (with inline
  validation), add-ons review, mock card capture, **Confirm & Pay** button.
- `/confirmation/[id]` — reference, full schedule, payment summary, success
  toast on first arrival.
- **AI concierge "Hala"** — floating chat widget on every booking page,
  powered by the rule-based engine in [`lib/ai.ts`](lib/ai.ts). Handles
  availability, pricing, recommendations, add-ons, multi-day, and small talk.

### Admin
- `/admin` dashboard — today on-site, active multi-day events, revenue
  (all-time + this month), alerts (pending bookings, fully booked days,
  high-demand days), and the next 6 upcoming reservations.
- `/admin/bookings` — searchable table with **date and status filters**.
- `/admin/bookings/[id]` — full record with **Mark as Done** and
  **Cancel booking** actions.
- `/admin/slots` — venue × date matrix, click any open cell to close it
  (or re-open). Booked cells are read-only.

### Dynamic pricing engine ([`lib/pricing.ts`](lib/pricing.ts))
For each day in the booking range:

```
dayPrice = venue.basePrice
         + (weekend ? +25% : 0)
         + (≥3 bookings that day ? +15% : 0)
```

Then:

```
venueSubtotal = sum(dayPrices) × timeSlotMultiplier
                  // morning/afternoon = 0.45
                  // evening           = 0.55
                  // full-day          = 1.0
total         = venueSubtotal + Σ addOnsPrice
                  // catering/event-manager/valet are per-day
                  // decoration/AV/photography are flat
```

The **booking summary** panel shows the breakdown live as you change dates,
slot, or add-ons.

### AI assistant ([`lib/ai.ts`](lib/ai.ts))
Rule-based intent matcher. No external API. Resolves:

- Greetings and thanks
- Capacity-based recommendations (`"500 guests"` → fitting halls)
- Pricing questions (rate band, weekend uplift, demand surcharge)
- Type-based recs (wedding / conference / meeting / training)
- Specific venue mentions
- Multi-day questions
- Cancellation policy

## Project layout

```
app/
  layout.tsx
  globals.css
  page.tsx                              # Landing
  booking/
    page.tsx                            # Server: pulls availability
    BookingPicker.tsx                   # Client: stepper, calendar, pricing
    details/
      page.tsx                          # Server: builds breakdown
      BookingForm.tsx                   # Client: form + mock payment
  confirmation/[id]/
    page.tsx
    FlashToast.tsx                      # Fires success toast on first paint
  admin/
    layout.tsx                          # Sidebar shell
    page.tsx                            # Dashboard
    bookings/
      page.tsx                          # List
      BookingsTable.tsx                 # Filters
      [id]/page.tsx                     # Detail
      [id]/StatusActions.tsx            # Mark Done / Cancel
    slots/
      page.tsx
      SlotManager.tsx                   # Venue × date toggle grid
  api/
    bookings/route.ts                   # GET, POST
    bookings/[id]/route.ts              # GET, PATCH
    slots/route.ts                      # GET, POST
    pricing/route.ts                    # POST (live quote)
    ai/chat/route.ts                    # POST (Hala)
components/
  Logo.tsx
  Navbar.tsx
  Footer.tsx
  AdminSidebar.tsx
  Calendar.tsx                          # Dual-month range picker
  AIAssistant.tsx                       # Floating chat widget
  StatusBadge.tsx
  Toast.tsx                             # Provider + useToast()
  VenueArtwork.tsx                      # SVG artwork per venue
lib/
  types.ts                              # Booking, Venue, AddOn, Slot, etc.
  venues.ts                             # 8-venue catalog
  addons.ts                             # 6 add-ons
  store.ts                              # In-memory store + seed bookings
  pricing.ts                            # Dynamic pricing engine
  ai.ts                                 # Rule-based concierge
  dates.ts                              # Iso/range/weekend helpers
  format.ts                             # KWD/number formatters
  ids.ts                                # UUID/reference generators
```

## Brand tokens

- **Primary** `#BFA37A` (champagne gold)
- **Background** `#0B1120` (deep navy)
- **Accent** `#E5E7EB` (light gray)
- Typography: Inter

Defined in [`tailwind.config.ts`](tailwind.config.ts) and
[`app/globals.css`](app/globals.css).

## Notes

- Store is module-level (`globalThis.__MAJLIS_STORE__`) — survives between
  requests in the same Node process; resets on hot-reload of `lib/store.ts`.
  Drop in Postgres or Mongo by replacing this single file.
- Pricing is recomputed on every quote to honor the current demand curve;
  bookings persist their final price so the historical record is stable.
- Mock payment delays 950ms to feel like a real auth flow — see
  `handleSubmit` in [`app/booking/details/BookingForm.tsx`](app/booking/details/BookingForm.tsx).
