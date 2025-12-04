create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text not null,
  isbn text not null unique,
  publication_date date,
  status text not null check (status in ('available','borrowed')) default 'available',
  metadata jsonb,
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.borrowers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text,
  membership_status text not null check (membership_status in ('active','inactive')) default 'active',
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('admin','user')) default 'user',
  borrower_id uuid references public.borrowers(id) on delete set null,
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books(id) on delete cascade,
  borrower_id uuid not null references public.borrowers(id) on delete cascade,
  checkout_date date not null,
  due_date date not null,
  return_date date,
  status text not null check (status in ('open','returned','overdue')) default 'open',
  inserted_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists idx_transactions_book on public.transactions(book_id);
create index if not exists idx_transactions_borrower on public.transactions(borrower_id);

alter table public.books enable row level security;
alter table public.borrowers enable row level security;
alter table public.transactions enable row level security;
alter table public.profiles enable row level security;

create policy if not exists "read books" on public.books for select to authenticated using (true);
create policy if not exists "manage books admin" on public.books for all to authenticated using (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Allow borrowers to set book status to 'borrowed' when they create a transaction for that book
create policy if not exists "borrow book self" on public.books for update to authenticated using (
  exists (
    select 1 from public.profiles p
    join public.transactions t on t.borrower_id = p.borrower_id
    where p.id = auth.uid() and t.book_id = books.id
  )
) with check (status = 'borrowed');

-- Allow borrowers to set book status to 'available' when returning their transaction
create policy if not exists "return book self" on public.books for update to authenticated using (
  exists (
    select 1 from public.profiles p
    join public.transactions t on t.borrower_id = p.borrower_id
    where p.id = auth.uid() and t.book_id = books.id
  )
) with check (status = 'available');

create policy if not exists "read borrowers" on public.borrowers for select to authenticated using (true);
create policy if not exists "manage borrowers admin" on public.borrowers for all to authenticated using (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
) with check (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

create policy if not exists "read transactions" on public.transactions for select to authenticated using (true);
create policy if not exists "insert transactions" on public.transactions for insert to authenticated with check (true);
create policy if not exists "update transactions admin" on public.transactions for update to authenticated using (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin')
);

-- Allow borrowers to update their own transactions (e.g., set return_date/status)
create policy if not exists "update transactions self" on public.transactions for update to authenticated using (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.borrower_id = transactions.borrower_id)
) with check (
  exists(select 1 from public.profiles p where p.id = auth.uid() and p.borrower_id = transactions.borrower_id)
);

create policy if not exists "read profiles self" on public.profiles for select using (id = auth.uid());

create or replace function public.mark_overdue(today date)
returns void language plpgsql as $$
begin
  update public.transactions
    set status = 'overdue'
    where status = 'open' and due_date < today;
end;
$$;
