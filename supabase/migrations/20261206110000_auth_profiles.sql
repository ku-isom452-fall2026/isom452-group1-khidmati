create table if not exists public.profiles (
    id uuid primary key references auth.users (id) on delete cascade,
    full_name text not null,
    phone text not null,
    area text,
    preferred_language text not null default 'English',
    role text not null default 'customer'
        check (role in ('customer', 'provider', 'admin')),
    created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

revoke all on table public.profiles from anon, authenticated;
grant select on table public.profiles to authenticated;

drop policy if exists "Users can read their own profile" on public.profiles;
create policy "Users can read their own profile"
    on public.profiles
    for select
    to authenticated
    using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
    insert into public.profiles (
        id,
        full_name,
        phone,
        area,
        preferred_language,
        role
    )
    values (
        new.id,
        coalesce(
            nullif(new.raw_user_meta_data ->> 'full_name', ''),
            nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
            'Khidmati user'
        ),
        coalesce(new.raw_user_meta_data ->> 'phone', ''),
        nullif(new.raw_user_meta_data ->> 'area', ''),
        coalesce(nullif(new.raw_user_meta_data ->> 'preferred_language', ''), 'English'),
        case
            when new.raw_user_meta_data ->> 'role' = 'provider' then 'provider'
            else 'customer'
        end
    );
    return new;
end;
$$;

revoke all on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
    after insert on auth.users
    for each row execute function public.handle_new_user();

insert into public.profiles (
    id,
    full_name,
    phone,
    area,
    preferred_language,
    role
)
select
    id,
    coalesce(
        nullif(raw_user_meta_data ->> 'full_name', ''),
        nullif(split_part(coalesce(email, ''), '@', 1), ''),
        'Khidmati user'
    ),
    coalesce(raw_user_meta_data ->> 'phone', ''),
    nullif(raw_user_meta_data ->> 'area', ''),
    coalesce(nullif(raw_user_meta_data ->> 'preferred_language', ''), 'English'),
    case
        when raw_user_meta_data ->> 'role' = 'provider' then 'provider'
        else 'customer'
    end
from auth.users
on conflict (id) do nothing;
