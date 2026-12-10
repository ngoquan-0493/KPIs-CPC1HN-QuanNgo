"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { DongBo } from "@/lib/ke-hoach-2027";
import { dongYXoa } from "./actions";

export default function TrangThaiDongBo({ db, laAsm }: { db: DongBo; laAsm: boolean }) {
  const router = useRouter();
  const [dang, chay] = useTransition();
  const [bao, setBao] = useState<string | null>(null);
  if (!db) return null;
  const luc = db.xong_luc
    ? new Date(db.xong_luc).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })
    : "chưa chạy";
  const choXoa = laAsm && !!db.loi?.includes("Đồng ý xoá");
  return (
    <div className="flex flex-col items-start gap-1 text-xs text-slate-500 sm:items-end">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${db.loi ? "bg-amber-500" : db.cho ? "bg-sky-500" : "bg-emerald-500"}`} aria-hidden />
        <span>{db.cho ? "Đang chờ chuyển sang Google Sheet" : `Khớp Google Sheet lúc ${luc}`}</span>
        <button type="button" onClick={() => chay(() => router.refresh())} className="cursor-pointer font-medium text-blue-700 hover:underline">
          {dang ? "Đang tải" : "Tải lại"}
        </button>
        {laAsm && (
          <a href={db.sheet} target="_blank" rel="noreferrer" className="font-medium text-blue-700 hover:underline">
            Mở Google Sheet
          </a>
        )}
      </div>
      {laAsm && db.loi && <p className="max-w-md text-amber-700 sm:text-right">{bao ?? db.loi}</p>}
      {choXoa && !bao && (
        <button
          type="button"
          disabled={dang}
          onClick={() =>
            chay(async () => {
              const r = await dongYXoa();
              setBao(r.error ?? "Đã nhận. Các dòng sẽ được xoá trong lần đồng bộ kế tiếp.");
            })
          }
          className="cursor-pointer rounded-lg bg-red-50 px-2.5 py-1 font-medium text-red-700 hover:bg-red-100"
        >
          Đồng ý xoá
        </button>
      )}
    </div>
  );
}
