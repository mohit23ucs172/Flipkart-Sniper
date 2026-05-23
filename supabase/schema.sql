create table snipes (
  id uuid default uuid_generate_v4() primary key,
  product_url text not null,
  affiliate_url text not null,
  target_price numeric(10, 2) not null,
  current_price numeric(10, 2),
  user_contact text not null,
  contact_type text default 'email' check (contact_type in ('email', 'whatsapp')),
  is_active boolean default true,
  created_at timestamptz default now(),
  triggered_at timestamptz
);

create index idx_snipes_active on snipes (is_active) where is_active = true;