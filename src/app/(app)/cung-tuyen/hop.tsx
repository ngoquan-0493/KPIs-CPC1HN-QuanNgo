"use client";

import { useEffect, useRef } from "react";

/** Hop thoai dung the <dialog> cua trinh duyet: phim Esc hoac bam ra ngoai de dong. */
export default function Hop({ ten, onDong, rong = "max-w-lg", children }: { ten: string; onDong: () => void; rong?: string; children: React.ReactNode }) {
  const o = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = o.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog ref={o} aria-label={ten} onCancel={onDong} onClick={(e) => e.target === o.current && onDong()} className={`m-auto w-[calc(100%-2rem)] ${rong} rounded-2xl bg-white p-0 shadow-xl backdrop:bg-slate-900/40`}>
      <div className="p-5">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h3 className="text-base font-semibold text-slate-900">{ten}</h3>
          <button type="button" onClick={onDong} className="cursor-pointer rounded-lg px-2.5 py-1 text-sm font-medium text-slate-600 hover:bg-slate-100">
            Đóng
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
