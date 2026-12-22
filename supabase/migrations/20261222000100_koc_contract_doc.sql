-- Tệp hợp đồng KOL, KOC nhận thêm Word đuôi .doc (bản cũ), bên cạnh PDF, ảnh JPG, PNG, Word .docx.
-- Chỉ đổi danh sách loại tệp của bucket riêng tư koc-contracts; không đụng tệp đã có.
update storage.buckets
set allowed_mime_types = array['application/pdf', 'image/jpeg', 'image/png',
                               'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
                               'application/msword']
where id = 'koc-contracts';
