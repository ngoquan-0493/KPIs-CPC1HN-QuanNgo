"use client";

// Canh bao khi dong KPI dang thao tac vua bi nguoi khac sua, xoa hoac doi trang thai. Dinh o dau man hinh de van thay
// khi danh sach tai lai va dong do bien mat.
export default function CanhBaoXungDot({ noiDung, onDong }: { noiDung: string; onDong: () => void }) {
  return (
    <div role="alert" className="sticky top-3 z-20 mb-4 flex items-start justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 shadow-md">
      <p>{noiDung}</p>
      <button type="button" onClick={onDong} className="shrink-0 cursor-pointer rounded-md px-2 py-0.5 font-medium hover:bg-amber-100">
        Đã hiểu
      </button>
    </div>
  );
}
