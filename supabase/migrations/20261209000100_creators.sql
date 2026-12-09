-- KOL, KOC chạy dữ liệu thật, phần cốt lõi (Owner chốt 09/12/2026; docs/open-questions.md #35).
--
-- Bỏ dữ liệu mô phỏng ở bản thật để Owner thêm mới từ đầu. Đợt này chỉ có: hồ sơ KOL, KOC (tên, loại, khán giả theo
-- thị trường, kênh, người theo dõi, mã giới thiệu, người phụ trách, trạng thái, ghi chú) và lead quy về từng người qua
-- mã giới thiệu. Booking, lịch đăng, hợp đồng, thanh toán, hiệu quả hoàn vốn làm đợt sau.
--
-- Quyền dùng lại bộ Marketing: xem khu KOL, KOC theo `marketing.view`, thêm, sửa, xóa theo `marketing.manage`.
-- Người bán (xem lead) đọc được danh sách để ghi mã giới thiệu lên lead của mình. Ghi chỉ qua hàm, không ghi thẳng.
-- Không lưu số điện thoại, tài khoản ngân hàng, giấy tờ của KOL, KOC ở đợt này.

-- ---------------------------------------------------------------------------
-- 1. Bảng
-- ---------------------------------------------------------------------------

create table public.creators (
  id uuid primary key default gen_random_uuid(),
  showroom_id uuid not null references public.showrooms (id),
  display_name text not null check (length(btrim(display_name)) between 1 and 80),
  real_name text check (real_name is null or length(real_name) <= 80),
  kind text not null default 'koc' check (kind in ('kol', 'koc', 'affiliate')),
  status text not null default 'prospect'
    check (status in ('prospect', 'negotiating', 'active', 'paused', 'ended')),
  owner_id uuid references public.profiles (id),
  -- Mã thị trường trong markets (VN, KR…); null khi chưa rõ khán giả chính.
  audience_market text check (audience_market is null or audience_market ~ '^[A-Z]{2}$'),
  lives_in text check (lives_in is null or length(lives_in) <= 100),
  topics text[] not null default '{}',
  tracking_code text not null check (tracking_code ~ '^[A-Z0-9]{3,12}$'),
  note text check (note is null or length(note) <= 1000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid,
  deleted_at timestamptz
);

-- Mã giới thiệu không trùng trong showroom (người đã xóa nhả mã ra).
create unique index creators_code_uq on public.creators (showroom_id, tracking_code) where deleted_at is null;
create index creators_showroom_idx on public.creators (showroom_id) where deleted_at is null;

create trigger creators_updated_at before update on public.creators
  for each row execute function public.set_updated_at();

create table public.creator_channels (
  id uuid primary key default gen_random_uuid(),
  showroom_id uuid not null references public.showrooms (id),
  creator_id uuid not null references public.creators (id) on delete cascade,
  platform text not null check (platform in ('tiktok', 'facebook', 'youtube', 'instagram')),
  handle text not null check (length(btrim(handle)) between 1 and 100),
  url text check (url is null or (url ~ '^https?://' and length(url) <= 500)),
  followers integer not null default 0 check (followers between 0 and 2000000000),
  sort integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  created_by uuid
);

create index creator_channels_creator_idx on public.creator_channels (creator_id);

create trigger creator_channels_updated_at before update on public.creator_channels
  for each row execute function public.set_updated_at();

-- Lead quy về KOL, KOC: khách nhắc mã giới thiệu khi gọi, nhắn tin. Giữ nguồn lead gốc (quảng cáo, tin nhắn…).
alter table public.leads add column if not exists creator_id uuid references public.creators (id);
create index if not exists leads_creator_idx on public.leads (creator_id)
  where creator_id is not null and deleted_at is null;

-- ---------------------------------------------------------------------------
-- 2. Quyền xem
-- ---------------------------------------------------------------------------

alter table public.creators enable row level security;
alter table public.creator_channels enable row level security;

create policy creators_select on public.creators for select to authenticated
  using (
    showroom_id = (select public.current_showroom_id())
    and deleted_at is null
    and ((select public.has_perm('marketing.view')) or (select public.has_perm('lead.view_own'))
         or (select public.has_perm('lead.view_all')))
  );

create policy creator_channels_select on public.creator_channels for select to authenticated
  using (
    showroom_id = (select public.current_showroom_id())
    and ((select public.has_perm('marketing.view')) or (select public.has_perm('lead.view_own'))
         or (select public.has_perm('lead.view_all')))
  );

revoke insert, update, delete on public.creators, public.creator_channels from authenticated, anon;

-- ---------------------------------------------------------------------------
-- 3. Thêm, sửa, xóa KOL, KOC
-- ---------------------------------------------------------------------------

-- p: {id?, display_name, real_name?, kind, status, owner_id?, audience_market?, lives_in?, topics?: text[],
--     tracking_code, note?, channels?: [{platform, handle, url?, followers?}]}. Có `channels` thì thay cả danh sách kênh.
create or replace function public.save_creator(p jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := public.assert_writer();
  v_showroom uuid := public.current_showroom_id();
  v_id uuid := nullif(p ->> 'id', '')::uuid;
  v_code text := upper(btrim(coalesce(p ->> 'tracking_code', '')));
  v_owner uuid := nullif(p ->> 'owner_id', '')::uuid;
  v_market text := nullif(upper(btrim(coalesce(p ->> 'audience_market', ''))), '');
  v_topics text[];
  v_ch jsonb;
  v_n int := 0;
begin
  if not public.has_perm('marketing.manage') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if v_code !~ '^[A-Z0-9]{3,12}$' then
    raise exception 'invalid code' using errcode = '22023';
  end if;
  if exists (select 1 from public.creators
             where showroom_id = v_showroom and tracking_code = v_code and deleted_at is null
               and id is distinct from v_id) then
    raise exception 'code_taken' using errcode = 'P0001';
  end if;
  if v_owner is not null and not exists (select 1 from public.profiles where id = v_owner and showroom_id = v_showroom) then
    raise exception 'invalid owner' using errcode = '22023';
  end if;
  if v_market is not null and not exists (select 1 from public.markets
                                          where showroom_id = v_showroom and country_code = v_market) then
    raise exception 'invalid market' using errcode = '22023';
  end if;
  if p ? 'topics' then
    if jsonb_typeof(p -> 'topics') <> 'array' then
      raise exception 'invalid topics' using errcode = '22023';
    end if;
    select coalesce(array_agg(btrim(t)), '{}') into v_topics
    from jsonb_array_elements_text(p -> 'topics') t where btrim(t) <> '';
    if cardinality(v_topics) > 10 or exists (select 1 from unnest(v_topics) t where length(t) > 40) then
      raise exception 'invalid topics' using errcode = '22023';
    end if;
  end if;

  if v_id is null then
    insert into public.creators (showroom_id, display_name, real_name, kind, status, owner_id, audience_market, lives_in,
                                 topics, tracking_code, note, created_by)
    values (v_showroom, btrim(p ->> 'display_name'), nullif(btrim(coalesce(p ->> 'real_name', '')), ''),
            coalesce(nullif(p ->> 'kind', ''), 'koc'), coalesce(nullif(p ->> 'status', ''), 'prospect'), v_owner, v_market,
            nullif(btrim(coalesce(p ->> 'lives_in', '')), ''), coalesce(v_topics, '{}'), v_code,
            nullif(btrim(coalesce(p ->> 'note', '')), ''), v_user)
    returning id into v_id;
  else
    update public.creators set
      display_name = btrim(p ->> 'display_name'),
      real_name = nullif(btrim(coalesce(p ->> 'real_name', '')), ''),
      kind = coalesce(nullif(p ->> 'kind', ''), kind),
      status = coalesce(nullif(p ->> 'status', ''), status),
      owner_id = v_owner,
      audience_market = v_market,
      lives_in = nullif(btrim(coalesce(p ->> 'lives_in', '')), ''),
      topics = coalesce(v_topics, topics),
      tracking_code = v_code,
      note = nullif(btrim(coalesce(p ->> 'note', '')), '')
    where id = v_id and showroom_id = v_showroom and deleted_at is null;
    if not found then
      raise exception 'creator not found' using errcode = 'P0002';
    end if;
  end if;

  if p ? 'channels' then
    if jsonb_typeof(p -> 'channels') <> 'array' or jsonb_array_length(p -> 'channels') > 6 then
      raise exception 'invalid channels' using errcode = '22023';
    end if;
    delete from public.creator_channels where creator_id = v_id;
    for v_ch in select * from jsonb_array_elements(p -> 'channels') loop
      v_n := v_n + 1;
      insert into public.creator_channels (showroom_id, creator_id, platform, handle, url, followers, sort, created_by)
      values (v_showroom, v_id, v_ch ->> 'platform', btrim(v_ch ->> 'handle'),
              nullif(btrim(coalesce(v_ch ->> 'url', '')), ''),
              coalesce(nullif(v_ch ->> 'followers', '')::int, 0), v_n, v_user);
    end loop;
  end if;

  perform public.write_audit('creator.save', 'creators', v_id::text,
    jsonb_build_object('code', v_code, 'status', coalesce(nullif(p ->> 'status', ''), 'prospect')));
  return v_id;
end;
$$;

revoke all on function public.save_creator(jsonb) from public, anon;
grant execute on function public.save_creator(jsonb) to authenticated;

-- Xóa mềm: người đó biến mất khỏi danh sách, mã giới thiệu được nhả ra; lead đã quy về người đó vẫn giữ.
create or replace function public.delete_creator(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_code text;
begin
  perform public.assert_writer();
  if not public.has_perm('marketing.manage') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  update public.creators set deleted_at = now()
  where id = p_id and showroom_id = public.current_showroom_id() and deleted_at is null
  returning tracking_code into v_code;
  if not found then
    raise exception 'creator not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('creator.delete', 'creators', p_id::text, jsonb_build_object('code', v_code));
end;
$$;

revoke all on function public.delete_creator(uuid) from public, anon;
grant execute on function public.delete_creator(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 4. Ghi mã giới thiệu lên lead
-- ---------------------------------------------------------------------------

-- Người sửa được lead (của mình hoặc mọi lead) ghi mã KOL, KOC khách nhắc; mã trống thì bỏ. Ghi sự kiện lên lead.
create or replace function public.set_lead_creator(p_lead_id uuid, p_code text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := public.assert_writer();
  v_lead public.leads;
  v_code text := upper(btrim(coalesce(p_code, '')));
  v_creator uuid;
begin
  select * into v_lead from public.leads
  where id = p_lead_id and showroom_id = public.current_showroom_id() and deleted_at is null for update;
  if not found then
    raise exception 'lead not found' using errcode = 'P0002';
  end if;
  if not (public.has_perm('lead.edit_all') or (public.has_perm('lead.edit_own') and v_lead.assigned_to = v_uid)) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if v_code <> '' then
    select id into v_creator from public.creators
    where showroom_id = v_lead.showroom_id and tracking_code = v_code and deleted_at is null;
    if v_creator is null then
      raise exception 'code_unknown' using errcode = 'P0001';
    end if;
  end if;
  if v_creator is not distinct from v_lead.creator_id then
    return;
  end if;
  update public.leads set creator_id = v_creator where id = v_lead.id;
  perform public.record_event('creator_attributed', v_lead.showroom_id, v_lead.contact_id, v_lead.id,
    jsonb_build_object('code', nullif(v_code, '')), 'user');
end;
$$;

revoke all on function public.set_lead_creator(uuid, text) from public, anon;
grant execute on function public.set_lead_creator(uuid, text) to authenticated;

-- ---------------------------------------------------------------------------
-- 5. Số lead, đơn, doanh số của từng KOL, KOC
-- ---------------------------------------------------------------------------

-- Số gộp, không có tên khách: lead quy về người đó (tổng và 30 ngày qua), đơn đã cọc trở đi (không tính nháp, hủy,
-- trả hàng, đơn đã xóa) và doanh số của các đơn đó tính như Doanh số từng sale (tiền hàng sau giảm, không gồm phí).
create or replace function public.creator_stats()
returns table (creator_id uuid, leads int, leads_30d int, orders int, revenue bigint)
language sql
stable
security definer
set search_path = ''
as $fn$
  select c.id,
         (count(distinct l.id))::int,
         (count(distinct l.id) filter (where l.created_at >= now() - interval '30 days'))::int,
         (count(distinct o.id))::int,
         coalesce(sum(o.subtotal - o.discount), 0)::bigint
  from public.creators c
  left join public.leads l on l.creator_id = c.id and l.deleted_at is null
  left join public.orders o on o.lead_id = l.id and o.deleted_at is null
    and o.status in ('deposit_paid', 'ready_to_ship', 'delivering', 'installed', 'completed')
  where c.showroom_id = public.current_showroom_id() and c.deleted_at is null
    and (public.has_perm('marketing.view') or public.has_perm('lead.view_all'))
  group by c.id;
$fn$;

revoke all on function public.creator_stats() from public, anon;
grant execute on function public.creator_stats() to authenticated;
