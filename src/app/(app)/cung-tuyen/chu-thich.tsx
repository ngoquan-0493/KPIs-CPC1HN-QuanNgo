import { MAU } from "@/lib/cung-tuyen";

export default function ChuThich({ to = false }: { to?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-600">
      {Object.values(MAU).map((m) => (
        <span key={m.ten} className="inline-flex items-center gap-1.5">
          <span aria-hidden="true" className="h-3 w-3 rounded-full" style={{ background: m.nen }} />
          {m.ten}
        </span>
      ))}
      {to && <span>Chấm to: chỉ tiêu từ 10 triệu</span>}
    </div>
  );
}
