// Browser demonstration of documented ETL rules; not a replacement for pandas.
export const columns=['reading_id','machine_id','plant','timestamp','energy','energy_unit','voltage_v','temperature_c','status'];
export function parseCSV(text){
  const rows=[];let row=[],field='',quoted=false,closed=false;
  text=text.replace(/^\uFEFF/,'');
  for(let i=0;i<text.length;i++){const c=text[i];
    if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else{quoted=false;closed=true}}else field+=c;continue}
    if(c==='"'){if(field||closed)throw Error('Unexpected quote in CSV');quoted=true;continue}
    if(c===','){row.push(field);field='';closed=false;continue}
    if(c==='\n'||c==='\r'){if(c==='\r'&&text[i+1]==='\n')i++;row.push(field);if(row.some(x=>x!==''))rows.push(row);row=[];field='';closed=false;continue}
    if(closed)throw Error('Unexpected text after closing quote');field+=c;
  }
  if(quoted)throw Error('Unclosed quoted field');row.push(field);if(row.some(x=>x!==''))rows.push(row);
  if(!rows.length)throw Error('Empty CSV');const head=rows.shift().map(x=>x.trim());if(new Set(head).size!==head.length||!columns.every(x=>head.includes(x)))throw Error('Expected unique headers including: '+columns.join(', '));
  if(rows.length>100000)throw Error('Maximum 100,000 readings per import');
  return rows.map((r,i)=>{if(r.length!==head.length)throw Error('Column mismatch at record '+(i+2));return Object.fromEntries(head.map((h,j)=>[h,r[j]]))});
}
const num=x=>String(x??'').trim()===''?null:(Number.isFinite(Number(x))?Number(x):null);
function timestamp(x){const s=String(x??'').trim();let m=s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})$/),p;if(m)p=m.slice(1).map(Number);else{m=s.match(/^(\d{2})\/(\d{2})\/(\d{4}) (\d{2}):(\d{2})$/);if(!m)return null;p=[+m[3],+m[2],+m[1],+m[4],+m[5],0]}
 const [y,mo,d,h,mi,se]=p;const t=new Date(0);t.setUTCFullYear(y,mo-1,d);t.setUTCHours(h,mi,se,0);if(y<1||t.getUTCFullYear()!==y||t.getUTCMonth()!==mo-1||t.getUTCDate()!==d||t.getUTCHours()!==h||t.getUTCMinutes()!==mi||t.getUTCSeconds()!==se)return null;return t.toISOString().slice(0,19)}
export function transform(rows){const q={rows_in:rows.length,duplicates_removed:0,unknown_unit_rejected:0,rows_converted_from_wh:0,unparseable_timestamps:0,impossible_values_rejected:0,rows_dropped_missing_critical:0,null_voltage:0,null_temperature:0,null_status:0,unknown_status_values:[]};const seen=new Set(),out=[],statuses=new Set(),plants=new Map();
for(const r of rows){const id=String(r.reading_id??'');if(seen.has(id)){q.duplicates_removed++;continue}seen.add(id);const unit=String(r.energy_unit??'').trim().toLowerCase();if(!['wh','kwh'].includes(unit)){q.unknown_unit_rejected++;continue}let e=num(r.energy);if(unit==='wh'){q.rows_converted_from_wh++;if(e!==null)e/=1000}const ts=timestamp(r.timestamp),temp=num(r.temperature_c),v=num(r.voltage_v);if(!ts)q.unparseable_timestamps++;if((e!==null&&(e<0||e>500))||(temp!==null&&temp>200)){q.impossible_values_rejected++;continue}if(e===null||!ts){q.rows_dropped_missing_critical++;continue}const status=String(r.status??'').trim().toLowerCase();if(!status)q.null_status++;else if(!['running','idle','maintenance'].includes(status))statuses.add(status);if(v===null)q.null_voltage++;if(temp===null)q.null_temperature++;const plant=String(r.plant??'').trim().toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());const hour=Number(ts.slice(11,13));e=Math.round(e*1000)/1000;out.push({reading_id:id,machine_id:String(r.machine_id??'').trim().toUpperCase(),plant,reading_ts:ts,energy_kwh:e,voltage_v:v,temperature_c:temp,status,reading_hour:hour,is_peak_hour:hour>=6&&hour<=21,reading_date:ts.slice(0,10)});plants.set(plant,(plants.get(plant)||0)+e)}
q.rows_out=out.length;q.pass_rate_pct=Math.round(10000*out.length/Math.max(rows.length,1))/100;q.unknown_status_values=[...statuses].sort();return {rows:out,quality:q,plants:[...plants].sort((a,b)=>b[1]-a[1])}}
export function toCSV(rows){const keys=['reading_id','machine_id','plant','reading_ts','energy_kwh','voltage_v','temperature_c','status','reading_hour','is_peak_hour','reading_date'];const cell=v=>{let s=String(v??'');if(typeof v==='string'&&/^[\s]*[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};return [keys.join(','),...rows.map(r=>keys.map(k=>cell(r[k])).join(','))].join('\r\n')}
export const sample=columns.join(',')+'\nR1,M-001,Augsburg,2026-06-01 08:00:00,42,kWh,400,58,running\nR2,M-002,Dresden,01/06/2026 09:00,36000,Wh,399,60, RUNNING \nR3,M-003,Regensburg,2026-06-01T23:00:00,12,kWh,,54,idle\nR1,M-001,Augsburg,2026-06-01 08:00:00,42,kWh,400,58,running\nR4,M-004,Dresden,invalid,20,kWh,400,50,idle\nR5,M-005,Augsburg,2026-06-01 10:00:00,-2,kWh,400,50,running\nR6,M-006,Regensburg,2026-06-01 10:00:00,15,MWh,400,50,running\nR7,M-007,Augsburg,2026-06-01 12:00:00,30,kWh,400,,maintenance';
