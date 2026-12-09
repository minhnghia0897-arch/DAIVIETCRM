-- KOL, KOC chạy dữ liệu thật (09/12/2026, anh yêu cầu): bỏ dữ liệu mô phỏng, thêm mới từ đầu, người phụ trách là
-- nhân sự đang làm trong showroom. Mục 35 của docs/open-questions.md.
--
-- Cách lưu: mỗi thao tác trên khu KOL, KOC (thêm người, đổi người phụ trách, booking, hàng mẫu, bài đăng, hợp đồng,
-- tiền trả…) là một dòng chỉ thêm trong koc_events. Màn hình dựng lại trạng thái bằng cách chạy lần lượt các thao tác
-- qua cùng hàm thuần đã kiểm thử (lib/koc/actions.ts, kocReducer). Luật nghiệp vụ (kocDenied) chạy ở server ứng dụng
-- trước khi ghi; bảng không mở cho trình duyệt: chỉ server (khóa bí mật) đọc và ghi, sau khi đã kiểm quyền người gọi.
-- Database tự kiểm lại phần chắc chắn: người làm còn hoạt động trong showroom, có quyền quản lý KOL, KOC, ghi tiền trả
-- cần quyền xác nhận thanh toán, người phụ trách là nhân sự đang hoạt động của showroom, thứ tự thao tác không bị chen.
-- Khi cần báo cáo SQL hoặc MCP đọc trực tiếp, dựng các bảng creators, creator_bookings… bằng cách chạy lại nhật ký này.

create table public.koc_events (
  id uuid primary key default gen_random_uuid(),
  showroom_id uuid not null references public.showrooms (id),
  -- Thứ tự áp thao tác (tăng dần, không sửa).
  seq bigint generated always as identity unique,
  type text not null check (type ~ '^[a-zA-Z]{3,40}$'),
  payload jsonb not null default '{}'::jsonb,
  actor_id uuid not null references public.profiles (id),
  created_at timestamptz not null default now(),
  created_by uuid
);

create index koc_events_showroom_seq_idx on public.koc_events (showroom_id, seq);

alter table public.koc_events enable row level security;
-- Không có chính sách cho người dùng đăng nhập: payload có số điện thoại của KOL, KOC, nên chỉ server đọc rồi che số
-- theo quyền trước khi gửi xuống trình duyệt.
revoke all on public.koc_events from anon, authenticated;

-- Chỉ thêm, không sửa, không xóa (kể cả bằng khóa bí mật).
create or replace function public.koc_events_immutable()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'koc_events is append-only' using errcode = '42501';
end;
$$;

create trigger koc_events_no_update before update or delete on public.koc_events
  for each row execute function public.koc_events_immutable();

-- Ghi một thao tác. p_after: số thứ tự cuối cùng server đã đọc khi kiểm luật; khác số hiện tại thì báo koc_stale để
-- server đọc lại và kiểm lại (hai người thao tác cùng lúc không chen nhau). p_audit: tóm tắt cho nhật ký kiểm toán,
-- không chứa số điện thoại.
create or replace function public.koc_append(
  p_showroom uuid,
  p_actor uuid,
  p_after bigint,
  p_type text,
  p_payload jsonb,
  p_audit jsonb default '{}'::jsonb
)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_last bigint;
  v_seq bigint;
  v_owner uuid;
begin
  if not exists (
    select 1 from public.profiles where id = p_actor and showroom_id = p_showroom and is_active
  ) then
    raise exception 'unknown actor' using errcode = '42501';
  end if;
  if not public.has_perm_for(p_actor, 'marketing.manage') then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_type = 'recordPayout' and not public.has_perm_for(p_actor, 'payment.confirm') then
    raise exception 'not allowed' using errcode = '42501';
  end if;

  if p_type in ('addCreator', 'setOwner') then
    v_owner := case p_type
      when 'addCreator' then nullif(p_payload #>> '{creator,ownerId}', '')::uuid
      else nullif(p_payload ->> 'ownerId', '')::uuid
    end;
    if v_owner is null or not exists (
      select 1 from public.profiles where id = v_owner and showroom_id = p_showroom and is_active
    ) then
      raise exception 'unknown owner' using errcode = '22023';
    end if;
  end if;

  perform pg_advisory_xact_lock(hashtext('koc_events:' || p_showroom::text));
  select coalesce(max(seq), 0) into v_last from public.koc_events where showroom_id = p_showroom;
  if v_last <> coalesce(p_after, 0) then
    raise exception 'koc_stale' using errcode = '40001';
  end if;

  insert into public.koc_events (showroom_id, type, payload, actor_id, created_by)
  values (p_showroom, p_type, coalesce(p_payload, '{}'::jsonb), p_actor, p_actor)
  returning seq into v_seq;

  insert into public.audit_logs (showroom_id, actor_type, actor_id, action, entity, entity_id, metadata)
  values (p_showroom, 'user', p_actor, 'koc.' || p_type, 'koc_events', v_seq::text,
          coalesce(p_audit, '{}'::jsonb));
  return v_seq;
end;
$$;

revoke all on function public.koc_append(uuid, uuid, bigint, text, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.koc_append(uuid, uuid, bigint, text, jsonb, jsonb) to service_role;

-- Nhật ký kiểm toán cho việc chỉ đọc mà nhạy cảm (mở tệp hợp đồng của KOL, KOC). Chỉ server gọi.
create or replace function public.koc_audit(
  p_showroom uuid,
  p_actor uuid,
  p_action text,
  p_entity_id text,
  p_metadata jsonb default '{}'::jsonb
)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.audit_logs (showroom_id, actor_type, actor_id, action, entity, entity_id, metadata)
  values (p_showroom, 'user', p_actor, p_action, 'koc', p_entity_id, coalesce(p_metadata, '{}'::jsonb));
$$;

revoke all on function public.koc_audit(uuid, uuid, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.koc_audit(uuid, uuid, text, text, jsonb) to service_role;

-- Tệp hợp đồng của KOL, KOC: bucket riêng tư, đường dẫn showroom_id/creator_id/…, tải lên bằng link ký một lần do
-- server cấp, mở bằng link ký hết hạn sau 5 phút. Không có chính sách cho người dùng đăng nhập.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('koc-contracts', 'koc-contracts', false, 10485760,
        array['application/pdf', 'image/jpeg', 'image/png',
              'application/vnd.openxmlformats-officedocument.wordprocessingml.document'])
on conflict (id) do nothing;
