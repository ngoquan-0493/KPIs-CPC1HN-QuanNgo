"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Card, SectionHeading } from "@/components/ui";
import type { LichSu } from "@/lib/ke-hoach-2027";
import { hoanTac } from "./actions";

const COT: Record<string, string> = { sl_tay: "SL 2027", quy_mo: "Quý bắt đầu", ma_nv: "Nhân viên", kenh: "Kênh", gia_tri: "Giá trị", ten: "Tên", nhom: "Nhóm", gia: "Giá", gop: "Gộp", sl_min: "SL tối thiểu tính phủ" };

function Dong({ n }: { n: LichSu }) {
  const router = useRouter();
  const [dang, chay] = useTransition();
  const [bao, setBao] = useState<{ loi: boolean; t: string } | null>(null);
  const laBo = n.cot === "bỏ dòng" || n.cot === "xoá dòng";
  const nhan = laBo ? (n.dong_da_bo ? "Khôi phục dòng" : null) : n.cot === "thêm dòng" || n.cot === "khôi phục" ? (n.dong_da_bo ? null : "Bỏ lại dòng") : "Hoàn tác";
  return (
    <tr className="border-t border-slate-100 align-top text-slate-700">
      <td className="whitespace-nowrap px-3 py-2 text-xs text-slate-500">
        {new Date(n.luc).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" })}
      </td>
      <td className="px-3 py-2">{n.boi}</td>
      <td className="px-3 py-2">{n.mo_ta}</td>
      <td className="px-3 py-2">
        {COT[n.cot] ? (
          <>
            {COT[n.cot]}: {n.cu ?? "trống"} → <span className="font-medium text-slate-900">{n.moi ?? "trống"}</span>
          </>
        ) : (
          <span className="font-medium text-slate-900">{n.cot === "bỏ dòng" || n.cot === "xoá dòng" ? "Bỏ dòng" : n.cot === "thêm dòng" ? "Thêm dòng" : n.cot === "khôi phục" ? "Khôi phục dòng" : n.cot}</span>
        )}
      </td>
      <td className="whitespace-nowrap px-3 py-2 text-right">
        {bao ? (
          <span className={`text-xs ${bao.loi ? "text-red-600" : "text-emerald-700"}`}>{bao.t}</span>
        ) : (
          n.hoan_tac_duoc &&
          nhan && (
            <button
              type="button"
              disabled={dang}
              onClick={() =>
                chay(async () => {
                  const r = await hoanTac(n.id);
                  setBao(r.error ? { loi: true, t: r.error } : { loi: false, t: "Đã hoàn tác" });
                  if (!r.error) router.refresh();
                })
              }
              className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
            >
              {dang ? "Đang làm" : nhan}
            </button>
          )
        )}
      </td>
    </tr>
  );
}

export default function LichSuBang({ ls, tieuDe = "Lịch sử sửa gần đây" }: { ls: LichSu[]; tieuDe?: string }) {
  return (
    <Card padding="p-0" className="overflow-hidden">
      <div className="px-5 pt-4">
        <SectionHeading title={tieuDe} description="Hoàn tác đưa giá trị về như trước lần sửa đó. Google Sheet cập nhật theo sau 1 đến 2 phút." />
      </div>
      {ls.length === 0 ? (
        <p className="px-5 pb-5 text-sm text-slate-400">Chưa có thay đổi nào.</p>
      ) : (
        <div className="max-h-[72vh] overflow-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-slate-50 text-left text-xs text-slate-500">
              <tr className="[&>th]:px-3 [&>th]:py-2 [&>th]:font-medium">
                <th>Lúc</th>
                <th>Người sửa</th>
                <th>Dòng</th>
                <th>Thay đổi</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {ls.map((n) => (
                <Dong key={n.id} n={n} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
