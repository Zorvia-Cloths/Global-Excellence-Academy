-- ================================
-- GLOBAL EXCELLENCE ACADEMY
-- SUPABASE SETUP
-- ================================

-- 1. ADMINS
create table if not exists public.admins (
    email text primary key
);

alter table public.admins enable row level security;

insert into public.admins (email)
values ('zainibrahim33789012@example.com')
on conflict do nothing;


-- 2. ENQUIRIES
create table if not exists public.enquiries (
    id uuid primary key default gen_random_uuid(),
    full_name text not null,
    phone_number text,
    email text,
    interested_course text,
    message text,
    page_source text,
    created_at timestamptz default now()
);

alter table public.enquiries enable row level security;

drop policy if exists "Public insert enquiries" on public.enquiries;
drop policy if exists "Admin read enquiries" on public.enquiries;
drop policy if exists "Admin delete enquiries" on public.enquiries;

create policy "Public insert enquiries"
on public.enquiries for insert
to anon
with check (true);

create policy "Admin read enquiries"
on public.enquiries for select
to authenticated
using (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
);

create policy "Admin delete enquiries"
on public.enquiries for delete
to authenticated
using (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
);


-- 3. FEE STRUCTURE (= COURSES)
create table if not exists public.fee_structure (
    id uuid primary key default gen_random_uuid(),
    category text not null check (category in ('school','computer')),
    course_name text not null,
    duration text,
    admission_fee numeric(10,2),
    monthly_fee numeric(10,2),
    description text,
    image_url text,
    rating numeric(2,1) default 4.5,
    display_order int default 0,
    created_at timestamptz default now()
);

-- If this table already existed before (older setup), add the new card fields:
alter table public.fee_structure add column if not exists description text;
alter table public.fee_structure add column if not exists image_url text;
alter table public.fee_structure add column if not exists rating numeric(2,1) default 4.5;

alter table public.fee_structure enable row level security;

drop policy if exists "Public read fees" on public.fee_structure;
drop policy if exists "Admin manage fees" on public.fee_structure;

create policy "Public read fees"
on public.fee_structure for select
to anon
using (true);

create policy "Admin manage fees"
on public.fee_structure for all
to authenticated
using (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
)
with check (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
);


-- 4. SITE CONTENT
create table if not exists public.site_content (
    key text primary key,
    value text,
    updated_at timestamptz default now()
);

alter table public.site_content enable row level security;

drop policy if exists "Public read content" on public.site_content;
drop policy if exists "Admin manage content" on public.site_content;

create policy "Public read content"
on public.site_content for select
to anon
using (true);

create policy "Admin manage content"
on public.site_content for all
to authenticated
using (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
)
with check (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
);


-- 5. TEACHERS
create table if not exists public.teachers (
    id uuid primary key default gen_random_uuid(),
    is_principal boolean default false,
    name text not null,
    subject text,
    description text,
    experience text,
    qualifications text,
    image_url text,
    display_order int default 0,
    created_at timestamptz default now()
);

alter table public.teachers enable row level security;

drop policy if exists "Public read teachers" on public.teachers;
drop policy if exists "Admin manage teachers" on public.teachers;

create policy "Public read teachers"
on public.teachers for select
to anon
using (true);

create policy "Admin manage teachers"
on public.teachers for all
to authenticated
using (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
)
with check (
    exists (
        select 1 from public.admins
        where email = auth.jwt() ->> 'email'
    )
);


-- ================================
-- DONE
-- ================================