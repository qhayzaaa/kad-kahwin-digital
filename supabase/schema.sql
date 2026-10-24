-- =========================================================
--  Kad Kahwin Digital — skema database Supabase
--  Jalankan sekali dalam Supabase: SQL Editor > New query > Run
-- =========================================================

-- ---------- RSVP ----------
create table if not exists public.rsvp (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nama        text not null check (char_length(nama) between 1 and 80),
  telefon     text check (char_length(telefon) <= 20),
  hadir       boolean not null,
  bilangan    int not null default 1 check (bilangan between 0 and 20)
);

alter table public.rsvp enable row level security;
grant insert on public.rsvp to anon;

-- Tetamu boleh HANTAR RSVP, tetapi tidak boleh BACA senarai (nombor telefon kekal peribadi).
-- Pengantin tengok senarai melalui Supabase dashboard > Table Editor.
drop policy if exists "tetamu boleh hantar rsvp" on public.rsvp;
create policy "tetamu boleh hantar rsvp"
  on public.rsvp for insert to anon
  with check (true);

-- ---------- UCAPAN ----------
create table if not exists public.ucapan (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  nama        text not null check (char_length(nama) between 1 and 60),
  mesej       text not null check (char_length(mesej) between 1 and 500)
);

alter table public.ucapan enable row level security;
grant select, insert on public.ucapan to anon;

drop policy if exists "tetamu boleh hantar ucapan" on public.ucapan;
create policy "tetamu boleh hantar ucapan"
  on public.ucapan for insert to anon
  with check (true);

drop policy if exists "semua boleh baca ucapan" on public.ucapan;
create policy "semua boleh baca ucapan"
  on public.ucapan for select to anon
  using (true);

-- ---------- Ringkasan kehadiran (untuk pengantin, jalankan bila perlu) ----------
-- select
--   count(*) filter (where hadir)      as keluarga_hadir,
--   sum(bilangan)                      as jumlah_orang,
--   count(*) filter (where not hadir)  as tidak_hadir
-- from public.rsvp;
