-- ─────────────────────────────────────────────────────────────────────────
-- Majlis Venues — Supabase schema
-- ─────────────────────────────────────────────────────────────────────────
-- Apply once: copy this whole file into the Supabase SQL Editor and run.
-- Re-applying is safe (every statement is idempotent).
-- ─────────────────────────────────────────────────────────────────────────

-- 1. profiles ──────────────────────────────────────────────────────────────
-- Mirrors auth.users with the extra fields we need for venue bookings.
-- A trigger below auto-creates a profile when a user signs up.

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  name        text not null default '',
  phone       text,
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.raw_user_meta_data->>'phone'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. bookings ─────────────────────────────────────────────────────────────

create table if not exists public.bookings (
  id              uuid primary key default gen_random_uuid(),
  reference       text not null unique,
  user_id         uuid references auth.users (id) on delete set null,
  name            text not null,
  phone           text not null,
  email           text,
  venue_id        text not null,
  venue_name      text not null,
  venue_type      text not null check (venue_type in ('wedding','conference','meeting','training')),
  date_start      date not null,
  date_end        date not null,
  time_slot       text not null check (time_slot in ('morning','afternoon','evening','full-day')),
  guests          integer,
  add_ons         text[] not null default '{}',
  notes           text,
  base_price      numeric(10,3) not null,
  add_ons_price   numeric(10,3) not null,
  price           numeric(10,3) not null,
  status          text not null default 'confirmed'
                  check (status in ('pending','confirmed','completed','cancelled')),
  created_at      timestamptz not null default now()
);

create index if not exists bookings_user_id_idx     on public.bookings (user_id);
create index if not exists bookings_venue_id_idx    on public.bookings (venue_id);
create index if not exists bookings_date_range_idx  on public.bookings (date_start, date_end);
create index if not exists bookings_status_idx      on public.bookings (status);

-- 3. slot_overrides ───────────────────────────────────────────────────────

create table if not exists public.slot_overrides (
  venue_id     text not null,
  date         date not null,
  is_available boolean not null,
  primary key (venue_id, date)
);

-- 4. venues catalog ───────────────────────────────────────────────────────
-- Catalog of bookable spaces. Edited via the admin dashboard or directly
-- in the Supabase Table editor.

create table if not exists public.venues (
  id                   text primary key,
  name                 text not null,
  type                 text not null check (type in ('wedding','conference','meeting','training')),
  base_price           numeric(10,3) not null,
  capacity             integer not null,
  description          text not null default '',
  highlights           text[] not null default '{}',
  image                text not null default '',
  gallery              text[] not null default '{}',
  supports_time_slots  boolean not null default true,
  display_order        integer not null default 0,
  created_at           timestamptz not null default now()
);
create index if not exists venues_type_idx on public.venues (type);

-- 5. add_ons catalog ──────────────────────────────────────────────────────

create table if not exists public.add_ons (
  id            text primary key,
  name          text not null,
  description   text not null default '',
  price         numeric(10,3) not null,
  per_day       boolean not null default false,
  display_order integer not null default 0,
  created_at    timestamptz not null default now()
);

-- ─────────────────────────────────────────────────────────────────────────
-- 4. Row-level security
-- ─────────────────────────────────────────────────────────────────────────
-- For the MVP demo we use permissive policies so the public site can read
-- the booking calendar, anonymous customers can place bookings, and the
-- admin pages (currently un-gated) can manage everything.
-- Tighten these before production — e.g. restrict updates to admins.
-- ─────────────────────────────────────────────────────────────────────────

alter table public.profiles        enable row level security;
alter table public.bookings        enable row level security;
alter table public.slot_overrides  enable row level security;
alter table public.venues          enable row level security;
alter table public.add_ons         enable row level security;

-- profiles: a user reads & updates their own row; anyone can insert (the
-- trigger above is the actual writer; this just keeps the API surface open).
drop policy if exists "profiles read own"     on public.profiles;
drop policy if exists "profiles update own"   on public.profiles;
drop policy if exists "profiles insert open"  on public.profiles;
create policy "profiles read own"
  on public.profiles for select
  using (auth.uid() = id);
create policy "profiles update own"
  on public.profiles for update
  using (auth.uid() = id);
create policy "profiles insert open"
  on public.profiles for insert
  with check (true);

-- bookings: open in all directions for the demo.
drop policy if exists "bookings select all"   on public.bookings;
drop policy if exists "bookings insert all"   on public.bookings;
drop policy if exists "bookings update all"   on public.bookings;
drop policy if exists "bookings delete all"   on public.bookings;
create policy "bookings select all" on public.bookings for select using (true);
create policy "bookings insert all" on public.bookings for insert with check (true);
create policy "bookings update all" on public.bookings for update using (true);
create policy "bookings delete all" on public.bookings for delete using (true);

-- slot_overrides: same — admin needs full control, no auth on /admin yet.
drop policy if exists "slots select all"   on public.slot_overrides;
drop policy if exists "slots insert all"   on public.slot_overrides;
drop policy if exists "slots update all"   on public.slot_overrides;
drop policy if exists "slots delete all"   on public.slot_overrides;
create policy "slots select all" on public.slot_overrides for select using (true);
create policy "slots insert all" on public.slot_overrides for insert with check (true);
create policy "slots update all" on public.slot_overrides for update using (true);
create policy "slots delete all" on public.slot_overrides for delete using (true);

-- venues + add_ons: world-readable (catalog), writable for the demo.
drop policy if exists "venues select all" on public.venues;
drop policy if exists "venues write all"  on public.venues;
create policy "venues select all" on public.venues for select using (true);
create policy "venues write all"  on public.venues for all    using (true) with check (true);

drop policy if exists "addons select all" on public.add_ons;
drop policy if exists "addons write all"  on public.add_ons;
create policy "addons select all" on public.add_ons for select using (true);
create policy "addons write all"  on public.add_ons for all    using (true) with check (true);

-- ─────────────────────────────────────────────────────────────────────────
-- 5. Seed data — six demo bookings so the dashboard isn't empty.
-- ─────────────────────────────────────────────────────────────────────────
-- Inserted with stable references so re-running the migration won't double up.

insert into public.bookings
  (reference, name, phone, venue_id, venue_name, venue_type,
   date_start, date_end, time_slot, guests, add_ons,
   base_price, add_ons_price, price, status)
values
  ('MJH-SEED01', 'Aisha & Yousef', '+96599887766',
   'al-murjan-grand', 'Al Murjan Grand Hall', 'wedding',
   current_date + 3, current_date + 5, 'full-day', 650,
   array['catering','decoration','av-setup','event-manager','valet'],
   4500, 2300, 6800, 'confirmed'),

  ('MJH-SEED02', 'Knet Innovation Summit', '+96522500900',
   'pearl-conference-centre', 'Pearl Conference Centre', 'conference',
   current_date + 1, current_date + 1, 'full-day', 480,
   array['av-setup','catering'],
   700, 600, 1300, 'confirmed'),

  ('MJH-SEED03', 'Boursa Kuwait Off-site', '+96522991100',
   'diwaniya-boardroom', 'Diwaniya Boardroom', 'meeting',
   current_date, current_date, 'morning', 14,
   array[]::text[], 54, 0, 54, 'confirmed'),

  ('MJH-SEED04', 'GUST Faculty Workshop', '+96566554433',
   'knowledge-lab-a', 'Knowledge Lab A', 'training',
   current_date, current_date + 1, 'full-day', 32,
   array['catering'],
   360, 500, 860, 'pending'),

  ('MJH-SEED05', 'Layla & Faisal', '+96599223344',
   'al-yasmin-pavilion', 'Al Yasmin Wedding Pavilion', 'wedding',
   current_date + 10, current_date + 10, 'full-day', 280,
   array['decoration','photography'],
   950, 1050, 2000, 'confirmed'),

  ('MJH-SEED06', 'Zain Telecom Town Hall', '+96522880022',
   'al-salam-auditorium', 'Al Salam Auditorium', 'conference',
   current_date + 7, current_date + 7, 'afternoon', 220,
   array['av-setup'],
   202.5, 350, 552.5, 'pending')
on conflict (reference) do nothing;

-- ─────────────────────────────────────────────────────────────────────────
-- 6. Seed venues catalog (8 venues across 4 types)
-- ─────────────────────────────────────────────────────────────────────────

insert into public.venues
  (id, name, type, base_price, capacity, description, highlights, image, gallery, supports_time_slots, display_order)
values
  ('al-murjan-grand', 'Al Murjan Grand Hall', 'wedding', 1500, 800,
   'Our flagship ballroom — gilded ceilings, a 30-metre chandelier walk, and an outdoor courtyard ideal for henna nights and grand weddings.',
   array['Seats up to 800 guests','Two-storey LED stage backdrop','Bridal suite with private entrance','Outdoor courtyard with majlis seating'],
   'murjan',
   array[
     'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1530023367847-a683933f4172?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1535139262971-c51845709a48?auto=format&fit=crop&w=1400&q=80'
   ],
   false, 1),

  ('al-yasmin-pavilion', 'Al Yasmin Wedding Pavilion', 'wedding', 950, 400,
   'An intimate pavilion with sweeping arches and warm timber detailing — perfect for engagements, milcha ceremonies, and elegant weddings.',
   array['Seats up to 400 guests','Domed glass ceiling','Dedicated valet & women''s entrance','Curated florist preferred-partner list'],
   'yasmin',
   array[
     'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=80'
   ],
   false, 2),

  ('pearl-conference-centre', 'Pearl Conference Centre', 'conference', 700, 600,
   'A 600-seat tiered auditorium engineered for keynote events, product launches, and full-day conferences.',
   array['Tiered theatre seating','Dual-feed HD projection & live-stream','Speaker green room and rehearsal stage','On-site media production team'],
   'pearl',
   array[
     'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 3),

  ('al-salam-auditorium', 'Al Salam Auditorium', 'conference', 450, 300,
   'A flexible 300-seat hall with retractable seating, ideal for symposiums, panels, and government briefings.',
   array['Retractable theatre seating','Simultaneous translation booth','Adjacent breakout foyer','ADA accessible throughout'],
   'salam',
   array[
     'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 4),

  ('diwaniya-boardroom', 'Diwaniya Boardroom', 'meeting', 120, 20,
   'Executive boardroom in deep walnut and brushed brass — a confidential setting for senior leadership and family-business meetings.',
   array['Seats up to 20 around an oval table','Soundproofed with private lounge','55" interactive display','Bonded butler service'],
   'diwaniya',
   array[
     'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1556761175-5973dc0f32e7?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 5),

  ('falcon-suite', 'Falcon Suite', 'meeting', 90, 12,
   'Compact corner suite with floor-to-ceiling glass overlooking Kuwait Bay — bookable by the half-day.',
   array['Seats 12 in U-shape or boardroom','Wireless conferencing & 4K display','Dedicated tea & arabic coffee service','Quiet phone booth adjacent'],
   'falcon',
   array[
     'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 6),

  ('knowledge-lab-a', 'Knowledge Lab A', 'training', 180, 40,
   'A 40-seat training studio with cluster tables, whiteboards on every wall, and modular furniture for workshops.',
   array['Modular cluster seating (5 tables of 8)','Whiteboard surfaces on every wall','Dedicated facilitator station','All-day refreshment package'],
   'lab-a',
   array[
     'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1531545514256-b1400bc00f31?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 7),

  ('knowledge-lab-b', 'Knowledge Lab B', 'training', 130, 25,
   'Quieter sister-studio for hands-on classes, certifications, and small executive training programmes.',
   array['Seats 25 classroom-style','Loanable laptops on request','Flip-chart and post-it kit included','Adjacent breakout for group work'],
   'lab-b',
   array[
     'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1543269865-cbf427effbad?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1400&q=80',
     'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1400&q=80'
   ],
   true, 8)
on conflict (id) do update set
  name = excluded.name,
  type = excluded.type,
  base_price = excluded.base_price,
  capacity = excluded.capacity,
  description = excluded.description,
  highlights = excluded.highlights,
  image = excluded.image,
  gallery = excluded.gallery,
  supports_time_slots = excluded.supports_time_slots,
  display_order = excluded.display_order;

-- ─────────────────────────────────────────────────────────────────────────
-- 7. Seed add-ons catalog
-- ─────────────────────────────────────────────────────────────────────────

insert into public.add_ons
  (id, name, description, price, per_day, display_order)
values
  ('catering',      'Premium Catering',
   'Mixed-platter buffet from our partner kitchen — Levantine, Khaleeji, and continental.',
   250, true, 1),
  ('decoration',    'Floral & Decoration',
   'Champagne-and-rose theme with stage florals, aisle runners, and table centrepieces.',
   600, false, 2),
  ('av-setup',      'AV & Stage Setup',
   'Line-array sound system, lighting design, and a 2-camera live-relay rig.',
   350, false, 3),
  ('event-manager', 'On-site Event Manager',
   'A senior coordinator managing run-of-show, vendors, and your VIP guests.',
   200, true, 4),
  ('photography',   'Photography & Videography',
   'Two photographers, one videographer, edited highlight reel within 14 days.',
   450, false, 5),
  ('valet',         'Valet Parking',
   'Six valets in Majlis livery, with covered guest drop-off.',
   150, true, 6)
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  per_day = excluded.per_day,
  display_order = excluded.display_order;
