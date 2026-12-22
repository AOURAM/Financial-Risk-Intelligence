import type {Snapshot,ReportRow} from "./reports.types";
export function formatRow(row:ReportRow,language:"en"|"fr"){
 if(row.value===null)return language==="fr"?"Indisponible":"Unavailable";
 return typeof row.value==="number"?new Intl.NumberFormat(language==="fr"?"fr-FR":"en-GB",{maximumFractionDigits:2}).format(row.value)+(row.unit?" "+row.unit:""):row.value;
}
type Cell=string|number|null;
type Sheet={name:string;rows:Cell[][]};
export function reportSheets(s:Snapshot):Sheet[]{
 const meta:Cell[][]=[["Report",s.config.title],["Company",s.company],["Snapshot",s.id],["Created UTC",s.createdAt],["Period",s.config.year],["Currency",s.currency],["Framework",s.framework],["Evidence mode",s.mode],["Source","Fictional demo; local snapshot, not audited."],["Disclaimer","Decision support only; missing values are unavailable."]];
 const header=["Section","Evidence status","Period","Indicator","Value","Unit","Source"];
 const reference:Cell[][]=[header],calculated:Cell[][]=[header],hypothetical:Cell[][]=[header],notes:Cell[][]=[["Section","Status","Notes"]];
 s.sections.forEach(section=>{
  const dest=section.kind==="reference"?reference:section.kind==="calculated"?calculated:section.kind==="hypothetical"?hypothetical:notes;
  if(section.kind!=="disclosure")section.rows.forEach(r=>dest.push([section.title,section.status,r.period??s.config.year,r.label,r.value,r.unit,r.source]));
  else section.rows.forEach(r=>notes.push([section.title,section.status,r.label+" — "+(r.value??"Unavailable")+" · "+r.source]));
  section.notes.forEach(n=>notes.push([section.title,section.status,n]));
 });
 return [{name:"Report",rows:meta},{name:"Reference",rows:reference},{name:"Calculated",rows:calculated},{name:"Hypothetical",rows:hypothetical},{name:"Disclosures",rows:notes}];
}
function csvCell(v:Cell){let x=String(v??"");if(typeof v==="string"&&/^\s*[=+\-@]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"';}
export function csvText(s:Snapshot){return "\uFEFF"+reportSheets(s).flatMap(sheet=>sheet.rows.map(row=>[sheet.name,...row].map(csvCell).join(","))).join("\r\n");}
const enc=new TextEncoder();
const xml=(v:string)=>v.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const declaration='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const ns="http://schemas.openxmlformats.org/spreadsheetml/2006/main",rel="http://schemas.openxmlformats.org/officeDocument/2006/relationships",pkg="http://schemas.openxmlformats.org/package/2006/relationships";
function col(n:number){let r="";for(n++;n>0;n=Math.floor((n-1)/26))r=String.fromCharCode(65+(n-1)%26)+r;return r;}
function crc32(bytes:Uint8Array){let c=0xffffffff;for(const v of bytes){c^=v;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function concat(parts:Uint8Array[]){const out=new Uint8Array(parts.reduce((s,p)=>s+p.length,0));let offset=0;for(const p of parts){out.set(p,offset);offset+=p.length;}return out;}
function zip(files:Record<string,string>){
 const parts:Uint8Array[]=[],central:Uint8Array[]=[];let offset=0;
 Object.entries(files).forEach(([name,content])=>{
  const n=enc.encode(name),d=enc.encode(content),crc=crc32(d);
  const local=new Uint8Array(30),v=new DataView(local.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,d.length,true);v.setUint32(22,d.length,true);v.setUint16(26,n.length,true);
  const c=new Uint8Array(46),w=new DataView(c.buffer);
  w.setUint32(0,0x02014b50,true);w.setUint16(4,20,true);w.setUint16(6,20,true);w.setUint16(8,0x800,true);w.setUint16(14,33,true);w.setUint32(16,crc,true);w.setUint32(20,d.length,true);w.setUint32(24,d.length,true);w.setUint16(28,n.length,true);w.setUint32(42,offset,true);
  parts.push(local,n,d);central.push(c,n);offset+=local.length+n.length+d.length;
 });
 const directory=concat(central),end=new Uint8Array(22),e=new DataView(end.buffer),count=Object.keys(files).length;
 e.setUint32(0,0x06054b50,true);e.setUint16(8,count,true);e.setUint16(10,count,true);e.setUint32(12,directory.length,true);e.setUint32(16,offset,true);
 return concat([...parts,directory,end]);
}
// Minimal valid OOXML workbook; strings are inline text (never spreadsheet formulas).
export function xlsxBytes(s:Snapshot){
 const sheets=reportSheets(s),files:Record<string,string>={};
 files["[Content_Types].xml"]=declaration+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>'+sheets.map((_,i)=>'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join("")+'</Types>';
 files["_rels/.rels"]=declaration+'<Relationships xmlns="'+pkg+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>';
 files["xl/workbook.xml"]=declaration+'<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets.map((s,i)=>'<sheet name="'+xml(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>').join("")+'</sheets></workbook>';
 files["xl/_rels/workbook.xml.rels"]=declaration+'<Relationships xmlns="'+pkg+'">'+sheets.map((_,i)=>'<Relationship Id="rId'+(i+1)+'" Type="'+rel+'/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>').join("")+'</Relationships>';
 sheets.forEach((s,i)=>{files["xl/worksheets/sheet"+(i+1)+".xml"]=declaration+'<worksheet xmlns="'+ns+'"><sheetData>'+s.rows.map((r,j)=>'<row r="'+(j+1)+'">'+r.map((v,k)=>{const ref=col(k)+(j+1);return typeof v==="number"&&Number.isFinite(v)?'<c r="'+ref+'"><v>'+v+'</v></c>':'<c r="'+ref+'" t="inlineStr"><is><t xml:space="preserve">'+xml(String(v??""))+'</t></is></c>';}).join("")+'</row>').join("")+'</sheetData></worksheet>';});
 return zip(files);
}
export function downloadReport(s:Snapshot,format:"csv"|"xlsx"){
 const bytes=format==="csv"?csvText(s):xlsxBytes(s);
 const blob=new Blob([typeof bytes==="string"?bytes:new Uint8Array(bytes).buffer],{type:format==="csv"?"text/csv;charset=utf-8;":"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=s.id+"."+format;document.body.append(a);a.click();a.remove();const url=a.href;setTimeout(()=>URL.revokeObjectURL(url),1000);
}
