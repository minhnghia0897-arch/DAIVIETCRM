-- Kiểm thử KOL, KOC chạy thật (supabase/migrations/20261209000100_koc_live.sql).
-- Dữ liệu giả: Owner …0001, telesale Thảo …0003, Marketing Lan …0005; showroom Q4 4a00…0004.
begin;
create extension if not exists pgtap with schema extensions;
select plan(14);

create function pg_temp.login(uid uuid) returns void language plpgsql as $$
begin
  perform set_config('role', 'authenticated', true);
  perform set_config('request.jwt.claims', json_build_object('sub', uid, 'role', 'authenticated')::text, true);
  perform set_config('request.jwt.claim.sub', uid::text, true);
  perform set_config('request.headers', '{}', true);
  perform set_config('request.method', 'POST', true);
end;
$$;

-- Trình duyệt (người đăng nhập) không đọc, không ghi, không gọi hàm ghi.
select pg_temp.login('11111111-1111-4111-8111-000000000005');
select throws_ok($$ select count(*) from public.koc_events $$, '42501', null, 'người đăng nhập không đọc thẳng bảng');
select throws_ok($$ insert into public.koc_events (showroom_id, type, actor_id)
                    values ('4a000000-0000-4000-8000-000000000004', 'addNote', '11111111-1111-4111-8111-000000000005') $$,
  '42501', null, 'người đăng nhập không ghi thẳng bảng');
select throws_ok($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', 0, 'addNote', '{}') $$,
  '42501', null, 'người đăng nhập không gọi được hàm ghi');

-- Server (khóa bí mật).
select set_config('role', 'service_role', true);
select is(public.koc_append('4a000000-0000-4000-8000-000000000004', '11111111-1111-4111-8111-000000000005', 0,
            'addCreator', '{"creator":{"name":"Chị Mai","ownerId":"11111111-1111-4111-8111-000000000003"}}',
            '{"name":"Chị Mai"}') > 0, true,
  'Marketing thêm KOL, KOC với người phụ trách là nhân sự trong showroom');
select throws_ok($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', 0, 'addNote', '{"id":"kc-1","text":"x"}') $$,
  '40001', 'koc_stale', 'đọc cũ thì không ghi chen');
select lives_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', %s, 'addNote', '{"id":"kc-1","text":"x"}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  'đọc mới nhất thì ghi được');
select throws_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', %s, 'setOwner',
                    '{"id":"kc-1","ownerId":"99999999-9999-4999-8999-999999999999"}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  '22023', 'unknown owner', 'người phụ trách phải là nhân sự của showroom');
select throws_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', %s, 'addCreator', '{"creator":{"name":"Không ai"}}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  '22023', 'unknown owner', 'thêm KOL, KOC phải có người phụ trách');
select throws_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000003', %s, 'addNote', '{"id":"kc-1","text":"x"}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  '42501', 'not allowed', 'telesale không có quyền quản lý KOL, KOC');
select throws_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000005', %s, 'recordPayout', '{}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  '42501', 'not allowed', 'ghi tiền trả cần quyền xác nhận thanh toán');
select lives_ok(format($$ select public.koc_append('4a000000-0000-4000-8000-000000000004',
                    '11111111-1111-4111-8111-000000000001', %s, 'recordPayout', '{}') $$,
                  (select max(seq) from public.koc_events where showroom_id = '4a000000-0000-4000-8000-000000000004')),
  'Owner ghi được tiền trả');
select throws_ok($$ update public.koc_events set type = 'addNote' $$, '42501', null, 'không sửa được nhật ký');
select throws_ok($$ delete from public.koc_events $$, '42501', null, 'không xóa được nhật ký');

select set_config('role', 'postgres', true);
select is((select count(*)::int from public.audit_logs where action like 'koc.%'), 3, 'mỗi thao tác ghi nhật ký kiểm toán');

select * from finish();
rollback;
