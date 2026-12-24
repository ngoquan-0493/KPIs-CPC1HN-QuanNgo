-- Nap file "BC Thau PS" tu trang Thau tren web (Supabase Singapore yxbawqhllmvrhkrlelqu).
-- Chay 1 lan. Chua dung toi du lieu dang co: du lieu chi thay khi ASM bam xac nhan tren web.
begin;

alter table public.kh27_trang_thai add column if not exists thau_web smallint not null default 0;
comment on column public.kh27_trang_thai.thau_web is '0: binh thuong; 1: vua nap file thau tren web, cho ghi ra trang Thau con hieu luc tren Google Sheet; 2: da ghi, cho lan dong bo ke tiep nhan md5 moi';

-- View: them cot khach thuoc Ke hoach 2027 cua nhom ASM
do $m$
declare d text := pg_get_viewdef('public.v_thau_chi_tiet'::regclass); g text;
begin
 g := regexp_replace(d, 'ct\.ngay_bao_cao\s+FROM', 'ct.ngay_bao_cao, (exists (select 1 from public.kh27_khach_hang kk where kk.ma = h.ma_khach)) as thuoc_nhom_toi FROM');
 if g = d then raise exception 'v_thau_chi_tiet: khong tim thay vi tri chen cot'; end if;
 execute 'create or replace view public.v_thau_chi_tiet as ' || g;
end $m$;

-- Dashboard: mac dinh bo HD het han khoi tong; p_asm = khach trong Ke hoach 2027; tim duoc ca san pham
do $m$
declare g text := pg_get_functiondef('public.get_thau_dashboard'::regproc);
begin
 g := replace(g, '(p_tt is null or v.trang_thai_hd = p_tt)',
  '(case when p_tt is null then coalesce(v.trang_thai_hd,'''') <> ''Hết hiệu lực'' when p_tt = ''tat_ca'' then true else v.trang_thai_hd = p_tt end)');
 g := replace(g, '(not p_asm or v.thuoc_nhom_asm = true)', '(not p_asm or v.thuoc_nhom_toi)');
 g := replace(g, 'v.so_hd ilike ''%'' || p_q || ''%'')', 'v.so_hd ilike ''%'' || p_q || ''%'' or
           v.ma_hang ilike ''%'' || p_q || ''%'' or
           v.ten_mat_hang ilike ''%'' || p_q || ''%'' or
           v.ten_chuan ilike ''%'' || p_q || ''%'')');
 if position('tat_ca' in g)=0 or position('thuoc_nhom_toi' in g)=0 or position('v.ma_hang ilike' in g)=0 then raise exception 'get_thau_dashboard: thay the khong khop'; end if;
 execute g;
end $m$;

-- Dong bo Sheet: vua nap tu web thi khong lay nguoc danh sach thau cu tu Sheet
do $m$
declare f text := pg_get_functiondef('public.kh27_dong_bo'::regproc); g text;
begin
 g := replace(f, ' if m is distinct from st.md5_thau and jsonb_array_length(p->13)>0 then',
 ' if st.thau_web=1 then null; -- file thau vua nap tren web, cho ghi ra Sheet
 elsif st.thau_web=2 then update kh27_trang_thai set md5_thau=m, thau_web=0 where id=1;
 elsif m is distinct from st.md5_thau and jsonb_array_length(p->13)>0 then');
 if g = f then raise exception 'kh27_dong_bo: thay the khong khop'; end if;
 execute g;
end $m$;

-- Dong ghi nguon tren Sheet lay theo lan nap moi nhat
do $m$
declare f text := pg_get_functiondef('public.kh27_thau_sheet'::regproc); g text;
begin
 g := replace(f, '''Nguồn: 2026.BC_Thầu_PS_2026.12_version_1.xlsx, sheet "Chi tiet 3.12". Chỉ gồm',
  '''Nguồn: ''||coalesce((select l.ten_file||'', báo cáo ngày ''||to_char(l.ngay_bao_cao,''DD/MM/YYYY'') from thau_lich_su_import l order by l.id desc limit 1),'''')||''. Chỉ gồm');
 if g = f then raise exception 'kh27_thau_sheet: thay the khong khop'; end if;
 execute g;
end $m$;

create or replace function public.kh27_thau_can_ghi() returns jsonb language sql stable security definer set search_path to 'public' as $$
 select case when thau_web=1 then kh27_thau_sheet() end from kh27_trang_thai where id=1 $$;
create or replace function public.kh27_thau_da_ghi() returns void language sql security definer set search_path to 'public' as $$
 update kh27_trang_thai set thau_web=2, db_doi_luc=clock_timestamp()+interval '1 second' where id=1 and thau_web=1 $$;
revoke all on function public.kh27_thau_can_ghi() from public, anon, authenticated;
revoke all on function public.kh27_thau_da_ghi() from public, anon, authenticated;
grant execute on function public.kh27_thau_can_ghi() to service_role;
grant execute on function public.kh27_thau_da_ghi() to service_role;

-- Nap file thau. p_thu=true: chay that roi tu hoan tac, dung de xem truoc.
create or replace function public.thau_nap_bao_cao(p jsonb, p_kh27 boolean, p_thu boolean default true)
returns jsonb language plpgsql security definer set search_path to 'public','pg_temp' as $function$
declare
 v_ngay date := (p->>'ngay')::date; v_ten text := left(coalesce(p->>'ten_file','file Excel'),200);
 n_hd int := jsonb_array_length(p->'hd'); n_ct int := jsonb_array_length(p->'ct');
 kq jsonb; cu jsonb; moi jsonb; k1 jsonb; k2 jsonb; thieu jsonb; v_ma jsonb;
begin
 if coalesce(my_position(),'')<>'ASM' then return jsonb_build_object('error','Chỉ ASM được cập nhật báo cáo thầu'); end if;
 if v_ngay is null or v_ngay < date '2026-08-01' or v_ngay > current_date + 1 then return jsonb_build_object('error','Ngày báo cáo không hợp lệ'); end if;
 if coalesce(n_hd,0)<50 or coalesce(n_ct,0)<200 then return jsonb_build_object('error','File chỉ có '||coalesce(n_ct,0)||' dòng, quá ít so với một báo cáo thầu. Chưa thay dữ liệu.'); end if;
 perform 1 from kh27_trang_thai where id=1 for update;

 select jsonb_build_object('so_dong',count(*),'so_hd',count(distinct ct.hop_dong_id),'so_khach',count(distinct h.ma_khach),'trung',coalesce(sum(ct.gia_tri_ke_hoach),0),'thuc_hien',coalesce(sum(ct.gia_tri_thuc_hien),0),'con_lai',coalesce(sum(ct.gia_tri_con_lai),0),'ngay',max(ct.ngay_bao_cao))
  into cu from thau_chi_tiet ct join thau_hop_dong h on h.id=ct.hop_dong_id;
 if p_kh27 then select jsonb_build_object('so_dong',count(*),'con_lai',coalesce(sum(sl_cl*gia),0),'muc_tieu',(select sum(md) from v_kh27)) into k1 from kh27_thau; end if;

 begin
  create temp table _hd on commit drop as
   select (o-1)::int i, j->>0 so_hd, j->>1 so_hd_goc, j->>2 ma_khach, j->>3 ma_khach_goc, j->>4 ten_khach, j->>5 tinh, j->>6 mien, (j->>7)::date tu, (j->>8)::date den
   from jsonb_array_elements(p->'hd') with ordinality q(j,o);
  -- Giu nguyen nguoi phu trach da gan tay
  insert into thau_hop_dong(so_hd,so_hd_goc,ma_khach,ma_khach_goc,ten_khach,tinh,mien,ngay_bat_dau,ngay_het_hieu_luc,loai_hd,ngay_bao_cao,ten_file_nguon)
   select so_hd,so_hd_goc,ma_khach,ma_khach_goc,ten_khach,tinh,mien,tu,den,split_part(so_hd,'-',1),v_ngay,v_ten from _hd
   on conflict (so_hd,ma_khach) do update set so_hd_goc=excluded.so_hd_goc, ma_khach_goc=excluded.ma_khach_goc, ten_khach=excluded.ten_khach, tinh=excluded.tinh, mien=excluded.mien,
    ngay_bat_dau=excluded.ngay_bat_dau, ngay_het_hieu_luc=excluded.ngay_het_hieu_luc, loai_hd=excluded.loai_hd, ngay_bao_cao=excluded.ngay_bao_cao, ten_file_nguon=excluded.ten_file_nguon, updated_at=now();
  delete from thau_chi_tiet where true;
  delete from thau_hop_dong h where not exists(select 1 from _hd x where x.so_hd=h.so_hd and x.ma_khach=h.ma_khach);
  insert into thau_chi_tiet(hop_dong_id,ma_hang,ten_mat_hang,ma_chuan,ten_chuan,nhom_phu_trach,nhom_sp,la_sptt,gia_ban_ke_hoach,so_luong_ke_hoach,so_luong_thuc_hien,so_luong_con_lai,dieu_kien,so_luong_vuot_thau,so_luong_dieu_chuyen_tang,so_luong_dieu_chuyen_giam,so_luong_ke_hoach_thuc,ngay_bao_cao)
   select h.id, j->>1, j->>2, d.ma_chuan, d.ten_chuan, j->>3, j->>4, exists(select 1 from danh_sach_san_pham_trong_tam s where s.ma_chuan=d.ma_chuan),
    (j->>5)::numeric,(j->>6)::numeric,(j->>7)::numeric,(j->>8)::numeric,(j->>9)::numeric,(j->>10)::numeric,(j->>11)::numeric,(j->>12)::numeric,(j->>13)::numeric,v_ngay
   from jsonb_array_elements(p->'ct') j join _hd x on x.i=(j->>0)::int join thau_hop_dong h on h.so_hd=x.so_hd and h.ma_khach=x.ma_khach
   left join danh_muc_chuan_hoa_san_pham d on d.ma_hang=j->>1;

  select jsonb_build_object('so_dong',count(*),'so_hd',count(distinct ct.hop_dong_id),'so_khach',count(distinct h.ma_khach),'trung',coalesce(sum(ct.gia_tri_ke_hoach),0),'thuc_hien',coalesce(sum(ct.gia_tri_thuc_hien),0),'con_lai',coalesce(sum(ct.gia_tri_con_lai),0),'ngay',v_ngay,
    'het_han_hd',count(distinct ct.hop_dong_id) filter(where h.ngay_het_hieu_luc<current_date),'het_han_con',coalesce(sum(ct.gia_tri_con_lai) filter(where h.ngay_het_hieu_luc<current_date),0),
    'nhom_hd',count(distinct ct.hop_dong_id) filter(where k.ma is not null and h.ngay_het_hieu_luc>=current_date),'nhom_khach',count(distinct h.ma_khach) filter(where k.ma is not null and h.ngay_het_hieu_luc>=current_date),'nhom_con',coalesce(sum(ct.gia_tri_con_lai) filter(where k.ma is not null and h.ngay_het_hieu_luc>=current_date),0))
   into moi from thau_chi_tiet ct join thau_hop_dong h on h.id=ct.hop_dong_id left join kh27_khach_hang k on k.ma=h.ma_khach;
  if (moi->>'so_dong')::int <> n_ct then raise exception 'Nạp được % dòng, file có % dòng', moi->>'so_dong', n_ct; end if;
  select coalesce(jsonb_agg(jsonb_build_object('ma',ma_hang,'ten',ten,'n',n) order by n desc, ma_hang),'[]') into v_ma from (select ma_hang,max(ten_mat_hang) ten,count(*) n from thau_chi_tiet where ma_chuan is null group by 1) q;

  if p_kh27 then
   create temp table _cu on commit drop as select distinct on (upper(so_hd),ma_khach,ma_sp) upper(so_hd) so_hd,ma_khach,ma_sp,ghep from kh27_thau order by 1,2,3,4;
   delete from kh27_thau where true;
   insert into kh27_thau(so_hd,nhom_pt,tu_ngay,den_ngay,ma_khach,ma_sp,gia,sl_trung,sl_th,sl_cl,ghep,tinh_kh)
    select h.so_hd,ct.nhom_phu_trach,h.ngay_bat_dau,h.ngay_het_hieu_luc,h.ma_khach,m.ma_sp,ct.gia_ban_ke_hoach,ct.so_luong_ke_hoach,ct.so_luong_thuc_hien,ct.so_luong_con_lai,
     coalesce(c.ghep,case when h.so_hd ~ '^(NT|KD)' or h.ma_khach like 'N%' then 'N' else 'T' end),'Có'
    from thau_chi_tiet ct join thau_hop_dong h on h.id=ct.hop_dong_id join kh27_khach_hang k on k.ma=h.ma_khach
    cross join lateral (select coalesce(ct.ma_chuan,ct.ma_hang) ma_sp) m left join _cu c on c.so_hd=h.so_hd and c.ma_khach=h.ma_khach and c.ma_sp=m.ma_sp
    where h.ngay_het_hieu_luc>=date '2027-01-01' and exists(select 1 from kh27_dm_thau d where d.ma_sp=m.ma_sp);
   select jsonb_build_object('so_dong',count(*),'con_lai',coalesce(sum(sl_cl*gia),0),'muc_tieu',(select sum(md) from v_kh27)) into k2 from kh27_thau;
   select coalesce(jsonb_agg(jsonb_build_object('khach',ten,'ma_khach',ma_khach,'sp',tsp,'con',con) order by con desc),'[]') into thieu from (
    select t.ma_khach,k.ten,coalesce(s.ten,t.ma_sp) tsp,sum(t.sl_cl) con from kh27_thau t join kh27_khach_hang k on k.ma=t.ma_khach left join kh27_san_pham s on s.ma=t.ma_sp
    where not exists(select 1 from kh27_dong d where not d.da_xoa and d.ma_khach=t.ma_khach and d.ma_sp=t.ma_sp and d.la_thau=(t.ghep='T')) group by 1,2,3) q;
   update kh27_trang_thai set thau_web=1, db_doi_luc=now() where id=1;
  end if;
  insert into thau_lich_su_import(ngay_bao_cao,ten_file,nguon,so_dong_file,so_dong_nap,so_hop_dong,so_khach_hang,tong_gt_ke_hoach,tong_gt_thuc_hien,tong_gt_con_lai,so_dong_bo_qua,ghi_chu)
   values(v_ngay,v_ten,'Web upload',(p->>'so_dong_file')::int,n_ct,(moi->>'so_hd')::int,(moi->>'so_khach')::int,(moi->>'trung')::numeric,(moi->>'thuc_hien')::numeric,(moi->>'con_lai')::numeric,(p->>'so_dong_file')::int-n_ct,'Bởi '||coalesce(auth.email(),'')||case when p_kh27 then ', có cập nhật Kế hoạch 2027' else '' end);
  kq := jsonb_build_object('thu',p_thu,'cu',cu,'moi',moi,'ma_la',v_ma,'kh27',case when p_kh27 then jsonb_build_object('cu',k1,'moi',k2,'chua_co_dong',thieu) end);
  if p_thu then raise exception using errcode='TH001', message='chay thu'; end if;
 exception when sqlstate 'TH001' then null;
 end;
 return kq;
end $function$;
revoke all on function public.thau_nap_bao_cao(jsonb,boolean,boolean) from public, anon;
grant execute on function public.thau_nap_bao_cao(jsonb,boolean,boolean) to authenticated, service_role;

commit;
