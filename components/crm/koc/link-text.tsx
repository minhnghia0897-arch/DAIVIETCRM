// Chữ có link (ghi chú, dòng hoạt động): link http, https thành link bấm được, mở tab mới. Chỉ nhận http, https nên
// không chạy được link javascript:. Link dài tự xuống dòng thay vì tràn khung.

const LINK = /(https?:\/\/\S+)/i;
/** Dấu câu dính sau link (dấu chấm, phẩy, ngoặc đóng) không thuộc link. */
const TAIL = /[.,;:!?)\]}"']+$/;

export function LinkText({ text }: { text: string }) {
  const parts = text.split(LINK);
  return (
    <>
      {parts.map((p, i) => {
        if (i % 2 === 0) return p;
        const tail = TAIL.exec(p)?.[0] ?? "";
        const url = tail ? p.slice(0, -tail.length) : p;
        return (
          <span key={i}>
            <ExternalLink href={url}>{url}</ExternalLink>
            {tail}
          </span>
        );
      })}
    </>
  );
}

export function ExternalLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="c-link [overflow-wrap:anywhere]">
      {children}
    </a>
  );
}
