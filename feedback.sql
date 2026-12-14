-- Nim's InterVerse / feedback. Adds an inbox to the existing attendance project.
begin;
create table if not exists park_private.feedback (
 id bigint generated always as identity primary key,
 created_at timestamptz not null default now(),
 player bigint not null references park_private.players(id),
 request_id uuid not null, unique(player, request_id),
 kind text not null check (kind in ('bug','idea','frustration','general')),
 area text not null check (char_length(area) between 1 and 90),
 body text not null check (char_length(body) between 1 and 2000),
 reply_ok boolean not null default false,
 status text not null default 'new' check (status in ('new','reviewing','resolved'))
);
alter table park_private.feedback enable row level security;
revoke all on park_private.feedback from public,anon,authenticated;
create index if not exists nim_feedback_player_time on park_private.feedback(player,created_at desc);
create index if not exists nim_feedback_state on park_private.feedback(status,id desc);

create or replace function public.nim_send_feedback(ticket text, request_id uuid, kind text, area text, body text, reply_ok boolean)
returns text language plpgsql security definer set search_path='' as $$
declare pid bigint; prev park_private.feedback%rowtype;
begin
 if request_id is null or kind is null or kind not in ('bug','idea','frustration','general')
    or area is null or char_length(area) not between 1 and 90 or area ~ '[[:cntrl:]]'
    or body is null or char_length(body) not between 1 and 2000 or body !~ '[^[:space:]]'
    or reply_ok is null then return 'invalid'; end if;
 select v.player into pid from park_private.visits v
 where v.token_hash=sha256(convert_to(ticket,'UTF8')) and v.seen_at>now()-interval '1 day';
 if pid is null then return 'expired'; end if;
 perform pg_advisory_xact_lock(15242001,(pid%2147483647)::int);
 select * into prev from park_private.feedback f where f.player=pid and f.request_id=$2;
 if found then
   if (prev.kind,prev.area,prev.body,prev.reply_ok) is not distinct from ($3,$4,$5,$6) then return 'sent'; end if;
   return 'invalid';
 end if;
 if (select count(*) from park_private.feedback f where f.player=pid and f.created_at>now()-interval '10 minutes')>=6 then return 'slow'; end if;
 insert into park_private.feedback(player,request_id,kind,area,body,reply_ok) values(pid,$2,$3,$4,$5,$6);
 return 'sent';
end;$$;

create or replace function public.nim_feedback_inbox(filter_kind text default '', filter_status text default '', before_id bigint default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not exists(select 1 from park_private.owner_account where uid=auth.uid()) then raise exception 'Owner only' using errcode='42501';end if;
 return jsonb_build_object('unread',(select count(*) from park_private.feedback where status='new'),
 'items',coalesce((select jsonb_agg(to_jsonb(q) order by q.id desc) from (
 select f.id,f.created_at,f.kind,f.area,f.body,f.status,case when f.reply_ok then p.email end as contact
 from park_private.feedback f join park_private.players p on p.id=f.player
 where (filter_kind='' or f.kind=filter_kind) and (filter_status='' or f.status=filter_status)
 and (before_id is null or f.id<before_id) order by f.id desc limit 21) q),'[]'::jsonb));
end;$$;

create or replace function public.nim_feedback_status(item_id bigint, next_status text)
returns boolean language plpgsql security definer set search_path='' as $$
begin
 if not exists(select 1 from park_private.owner_account where uid=auth.uid()) then raise exception 'Owner only' using errcode='42501';end if;
 if next_status is null or next_status not in ('new','reviewing','resolved') then return false; end if;
 update park_private.feedback set status=next_status where id=item_id;
 return found;
end;$$;
revoke all on function public.nim_send_feedback(text,uuid,text,text,text,boolean), public.nim_feedback_inbox(text,text,bigint), public.nim_feedback_status(bigint,text) from public,anon,authenticated;
grant execute on function public.nim_send_feedback(text,uuid,text,text,text,boolean) to anon;
grant execute on function public.nim_feedback_inbox(text,text,bigint), public.nim_feedback_status(bigint,text) to authenticated;
notify pgrst,'reload schema';
commit;
