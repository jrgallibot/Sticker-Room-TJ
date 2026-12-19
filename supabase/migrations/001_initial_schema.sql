-- ============================================================================
-- TJ Sticktopia (STICKER ROOM) — Supabase PostgreSQL Schema & RLS Policies
-- Migration: 001_initial_schema.sql
-- Child-Safe, Private-By-Default Creative Sandbox Architecture
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Creative Explorer' check (char_length(display_name) between 1 and 32),
  avatar_sticker_id text not null default 'mochi-cat',
  stars integer not null default 20 check (stars >= 0),
  level integer not null default 1 check (level >= 1),
  onboarding_completed boolean not null default false,
  stats jsonb not null default '{"stickersPlaced":0,"roomsCreated":1,"fusionsDiscovered":0,"stickersDrawn":0,"storiesCreated":0,"challengesCompleted":0}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. themes
create table if not exists public.themes (
  id text primary key,
  name text not null,
  tagline text not null,
  description text not null,
  icon_emoji text not null,
  unlock_stars integer not null default 0 check (unlock_stars >= 0),
  defaults jsonb not null,
  backdrop_gradient jsonb not null,
  suggested_stickers text[] not null default '{}'
);

-- 3. rooms
create table if not exists public.rooms (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 64),
  theme_id text not null references public.themes(id),
  customization jsonb not null,
  thumbnail_url text,
  is_favorite boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_rooms_user_updated on public.rooms(user_id, updated_at desc);

-- 4. room_objects
create table if not exists public.room_objects (
  id text primary key,
  room_id text not null references public.rooms(id) on delete cascade,
  sticker_id text not null,
  x numeric not null,
  y numeric not null,
  width numeric not null check (width between 20 and 500),
  height numeric not null check (height between 20 and 500),
  rotation numeric not null default 0,
  scale_x numeric not null default 1,
  scale_y numeric not null default 1,
  z_index integer not null default 1,
  opacity numeric not null default 1 check (opacity between 0 and 1),
  locked boolean not null default false,
  group_id text,
  animation text not null default 'none',
  updated_at timestamptz not null default now()
);
create index if not exists idx_room_objects_room_z on public.room_objects(room_id, z_index);

-- 5. sticker_catalog
create table if not exists public.sticker_catalog (
  id text primary key,
  name text not null,
  description text not null,
  category text not null,
  rarity text not null check (rarity in ('common','uncommon','rare','epic','legendary')),
  asset_url text,
  thumbnail_url text,
  unlock_requirement jsonb,
  animation_config jsonb not null,
  interaction_config jsonb not null,
  fusion_tags text[] not null default '{}',
  theme_compatibility text[] not null default '{}'
);
create index if not exists idx_sticker_catalog_category on public.sticker_catalog(category);

-- 6. player_stickers (unlocked & custom player-drawn stickers)
create table if not exists public.player_stickers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  sticker_id text not null,
  is_custom boolean not null default false,
  custom_metadata jsonb,
  storage_path text,
  unlocked_at timestamptz not null default now(),
  unique(user_id, sticker_id)
);
create index if not exists idx_player_stickers_user on public.player_stickers(user_id);

-- 7. sticker_fusions (configurable recipes & tag rules)
create table if not exists public.sticker_fusions (
  id text primary key,
  ingredient_a text not null,
  ingredient_b text not null,
  result_sticker_id text not null references public.sticker_catalog(id),
  rule_type text not null default 'exact' check (rule_type in ('exact','tag')),
  reward_stars integer not null default 10,
  sparkle_color text not null default '#F9A8D4'
);

-- 8. fusion_discoveries
create table if not exists public.fusion_discoveries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id text not null,
  ingredient_a text not null,
  ingredient_b text not null,
  result_sticker_id text not null,
  discovered_at timestamptz not null default now(),
  unique(user_id, result_sticker_id)
);
create index if not exists idx_fusion_discoveries_user on public.fusion_discoveries(user_id);

-- 9. challenges
create table if not exists public.challenges (
  id text primary key,
  title text not null,
  description text not null,
  icon_emoji text not null,
  challenge_type text not null check (challenge_type in ('daily','mission','discovery','seasonal')),
  requirement jsonb not null,
  reward_stars integer not null default 10,
  active_date date
);

-- 10. challenge_progress
create table if not exists public.challenge_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  challenge_id text not null references public.challenges(id) on delete cascade,
  current_count integer not null default 0,
  target_count integer not null default 1,
  completed boolean not null default false,
  claimed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique(user_id, challenge_id)
);

-- 11. achievements
create table if not exists public.achievements (
  id text primary key,
  title text not null,
  description text not null,
  icon_emoji text not null,
  reward_stars integer not null default 10,
  target integer not null default 1,
  metric text not null
);

-- 12. player_achievements
create table if not exists public.player_achievements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_id text not null references public.achievements(id) on delete cascade,
  claimed boolean not null default false,
  unlocked_at timestamptz not null default now(),
  unique(user_id, achievement_id)
);

-- 13. story_scenes
create table if not exists public.story_scenes (
  id text primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  story_id text not null,
  story_title text not null,
  scene_order integer not null default 0,
  title text not null,
  narration text not null default '',
  room_id text references public.rooms(id) on delete set null,
  theme_id text not null references public.themes(id),
  transition text not null default 'sparkle',
  duration_ms integer not null default 3200,
  cues jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists idx_story_scenes_user_story on public.story_scenes(user_id, story_id, scene_order);

-- 14. player_settings
create table if not exists public.player_settings (
  user_id uuid primary key references auth.users(id) on delete cascade,
  sound_enabled boolean not null default true,
  sound_volume numeric not null default 0.65 check (sound_volume between 0 and 1),
  reduced_motion boolean not null default false,
  snap_to_grid_default boolean not null default false,
  living_stickers_enabled boolean not null default true,
  high_contrast_text boolean not null default false,
  parental_controls jsonb not null default '{"allowExport":true,"allowWebShare":true,"allowImageImport":true,"pinEnabled":false}'::jsonb,
  updated_at timestamptz not null default now()
);

-- ============================================================================
-- ROW LEVEL SECURITY (Strict Private-By-Default for Child Safety)
-- ============================================================================

alter table public.profiles enable row level security;
alter table public.themes enable row level security;
alter table public.rooms enable row level security;
alter table public.room_objects enable row level security;
alter table public.sticker_catalog enable row level security;
alter table public.player_stickers enable row level security;
alter table public.sticker_fusions enable row level security;
alter table public.fusion_discoveries enable row level security;
alter table public.challenges enable row level security;
alter table public.challenge_progress enable row level security;
alter table public.achievements enable row level security;
alter table public.player_achievements enable row level security;
alter table public.story_scenes enable row level security;
alter table public.player_settings enable row level security;

-- Public read-only catalog tables
create policy "Public read themes" on public.themes for select using (true);
create policy "Public read sticker_catalog" on public.sticker_catalog for select using (true);
create policy "Public read sticker_fusions" on public.sticker_fusions for select using (true);
create policy "Public read challenges" on public.challenges for select using (true);
create policy "Public read achievements" on public.achievements for select using (true);

-- Strict user-owned private tables
create policy "Own profile" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "Own rooms" on public.rooms for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own room objects" on public.room_objects for all
  using (exists (select 1 from public.rooms r where r.id = room_objects.room_id and r.user_id = auth.uid()))
  with check (exists (select 1 from public.rooms r where r.id = room_objects.room_id and r.user_id = auth.uid()));
create policy "Own player stickers" on public.player_stickers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own fusion discoveries" on public.fusion_discoveries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own challenge progress" on public.challenge_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own player achievements" on public.player_achievements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own story scenes" on public.story_scenes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Own player settings" on public.player_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
