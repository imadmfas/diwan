-- عداد «ضيوف الديوان»: رقم واحد في جدول معزول، ودالة واحدة تزيده وتعيده. لا يمس أي جدول قائم.
create schema if not exists diwan;
revoke all on schema diwan from public, anon, authenticated;
create table diwan.counter (
  id boolean primary key default true check (id),
  n bigint not null default 0,
  since timestamptz not null default now()
);
alter table diwan.counter enable row level security;
insert into diwan.counter default values;
create function public.diwan_visit(add boolean default true) returns bigint
language plpgsql security definer set search_path = '' as $$
declare r bigint;
begin
  if add then update diwan.counter set n = n + 1 where id returning n into r;
  else select n into r from diwan.counter where id; end if;
  return r;
end $$;
revoke all on function public.diwan_visit(boolean) from public;
grant execute on function public.diwan_visit(boolean) to anon, authenticated;
-- للتراجع: drop function public.diwan_visit(boolean); drop schema diwan cascade;
