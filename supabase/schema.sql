-- Run this in the Supabase SQL Editor (Project -> SQL Editor -> New query)

create extension if not exists "pgcrypto";

create table if not exists words (
  id uuid primary key default gen_random_uuid(),
  original_word text not null,
  blended_word text not null,
  meaning text not null,
  submitted_by text,
  created_at timestamptz not null default now()
);

drop index if exists words_original_word_idx;
create unique index if not exists words_original_word_idx on words (lower(original_word));
create index if not exists words_blended_word_idx on words (lower(blended_word));

-- Row Level Security: the backend talks to Supabase with the service-role
-- key, which bypasses RLS entirely, so this just keeps the table locked
-- down against anyone who might get the anon/public key.
alter table words enable row level security;
