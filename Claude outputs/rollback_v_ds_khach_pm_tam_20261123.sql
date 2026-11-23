-- Bản gốc của view public.v_ds_khach_pm_tam (project yxbawqhllmvrhkrlelqu) trước khi chuẩn hóa mã khách + tỉnh, 23/11/2026.
-- Chạy file này để hoàn tác.
CREATE OR REPLACE VIEW public.v_ds_khach_pm_tam AS
 WITH u AS (
         SELECT regexp_replace(TRIM(BOTH FROM "Du lieu sale tong".ma_khach), '^K([A-Z][0-9])'::text, '\1'::text) AS ma_khach,
            "Du lieu sale tong".ten_khach,
            "Du lieu sale tong".tinh,
            "Du lieu sale tong".nhom_khach_hang AS nhom,
            "Du lieu sale tong".ten_quan_ly AS ss,
            COALESCE("Du lieu sale tong".ngay, make_date("Du lieu sale tong".nam, "Du lieu sale tong".thang, 1)) AS ngay,
            "Du lieu sale tong".nam,
            "Du lieu sale tong".doanh_thu
           FROM "Du lieu sale tong"
          WHERE ("Du lieu sale tong".nam = ANY (ARRAY[2025, 2026])) AND "Du lieu sale tong".nhom_khach_hang = 'Phòng mạch'::text
        UNION ALL
         SELECT regexp_replace(TRIM(BOTH FROM "Du lieu sale thang hien tai".ma_khach), '^K([A-Z][0-9])'::text, '\1'::text) AS regexp_replace,
            "Du lieu sale thang hien tai".ten_khach,
            "Du lieu sale thang hien tai".tinh,
            "Du lieu sale thang hien tai".nhom_khach_hang,
            "Du lieu sale thang hien tai".quan_ly,
            COALESCE("Du lieu sale thang hien tai".ngay, make_date("Du lieu sale thang hien tai".nam, "Du lieu sale thang hien tai".thang, 1)) AS "coalesce",
            "Du lieu sale thang hien tai".nam,
            "Du lieu sale thang hien tai".doanh_thu
           FROM "Du lieu sale thang hien tai"
          WHERE "Du lieu sale thang hien tai".nhom_khach_hang = ANY (ARRAY['PM'::text, 'DB-PM'::text, 'U-PM'::text, 'KD-PM'::text])
        ), u2 AS (
         SELECT u.ma_khach, u.ten_khach, u.tinh, u.nhom, u.ss, u.ngay, u.nam, u.doanh_thu
           FROM u
          WHERE u.ma_khach IS NOT NULL AND u.ma_khach <> ''::text
        ), info AS (
         SELECT DISTINCT ON (u2.ma_khach) u2.ma_khach, u2.ten_khach, u2.tinh
           FROM u2
          ORDER BY u2.ma_khach, u2.ngay DESC
        ), nh AS (
         SELECT u2.ma_khach, string_agg(DISTINCT u2.nhom, ', '::text ORDER BY u2.nhom) AS nhom
           FROM u2
          GROUP BY u2.ma_khach
        ), gn AS (
         SELECT DISTINCT ON (u2.ma_khach) u2.ma_khach, u2.ss AS ss_gan_nhat, u2.ngay AS ngay_gan_nhat
           FROM u2
          WHERE u2.doanh_thu > 0::numeric
          ORDER BY u2.ma_khach, u2.ngay DESC, u2.doanh_thu DESC
        ), w AS (
         SELECT u2.ma_khach, u2.ss, sum(u2.doanh_thu) AS dt
           FROM u2
          GROUP BY u2.ma_khach, u2.ss
        ), tt AS (
         SELECT DISTINCT ON (w.ma_khach) w.ma_khach, w.ss AS ss_ty_trong,
            round(100::numeric * w.dt / NULLIF(sum(w.dt) OVER (PARTITION BY w.ma_khach), 0::numeric)) AS ty_trong_pct
           FROM w
          ORDER BY w.ma_khach, w.dt DESC
        ), dt AS (
         SELECT u2.ma_khach,
            sum(u2.doanh_thu) FILTER (WHERE u2.nam = 2025) AS dt_2025,
            sum(u2.doanh_thu) FILTER (WHERE u2.nam = 2026) AS dt_2026
           FROM u2
          GROUP BY u2.ma_khach
        )
 SELECT info.ma_khach, info.ten_khach, info.tinh, nh.nhom, gn.ss_gan_nhat, gn.ngay_gan_nhat, tt.ss_ty_trong, tt.ty_trong_pct,
        CASE
            WHEN gn.ss_gan_nhat IS DISTINCT FROM tt.ss_ty_trong THEN 'LỆCH'::text
            ELSE ''::text
        END AS lech,
    dt.dt_2025, dt.dt_2026
   FROM info
     JOIN nh USING (ma_khach)
     LEFT JOIN gn USING (ma_khach)
     LEFT JOIN tt USING (ma_khach)
     JOIN dt USING (ma_khach)
  ORDER BY gn.ss_gan_nhat, info.ma_khach;
