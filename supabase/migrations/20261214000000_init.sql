-- ChoiceMyDress — schéma initial du MVP.
-- Voir docs : 05_ARCHITECTURE.md (modèle de données).
-- Chaque ligne appartient à un utilisateur ; la sécurité par ligne (RLS)
-- garantit qu'un utilisateur ne voit et ne modifie que ses propres données.

-- Paramètres (rythme d'alternance) : une ligne par utilisateur.
create table public.settings (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  cycle_start_date date not null,
  cycle_pattern text[] not null default array['ecole', 'entreprise', 'entreprise'],
  updated_at timestamptz not null default now(),
  constraint cycle_pattern_values check (
    cardinality(cycle_pattern) > 0
    and cycle_pattern <@ array['ecole', 'entreprise']
  )
);

-- Pièces.
create table public.items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  type text not null check (type in ('haut', 'bas', 'chaussures', 'veste')),
  name text not null,
  color text not null,
  level text not null check (level in ('decontracte', 'polyvalent', 'soigne')),
  photo_path text,
  basic_id text,
  archived boolean not null default false,
  created_at timestamptz not null default now()
);
create index items_user_idx on public.items (user_id);

-- Tenues (à essayer, validées, rejetées).
create table public.outfits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  top_id uuid not null references public.items (id),
  bottom_id uuid not null references public.items (id),
  shoes_id uuid not null references public.items (id),
  layer_id uuid references public.items (id),
  context text not null check (context in ('soigne', 'decontracte')),
  status text not null default 'a_essayer' check (status in ('a_essayer', 'validee', 'rejetee')),
  photo_path text,
  created_at timestamptz not null default now()
);
create index outfits_user_idx on public.outfits (user_id);
-- Une même combinaison de pièces n'existe qu'une fois par utilisateur.
create unique index outfits_unique_combo on public.outfits (
  user_id, top_id, bottom_id, shoes_id, coalesce(layer_id, '00000000-0000-0000-0000-000000000000'::uuid)
);

-- Planning : un jour par ligne. context null = pas de tenue ce jour-là (exception).
create table public.day_plans (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  date date not null,
  context text check (context in ('soigne', 'decontracte')),
  outfit_id uuid references public.outfits (id) on delete set null,
  changed boolean not null default false,
  primary key (user_id, date)
);

-- Sécurité par ligne.
alter table public.settings enable row level security;
alter table public.items enable row level security;
alter table public.outfits enable row level security;
alter table public.day_plans enable row level security;

create policy "own settings" on public.settings
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own items" on public.items
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own outfits" on public.outfits
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own day plans" on public.day_plans
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Photos : bucket privé, chaque utilisateur écrit dans son dossier <user_id>/...
insert into storage.buckets (id, name, public) values ('photos', 'photos', false)
  on conflict (id) do nothing;

create policy "own photos read" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own photos insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own photos update" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "own photos delete" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
