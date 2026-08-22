create table if not exists public.offers (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  kind text not null check (kind in ('student', 'referral')),
  name text not null,
  category text not null,
  benefit_label text not null,
  is_free boolean not null default false,
  is_featured boolean not null default false,
  icon_key text not null default 'tag',
  icon_tone text not null default 'default',
  title text not null,
  description text not null,
  duration_text text not null,
  conditions_text text not null,
  benefit_text text not null,
  owner_benefit_text text not null default '',
  region text not null,
  source_url text not null check (source_url ~ '^https://'),
  destination_url text check (destination_url is null or destination_url ~ '^https://'),
  destination_type text check (
    destination_type in ('official_offer', 'program_page', 'account_check', 'personalized_referral')
  ),
  status text not null check (status in ('active', 'unavailable', 'conditional', 'expired')),
  affiliate boolean not null default false,
  program_type text,
  configured boolean not null default false,
  public_promotion_allowed text not null default 'unclear' check (
    public_promotion_allowed in ('yes', 'no', 'unclear')
  ),
  verification_result text not null default 'confirmed' check (
    verification_result in ('confirmed', 'conditional', 'rejected')
  ),
  rejection_reason text,
  setup_instructions text,
  valid_until date,
  last_verified_at date not null,
  tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint valid_active_referral check (
    kind <> 'referral'
    or status <> 'active'
    or (
      affiliate = true
      and configured = true
      and destination_type = 'personalized_referral'
      and destination_url is not null
      and destination_url <> source_url
      and length(trim(owner_benefit_text)) > 0
    )
  ),
  constraint valid_unavailable_referral check (
    kind <> 'referral'
    or status <> 'unavailable'
    or (
      configured = false
      and destination_url is null
      and destination_type is null
    )
  )
);

create index if not exists offers_public_catalog_idx
  on public.offers (kind, is_published, sort_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists offers_set_updated_at on public.offers;
create trigger offers_set_updated_at
before update on public.offers
for each row execute function public.set_updated_at();

alter table public.offers enable row level security;

revoke all on table public.offers from anon, authenticated;
grant select on table public.offers to anon, authenticated;

drop policy if exists "Published current offers are publicly readable" on public.offers;
create policy "Published current offers are publicly readable"
on public.offers
for select
to anon, authenticated
using (
  is_published = true
  and status in ('active', 'unavailable', 'conditional')
  and (valid_until is null or valid_until >= current_date)
);

comment on table public.offers is
  'Public read-only catalog. Administrative writes must happen through the Supabase dashboard, migrations, or a trusted server using a secret key.';

comment on column public.offers.destination_type is
  'Only personalized_referral represents a configured monetized outbound link. Unconfigured referrals keep this column null.';

comment on column public.offers.source_url is
  'Administrative verification source. The public referral CTA must never use this URL.';
