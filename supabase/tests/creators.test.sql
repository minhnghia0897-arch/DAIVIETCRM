-- Kiểm thử KOL, KOC thật (supabase/migrations/20261209000100_creators.sql). Chạy: pnpm test:rls
-- Dữ liệu giả: Owner …0001, sale admin …0002 (marketing.view, không có marketing.manage), Thảo …0003 và An …0004
-- (telesale), Lan Marketing …0005 (marketing.view, marketing.manage). Lead …0001 do Thảo giữ.
begin;
create extension if not exists pgtap with schema extensions;
select plan(22);

create function pg_temp.login(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', uid::text, true);
  perform set_config('request.headers', '{}', true);
  perform set_config('request.method', 'POST', true);
end;
$$;

create function pg_temp.as_service() returns void language plpgsql as $$
begin
  perform set_config('role', 'postgres', true);
  perform set_config('request.jwt.claims', '', true);
end;
$$;

create temp table t (k text primary key, v uuid);
grant all on t to authenticated;

-- 1. Marketing thêm KOL, KOC kèm hai kênh
select pg_temp.login('11111111-1111-4111-8111-000000000005');
insert into t select 'c', public.save_creator(jsonb_build_object(
  'display_name', 'Hằng Ansan', 'kind', 'koc', 'status', 'active', 'audience_market', 'KR',
  'owner_id', '11111111-1111-4111-8111-000000000005', 'tracking_code', 'hang01', 'topics', jsonb_build_array('Đời sống Hàn'),
  'channels', jsonb_build_array(
    jsonb_build_object('platform', 'tiktok', 'handle', '@hang.ansan', 'url', 'https://tiktok.com/@hang.ansan', 'followers', 48200),
    jsonb_build_object('platform', 'facebook', 'handle', 'Hằng Ansan', 'followers', 12000))));
select isnt((select v from t where k = 'c'), null, 'marketing thêm được KOL, KOC');
select is((select tracking_code from public.creators where id = (select v from t where k = 'c')), 'HANG01',
  'mã giới thiệu lưu chữ in hoa');
select is((select count(*)::int from public.creator_channels where creator_id = (select v from t where k = 'c')), 2,
  'lưu đủ hai kênh');

-- 2. Mã trùng, mã sai, thị trường sai đều bị chặn
select throws_ok(
  $$select public.save_creator('{"display_name":"Người khác","tracking_code":"HANG01"}')$$,
  'P0001', 'code_taken', 'mã đã có người dùng thì không thêm được');
select throws_ok(
  $$select public.save_creator('{"display_name":"Người khác","tracking_code":"A!"}')$$,
  '22023', null, 'mã sai dạng bị chặn');
select throws_ok(
  $$select public.save_creator('{"display_name":"Người khác","tracking_code":"KHAC01","audience_market":"ZZ"}')$$,
  '22023', null, 'thị trường không có trong Cài đặt bị chặn');

-- 3. Sửa: đổi trạng thái, thay danh sách kênh
select lives_ok(
  format($$select public.save_creator(jsonb_build_object('id', %L, 'display_name', 'Hằng Ansan', 'status', 'paused',
    'tracking_code', 'HANG01', 'channels', '[]'::jsonb))$$, (select v from t where k = 'c')),
  'marketing sửa được');
select is((select count(*)::int from public.creator_channels where creator_id = (select v from t where k = 'c')), 0,
  'gửi danh sách kênh rỗng thì xóa hết kênh');

-- 4. Sale admin chỉ xem, không thêm được; ghi thẳng vào bảng bị chặn
select pg_temp.login('11111111-1111-4111-8111-000000000002');
select is((select count(*)::int from public.creators), 1, 'sale admin xem được danh sách');
select throws_ok(
  $$select public.save_creator('{"display_name":"Thử","tracking_code":"THU001"}')$$,
  '42501', null, 'sale admin không có marketing.manage thì không thêm được');
select throws_ok(
  $$insert into public.creators (showroom_id, display_name, tracking_code)
    values ('4a000000-0000-4000-8000-000000000004', 'Ghi thẳng', 'GHI001')$$,
  '42501', null, 'không ghi thẳng vào bảng creators');

-- 5. Telesale đọc được để ghi mã lên lead mình giữ
select pg_temp.login('11111111-1111-4111-8111-000000000003');
select is((select count(*)::int from public.creators), 1, 'telesale đọc được danh sách để ghi mã');
select lives_ok(
  $$select public.set_lead_creator('33333333-3333-4333-8333-000000000001', ' hang01 ')$$,
  'Thảo ghi mã lên lead mình giữ');
select is((select creator_id from public.leads where id = '33333333-3333-4333-8333-000000000001'),
  (select v from t where k = 'c'), 'lead được quy về KOL, KOC');
select throws_ok(
  $$select public.set_lead_creator('33333333-3333-4333-8333-000000000001', 'KHONGCO')$$,
  'P0001', 'code_unknown', 'mã chưa có ai dùng thì báo');

select pg_temp.login('11111111-1111-4111-8111-000000000004');
select throws_ok(
  $$select public.set_lead_creator('33333333-3333-4333-8333-000000000001', 'HANG01')$$,
  '42501', null, 'An không ghi được mã lên lead của Thảo');
select is((select count(*)::int from public.creator_stats()), 0, 'telesale không xem số gộp của KOL, KOC');

-- 6. Số gộp: một lead; đơn đã cọc của lead đó tính vào đơn và doanh số (tiền hàng sau giảm)
select pg_temp.as_service();
select is((select payload from public.events where lead_id = '33333333-3333-4333-8333-000000000001'
           and type = 'creator_attributed' order by occurred_at desc limit 1), '{"code": "HANG01"}'::jsonb,
  'sự kiện trên lead chỉ ghi mã');
with x as (
  insert into public.orders (showroom_id, code, lead_id, buyer_contact_id, recipient_contact_id, ship_province,
                             subtotal, discount, delivery_fee, total, status, seller_id)
  values ('4a000000-0000-4000-8000-000000000004', 'K-0001', '33333333-3333-4333-8333-000000000001',
          '22222222-2222-4222-8222-000000000001', '22222222-2222-4222-8222-000000000002', 'Nghệ An', 40000000,
          2000000, 500000, 38500000, 'confirmed', '11111111-1111-4111-8111-000000000003')
  returning id)
insert into t select 'o', id from x;
update public.orders set status = 'deposit_paid' where id = (select v from t where k = 'o');

select pg_temp.login('11111111-1111-4111-8111-000000000005');
select results_eq(
  $$select leads, orders, revenue from public.creator_stats()$$,
  $$values (1, 1, 38000000::bigint)$$,
  'một lead, một đơn đã cọc, doanh số 38 triệu');

-- 7. Đơn bị xóa không còn tính; xóa KOL, KOC thì nhả mã, lead giữ nguyên
select pg_temp.login('11111111-1111-4111-8111-000000000001');
select public.delete_order((select v from t where k = 'o'), 'Đơn chạy thử');
select pg_temp.login('11111111-1111-4111-8111-000000000005');
select results_eq($$select orders, revenue from public.creator_stats()$$, $$values (0, 0::bigint)$$,
  'đơn đã xóa không tính');
select public.delete_creator((select v from t where k = 'c'));
select is((select count(*)::int from public.creators), 0, 'đã xóa thì biến mất khỏi danh sách');
select lives_ok($$select public.save_creator('{"display_name":"Hằng mới","tracking_code":"HANG01"}')$$,
  'mã của người đã xóa dùng lại được');

select * from finish();
rollback;
