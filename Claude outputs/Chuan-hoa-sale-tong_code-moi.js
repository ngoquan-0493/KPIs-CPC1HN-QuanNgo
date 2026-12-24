function esc(v){if(v==null)return '';return String(v).replace(/'/g,"''").trim();}
function padCode(v){if(v==null)return '';let s=String(v).trim();if(/^\d+$/.test(s)&&s.length<6)s=s.padStart(6,'0');return s;}
function safeId(v){return String(v||'').normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_+|_+$/g,'').toLowerCase();}
function normCode(v){return String(v||'').trim().toUpperCase();}
function isHuy(v){const s=String(v||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();return s==='huy'||s.startsWith('huy ');}
function toNumber(v){if(v==null||v==='')return 0;if(typeof v==='number')return v;let s=String(v).trim().replace(/\s/g,'');if(s.includes('.')&&s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(','))s=s.replace(/,/g,'.');else if((s.match(/\./g)||[]).length>1)s=s.replace(/\./g,'');const n=Number(s);return Number.isFinite(n)?n:0;}
function toDate(v){if(!v)return null;let s=String(v).trim().split(' ')[0];if(/^\d{4}-\d{2}-\d{2}/.test(s))return s.slice(0,10);const m=s.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);if(m)return m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0');return null;}
function getValue(row,names){const keys=Object.keys(row);for(const name of names){const found=keys.find(k=>k.trim().toLowerCase()===name.toLowerCase());if(found&&row[found]!=null&&String(row[found]).trim()!=='')return row[found];}return '';}
// Sua 23/12/2026: truoc day ham toNumber khong duoc goi -> so dang chuoi "45.000" ghep thang vao SQL thanh 45 (chia 1000).
function num(v){if(v==null||v==='')return 0;if(typeof v==='number')return v;let s=String(v).trim().replace(/\s/g,'');if(!s)return 0;
  const c=(s.match(/,/g)||[]).length,d=(s.match(/\./g)||[]).length;
  if(c&&d)s=s.lastIndexOf(',')>s.lastIndexOf('.')?s.replace(/\./g,'').replace(',','.'):s.replace(/,/g,'');
  else if(c)s=(c>1||/,\d{3}$/.test(s))?s.replace(/,/g,''):s.replace(',','.');
  else if(d>1||/\.\d{3}$/.test(s))s=s.replace(/\./g,'');
  const n=Number(s);return Number.isFinite(n)?n:0;}
for(const it of items){const j=it.json;
  for(const k of ['so_luong','gia_ban','doanh_thu']){if(k in j)j[k]=num(j[k]);}
  const sl=j.so_luong,gb=j.gia_ban,dt=j.doanh_thu;
  // Chan loi gia ban lech dung 1000 lan so voi doanh thu / so luong
  if(sl>0&&gb>0&&dt>0){const r=sl*gb/dt;if(Math.abs(r/1000-1)<0.02)j.gia_ban=gb/1000;else if(Math.abs(r*1000-1)<0.02)j.gia_ban=gb*1000;}
}
return items;