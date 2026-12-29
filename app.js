// ParcelCheck. ข้อมูลทั้งหมดอยู่ใน db คอลเลกชัน "log" แบบเพิ่มอย่างเดียว:
// {k, at, file, n, dict, rows, names?, off?}
//  ready/scan/act: dict=[[วันที่,s,ขนส่ง,โน้ต(~=เวลา),สถานะ]] rows="เลข,dict,เวลา,names;..."
//  track: dict=[[วันที่เช็ก,กลุ่ม S/R/B/O,ข้อความสถานะ]] rows="เลข,dict,เคลื่อนไหวล่าสุด;..."
//  tot: {m:'2026-12', j:ยอดส่ง J&T, s:ยอดส่ง SPX} ยอดส่งทั้งเดือนที่กรอกเอง ตอนนี้ไม่ได้แสดง เก็บไว้เฉย ๆ
//  cod: ใบโอนเงิน COD {no,acc,d:วันโอน,bank,total,offset,paid,list:"เลข,ยอด,วันส่งถึง;..."}
//  codok: ผลเช็กเงินเข้า {no,got:ยอดเข้าจริง|null,mis:"เลขที่ไม่ได้รับ"}   codx: ยอด COD ที่ตั้งไว้ จากไฟล์ VIP {list:"เลข,ยอด;..."}
//  codn: ชื่อผู้รับตามใบโอน {no,list:"เลข,ชื่อ;..."}
//  fol: เลขที่ผู้ใช้โยนเข้าหน้าไม่เคลื่อนไหวเอง {file,grp,n,list:"เลข;..."} ไฟล์เทียบยอดส่งไม่ขึ้นหน้านั้นเอง (ส่งก่อน FOL0 ขึ้นเหมือนเดิม)
//  ret: dict=[[วันที่รับคืน]] rows="เลข,dict;..."     claim: {id,st,d,note}
{
const $=i=>document.getElementById(i),E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]),N=x=>Number(x).toLocaleString('en-US')
const D=d=>d?new Date(d+'T12:00:00').toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'}):'—',MN=m=>new Date(m+'-15T12:00:00').toLocaleDateString('th-TH',{month:'long',year:'numeric'})
const today=()=>new Date(Date.now()+252e5).toISOString().slice(0,10),gap=(a,b)=>Math.round((Date.parse(b)-Date.parse(a))/864e5),pc=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—'
const LB=['เหลือต้องจัดการ','แพ็คแล้ว รอสแกน','แพ็คต่อ','ของหมด','ยิงคืน รอตรวจ','จ่ายงานให้แพ็ค','พบขนส่งแล้ว','ใบงานหาย','พิมพ์ใหม่ · ใช้เลขเดิม','เปลี่ยนเลขแล้ว','ปิดงาน ไม่ส่ง','พัสดุหาย','ย้อนรายการ','รอตีกลับ','ตีกลับแล้ว','ยิงซ้ำแล้ว รอแพ็ค','ลูกค้ายกเลิก'],TC=['r','a','p','a','a','p','g','r','p','p','','r','','a','','p','']
const IC={box:'<path d="M11 21.7a2 2 0 0 0 2 0l7-4a2 2 0 0 0 1-1.7V8a2 2 0 0 0-1-1.7l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.7zM12 22V12M3.3 7 12 12l8.7-5M7.5 4.3l9 5.1"/>',truck:'<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.7a1 1 0 0 0-.2-.6l-3.5-4.3a1 1 0 0 0-.8-.4H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6h4"/>',help:'<circle cx="12" cy="12" r="10"/><path d="M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5M12 17h.01"/>',cal:'<path d="M8 2v3M16 2v3M3 9h18M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/><rect x="3" y="3" width="18" height="18" rx="2"/>'},ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`
const closed=s=>s===3||s===10||s===14||s===16 // 16 = ลูกค้ายกเลิก ไม่กลับมาค้างแม้อยู่ในไฟล์วันหลัง
const CK={lost:['สูญหาย ส่งเคลม','r'],recheck:['ครบ 10 วัน เช็กซ้ำก่อนเคลม','r'],wait:['รอดูต่อ','a'],done:['ลูกค้าเซ็นรับแล้ว','g'],back:['ตีกลับถึงบริษัท','p'],backx:['ขนส่งบอกคืนแล้ว ยังไม่ลงชีต','a'],coming:['กำลังตีกลับ','p'],none:['ยังไม่เช็ก','']}
const CL={sent:'ส่งเคลมแล้ว',paid:'ได้เงินเคลมแล้ว',no:'ปฏิเสธเคลม'},ACC=['VIP8191120018','VIP8191120020']
const st={m:today().slice(0,7),span:'month',day:'',f:'0',ship:'',q:'',pg:0,sd:'',sc:'',sf:'open',sq:'',spg:0,rm:'',rt:'m',rl:'',rd:'',rq:'',rpg:0,sort:'n',dp:0,od:false,cm:'',cf:'all',cq:'',cpg:0,cl:'late',cal:'',calm:''}
let db=null,docs=[],all=[],byId=new Map(),stat={},ready=false,sel=new Set(),shown=[],sshown=[],rshown=[],asks=[]

// ---------- รวมข้อมูล ----------
const NOTYET=/รอการเข้ารับ|ระงับการเข้ารับ|เข้ารับพัสดุไม่สำเร็จ|เตรียมพัสดุ|pickup|ยกเลิก|cancel/i,MOVING=/^(อยู่ระหว่างการขนส่ง|กำลังจัดส่ง|ระงับการจัดส่ง|จัดส่งสำเร็จ|กำลังส่งคืน|ส่งคืน|สูญหาย|delivering|delivered|in transit|return|lost)/i
const FOL0='2026-12-25'
function build(){
 const ev=new Map(),prod=new Map(),ret=new Map(),chk=new Map(),claim=new Map(),got={},tot={},slip=new Map(),okd=new Map(),exp=new Map(),paid=new Map(),cname=new Map(),fol=new Set()
 const put=(id,e)=>{const a=ev.get(id);a?a.push(e):ev.set(id,[e])}
 const see=(id,c)=>{const o=chk.get(id);if(!o||c.on>=o.on)chk.set(id,c)}
 for(const b of docs.filter(b=>!b.off).sort((a,b)=>a.at<b.at?-1:a.at>b.at?1:a._id<b._id?-1:1)){
  if(b.k==='claim'){claim.set(b.id,b);continue}
  if(b.k==='tot'){tot[b.m]=b;continue}
  if(b.k==='cod'){slip.set(b.no,b);continue}
  if(b.k==='codok'){okd.set(b.no,b);continue}
  if(b.k==='codn'){cname.set(b.no,new Map(b.list.split(';').map(r=>{const i=r.indexOf(',');return [r.slice(0,i),r.slice(i+1)]})));continue}
  if(b.k==='fol'){for(const i of b.list.split(';'))fol.add(i);continue}
  if(b.k==='codx'){for(const r of b.list.split(';')){const [i,v]=r.split(',');exp.set(i,+v)}continue}
  for(const r of (b.rows||'').split(';')){if(!r)continue
   const [id,i,t,ni]=r.split(','),x=b.dict[i]
   if(b.k==='track')see(id,{on:x[0],cls:x[1],txt:x[2],last:t||''})
   else if(b.k==='ret'){if(!ret.has(id)||x[0]<ret.get(id))ret.set(id,x[0])}
   else{const e={d:x[0],s:x[1],c:x[2],note:(x[3]||'').replace('~',t&&t.length<9?x[0]+' '+t:t||''),status:x[4]||'',at:b.at};put(id,e)
    if(ni&&b.names[ni])prod.set(id,b.names[ni])
    if(e.s===6||e.s===-2){const g=got[e.d]??={};g[e.c==='SPX'?'SPX':(e.note.match(/VIP\d+/)||['J&T'])[0]]=1}
    if(e.s===-1)(got[e.d]??={}).ready=1
    if(e.s===6&&e.c==='SPX'){const w=e.note.split(' · ')[1]||'';if(/จัดส่งสำเร็จ|deliver(ed|y success)/i.test(w))see(id,{on:b.at.slice(0,10),cls:'S',txt:w,last:''});else if(/^(สูญหาย|lost)/i.test(w))see(id,{on:b.at.slice(0,10),cls:'L',txt:w,last:''});else if(/ส่งคืนสำเร็จ|^returned/i.test(w))see(id,{on:b.at.slice(0,10),cls:'R',txt:w,last:''});else if(/ส่งคืน|return/i.test(w))see(id,{on:b.at.slice(0,10),cls:'B',txt:w,last:''});else if(/^(อยู่ระหว่างการขนส่ง|กำลังจัดส่ง|ระงับการจัดส่ง|delivering|in transit)/i.test(w)&&['T',undefined].includes(chk.get(id)?.cls))see(id,{on:b.at.slice(0,10),cls:'T',txt:/^delivering/i.test(w)?'กำลังนำส่ง':w,last:''})}}
  }}
 for(const b of slip.values())for(const r of b.list.split(';')){const [i,v,d]=r.split(',');paid.set(i,{no:b.no,v:+v,on:d,d:b.d,acc:b.acc})}
 // เลขที่มีในใบโอน COD = ขนส่งส่งถึงลูกค้าแล้ว ถ้าไฟล์ขนส่งตกหล่นก็ไม่นับค้าง
 for(const [i,p] of paid){const h=ev.get(i);if(h?.some(e=>e.s===-1)&&!h.some(e=>e.s===6))h.push({d:p.on||p.d,s:6,c:h.find(e=>e.c)?.c||'',note:'อยู่ในใบโอน COD',status:'',at:''})}
 // มีผลเช็กว่าของเดินทางแล้ว = ขนส่งรับไปแล้ว (SPX บางเลขไม่มีเวลารับ เพราะพนักงานกดรับไม่สำเร็จแล้วค่อยเอาของไป)
 for(const [i,c] of chk){const h=ev.get(i);if(h?.some(e=>e.s===-1)&&!h.some(e=>e.s===6)&&!NOTYET.test(c.txt))h.push({d:(c.last||c.on).slice(0,10),s:6,c:h.find(e=>e.c)?.c||'',note:'เช็กแล้วขนส่งรับไป · '+c.txt,status:'',at:''})}
 all=[...ev].map(([id,h])=>{
  h=h.map((e,i)=>[e,i]).sort((a,b)=>a[0].d.localeCompare(b[0].d)||a[1]-b[1]).map(x=>x[0])
  const rd=h.filter(e=>e.s===-1),sc=h.find(e=>e.s===6),ac=h.filter(e=>e.s>=0&&e.s!==6)
  let j=rd[0],last=ac.filter(e=>j&&e.d>=j.d).at(-1)
  // ปิดหรือของหมดแล้ว แต่กลับมาอยู่ในไฟล์พร้อมส่งวันหลัง = เป็นงานของวันใหม่
  if(ac.at(-1)?.s===16)last=ac.at(-1)
  while(last&&closed(last.s)&&last.s!==16){const n=rd.find(e=>e.d>last.d);if(!n)break;j=n;last=ac.filter(e=>e.d>=n.d).at(-1)}
  const p=(prod.get(id)||'').split('|'),f=h.findLast(e=>e.status)
  const x={id,h,d:j?.d,rep:new Set(rd.map(e=>e.d)).size>1,scan:sc?.d,c:sc?.c||j?.c||h.find(e=>e.c)?.c||'ไม่ระบุ',s:sc?6:last?.s??0,can:last?.s===16,nos:!!sc&&h.every(e=>e.s!==6||/^SPX รับจริง\s+· /.test(e.note)),note:last?.note||'',status:f?.status||'',name:p[0]||'',sku:p[1]||'',ret:ret.get(id),chk:chk.get(id),claim:claim.get(id)}
  x.fol=!!x.scan&&(x.scan<FOL0||fol.has(id));x.cls=x.scan?cls(x):'';return x}).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')||a.id.localeCompare(b.id))
 byId=new Map(all.map(x=>[x.id,x]));stat={slip,okd,exp,paid,got,tot,first:all.find(x=>x.d)?.d||'9',ret,last:[...ret.values()].sort().at(-1),cname,fol}
}
const still=x=>x.chk?.last?gap(x.chk.last.slice(0,10),today()):null
const since=x=>x.chk?.cls==='T'?gap(x.scan,today()):null,ck=x=>x.cls==='recheck'&&x.chk.cls==='T'?['ส่งครบ 10 วัน เปิดดูใน SPX ก่อน','r']:CK[x.cls]
function cls(x){
 if(x.ret&&x.ret>=x.scan)return 'back'
 const c=x.chk;if(!c)return 'none'
 if(c.cls==='S')return 'done';if(c.cls==='R')return 'backx';if(c.cls==='B')return 'coming';if(c.cls==='L')return 'lost';if(c.cls==='T')return since(x)>=10?'recheck':'wait'
 if(!c.last)return 'lost'
 return gap(c.last.slice(0,10),c.on)>=10?'lost':still(x)>=10?'recheck':'wait'
}
const live=x=>x.d&&!closed(x.s),pend=x=>x.d&&!x.scan&&!closed(x.s)

// ---------- หน้าจอ ----------
const VW=()=>['home','list','stuck','returns','cod'].includes(location.hash.slice(1))?location.hash.slice(1):'home'
function draw(){
 for(const a of $('nav').children)a.classList.toggle('on',a.hash==='#'+VW())
 if(!ready)return
 $('main').innerHTML=!docs.length?`<section class="empty"><h2>ยังไม่มีข้อมูล</h2><p>ลากไฟล์รวมส่ง ไฟล์ J&T VIP หรือไฟล์ SPX มาวางที่หน้านี้ได้เลย</p><br><button class="pri" data-a="upload">นำเข้าไฟล์แรก</button></section>`:{home,list,stuck,returns,cod}[VW()]()
 for(const t of document.querySelectorAll('.stack')){const h=[...t.rows[0].cells].map(c=>c.textContent);for(const r of t.tBodies[0].rows)[...r.cells].forEach((c,i)=>c.dataset.l=h[i]||'')}
}
const months=()=>[...new Set([today().slice(0,7),...all.map(x=>(x.d||'').slice(0,7)).filter(Boolean)])].sort()
const opt=(v,l,c)=>`<option value="${E(v)}" ${v===c?'selected':''}>${E(l)}</option>`
// ปฏิทินเลือกวันที่ (แทนรายการยาว): k = ชื่อใน st, g = {วันที่:จำนวนที่เหลือ} วันที่ไม่มีข้อมูลกดไม่ได้
document.head.insertAdjacentHTML('beforeend','<style>.dpk{position:relative}.dpk>button svg{color:var(--p)}.cpop{position:absolute;z-index:5;left:0;top:calc(100% + 6px);width:min(380px,calc(100vw - 72px));background:var(--box);border:1px solid var(--line);border-radius:16px;padding:14px;box-shadow:0 14px 34px rgba(45,52,82,.2)}.cpop .g7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0}.cpop .g7>small{text-align:center}.cpop .cd{flex-direction:column;justify-content:center;gap:0;padding:2px 0;min-height:46px;line-height:1.2;font-size:15px}.cpop .cd i{font-style:normal;font-size:12px;font-weight:500}.cpop .cd:disabled{border-color:transparent;background:none}.cpop .cd.g{background:var(--gs);border-color:var(--ge);color:var(--g)}.cpop .cd.a{background:var(--as);border-color:var(--ae);color:var(--a)}.calr{position:relative}.calr .dpk{position:static}.calr .cpop{left:auto;right:0}@media(max-width:760px){.calr .cpop{left:0;right:auto}}.cpop .cd.on{outline:3px solid var(--p);outline-offset:-1px}</style>')
const mAdd=(m,n)=>{const [y,x]=m.split('-').map(Number),t=y*12+x-1+n;return Math.floor(t/12)+'-'+String(t%12+1).padStart(2,'0')}
function calBox(k,label,g,all0,okT,leftT,mon){const v=st[k],on=st.cal===k,ds=Object.keys(g).sort(),lo=(ds[0]||today()).slice(0,7),hi=(ds.at(-1)||today()).slice(0,7),btn=`<button id="cb-${k}" data-a="cal" data-v="${k}" aria-haspopup="dialog" aria-expanded="${on}">${ic('cal')} ${E(label)} <span aria-hidden="true">▾</span></button>`;if(!on)return `<div class="dpk">${btn}</div>`
 const m=st.calm<lo?lo:st.calm>hi?hi:st.calm,nd=new Date(+m.slice(0,4),+m.slice(5),0).getDate()
 return `<div class="dpk">${btn}<div class="cpop" role="dialog" aria-label="เลือกวันที่"><div class="row"><button data-a="calm" data-v="${mAdd(m,-1)}" ${m<=lo?'disabled':''} aria-label="เดือนก่อน">‹</button><b>${E(MN(m))}</b><button data-a="calm" data-v="${mAdd(m,1)}" ${m>=hi?'disabled':''} aria-label="เดือนถัดไป">›</button></div>
 <div class="g7">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<small>${x}</small>`).join('')}${'<span></span>'.repeat(new Date(m+'-01T12:00:00').getDay())}${Array.from({length:nd},(_,i)=>{const d=m+'-'+String(i+1).padStart(2,'0'),n=g[d];return `<button class="cd ${n==null?'':n?'a':'g'} ${d===v?'on':''}" ${n==null?'disabled':''} data-a="cald" data-v="${k}|${d}" aria-label="${E(D(d)+(n==null?' ไม่มีข้อมูล':n?` ${leftT} ${n} เลข`:' '+okT))}">${i+1}${n==null?'':`<i>${n?N(n):'✓'}</i>`}</button>`}).join('')}</div>
 <div class="grp">${all0?`<button class="${v?'':'soft'}" data-a="cald" data-v="${k}|">${E(all0)}</button>`:''}${mon?`<button class="${v===m?'soft':''}" data-a="cald" data-v="${k}|${m}">ทั้งเดือนนี้</button>`:''}</div><small style="display:block;margin-top:9px"><span class="bd g">✓</span> ${okT} · <span class="bd a">ตัวเลข</span> ${leftT}กี่เลข</small></div></div>`}
const calShut=()=>{if(!st.cal)return;st.cal='';document.querySelector('.cpop')?.remove();document.querySelector('.dpk>button[aria-expanded=true]')?.setAttribute('aria-expanded','false')}
const card=(l,v,s,c,a,on,k)=>`<button class="card ${on?'on':''}" data-a="${a}"><span class="row"><span>${l}</span>${k?`<i class="ico ${c}">${ic(k)}</i>`:''}</span><b class="${c}">${N(v)}</b><small>${s}</small></button>`
function files(d){const g=stat.got[d]||{};return [['ready','รวมส่ง'],[ACC[0],'J&T 0018'],[ACC[1],'J&T 0020'],['SPX','SPX']].map(([k,l])=>`<span class="bd ${g[k]?'g':'a'}">${g[k]?'✓ มี':'ยังไม่มี'} ${l}</span>`).join('')}
function miss(q){const o=[...new Set(q.map(x=>x.d))].map(d=>[d,[[ACC[0],'J&T 0018'],[ACC[1],'J&T 0020'],['SPX','SPX']].filter(k=>!stat.got[d]?.[k[0]]).map(k=>k[1])]).filter(x=>x[1].length);return o.length?`<p class="note" style="margin:8px 0">ยอดค้างอาจยังไม่จริง เพราะ${o.slice(-3).map(([d,l])=>'วันที่ '+D(d)+' ยังไม่มีไฟล์ '+l.join(', ')).join(' · ')}</p>`:''}
function dayStats(m){const o={};for(const x of all)if(live(x)&&x.d.startsWith(m)){const g=o[x.d]??={t:0,j:0,s:0,p:0};g.t++;if(!x.scan)g.p++;else if(x.c==='SPX')g.s++;else g.j++}return o}
function dayCard(d,g,l){const x=l.filter(y=>y.d===d),un=x.filter(y=>pend(y)&&!y.s).length,lt=x.filter(y=>y.scan>d).length,cut=all.filter(y=>y.d===d&&!y.scan&&closed(y.s)).length,ok=g.t-g.p
 return `<section class="dc"><div class="row"><b class="grp">${ic('cal')} ${D(d)}</b><span class="bd ${g.p?'a':'g'}">${g.p?'ค้าง '+N(g.p):'ครบแล้ว'}</span></div><div class="bar"><i style="width:${100*ok/g.t}%;background:#17ad86"></i></div>
 <div class="four">${[['พร้อมส่ง',g.t,''],['พบขนส่ง',ok,'cg'],['ค้างส่ง',g.p,'ca'],['เหลือจัดการ',un,'cr']].map(([t,v,c])=>`<span><small>${t}</small><b class="${c}">${N(v)}</b></span>`).join('')}</div>
 <div class="row"><small>พบข้ามวัน ${N(lt)} · ตัดออก ${N(cut)}</small><button class="lnk" data-a="day" data-v="${d}">ดูเลข</button></div>${g.p?`<button class="soft" data-a="daypend" data-v="${d}">จัดการที่เหลือ · ${N(g.p)} เลข</button>`:''}</section>`}
function home(){
 const pm=st.m,m=pm.slice(0,7),one=pm.length===10,a=all.filter(x=>x.d?.startsWith(pm)),l=a.filter(live),sh=l.filter(x=>x.scan).length,p=l.filter(x=>!x.scan),un=p.filter(x=>!x.s).length,cut=a.length-l.length,g=dayStats(m),dg=all.reduce((o,x)=>{if(x.d)o[x.d]=(o[x.d]||0)+(pend(x)?1:0);return o},{}),ms=one?Object.keys(dg).sort():months(),i=ms.indexOf(pm),nf=k=>a.filter(FL.find(f=>f[0]===k)[2]).length
 let ds=Object.keys(g).sort();const dd=ds.slice().reverse().filter(d=>one?d===pm:!st.od||g[d].p);if(st.dp*3>=dd.length)st.dp=0
 if(st.span==='week')ds=ds.slice(-7)
 const mx=Math.max(1,...ds.map(d=>g[d].j+g[d].s)),q=all.filter(pend),late=q.length?gap(q[0].d,today()):0
 const [Y,M]=m.split('-').map(Number),pad=new Date(Y,M-1,1).getDay(),nd=new Date(Y,M,0).getDate()
 const ss=[...new Set(p.map(x=>x.s))].sort((x,y)=>x-y).map(s=>[s,p.filter(x=>x.s===s).length]),SC={0:'#ee5d78',1:'#f0a63a',2:'#7a5cf0',4:'#f0a63a',5:'#7a5cf0',7:'#b8324f',8:'#3f9be0'}
 const by=c=>{const b=l.filter(x=>x.c===c),n=b.filter(x=>x.scan).length,w=c==='SPX'?'sx':'jt';return b.length?`<div class="cr2"><div class="row"><b class="n-${w}">${c==='J&T'?'J&T Express':c==='SPX'?'SPX Express':E(c)}</b><span><b>${N(n)}</b> / ${N(b.length)} <small>${b.length-n?'ค้าง '+N(b.length-n):'ครบแล้ว'}</small></span></div><div class="bar"><i class="kf ${w}" style="width:${100*n/b.length}%"></i></div></div>`:''}
 return `<div class="row"><div><h1>ตรวจสอบยอดส่งพัสดุ</h1><small class="grp" style="gap:6px;margin-top:5px">${ic('cal')} งานพร้อมส่ง ${one?'วันที่ '+D(pm):'เดือน'+E(MN(m))}</small></div><div class="grp calr"><button data-a="mon" data-v="${ms[i-1]||''}" ${i<1?'disabled':''} aria-label="${one?'วันก่อน':'เดือนก่อน'}">‹</button>${calBox('m',one?D(pm):'ทั้งเดือน '+MN(m),dg,'','ส่งครบ','ค้าง',1)}<button data-a="mon" data-v="${ms[i+1]||''}" ${i<0||i>=ms.length-1?'disabled':''} aria-label="${one?'วันถัดไป':'เดือนถัดไป'}">›</button></div></div>
 <div class="cards">${card('ยอดพร้อมส่ง',l.length,cut?'ไม่นับของหมด/ปิดงาน/ยกเลิก '+N(cut)+' เลข':'ไม่รวมของหมดและปิดงาน','cp','go:all',0,'box')}${card('พบรายการขนส่ง',sh,'สแกนข้ามวัน '+N(nf('late'))+' เลข','cg','go:done',0,'truck')}${card('ยังค้างส่ง',p.length,'ระบุสถานะแล้ว '+N(p.length-un)+' เลข','ca','go:pend',0,'clock')}${card('เหลือต้องจัดการ',un,'รอตรวจสอบกับคลัง','cr','go:0',0,'help')}</div>
 <section><b>นับตามวันที่พร้อมส่งครั้งแรก · J&T ใช้เวลาบันทึก AWB · SPX ใช้เวลารับจริง</b><br><small>AWB ยังไม่ยืนยันการรับของจริง • เลขที่ไม่พบรายการขนส่งต้องตรวจกับคลังเพิ่มเติม</small><div class="grp" style="margin-top:10px"><button data-a="go:rep">ซ้ำข้ามวัน ${N(nf('rep'))}</button><button data-a="extra">ขนส่งนอกยอดส่ง ${N(all.filter(FL.find(f=>f[0]==='extra')[2]).length)}</button><button data-a="go:late">พบข้ามวัน ${N(nf('late'))}</button>${nf('nos')?`<button data-a="go:nos">ขนส่งไม่ได้ยิงที่บริษัท ${N(nf('nos'))}</button>`:''}<button class="soft" data-a="allpend">ดูค้างส่งทุกวัน</button></div></section>
 <div class="row"><h2>งานแยกตามวันที่พร้อมส่ง</h2><div class="grp"><button class="${st.od?'soft':''}" aria-pressed="${st.od}" data-a="od">เฉพาะวันที่ค้าง</button><button data-a="seek">ค้นหาทุกวัน</button><button data-a="dp" data-v="-1" ${st.dp?'':'disabled'}>ใหม่กว่า</button><button data-a="dp" data-v="1" ${st.dp*3+3<dd.length?'':'disabled'}>เก่ากว่า</button></div></div>
 ${dd.length?`<div class="dates">${dd.slice(st.dp*3,st.dp*3+3).map(d=>dayCard(d,g[d],l)).join('')}</div>`:`<section class="empty">${st.od&&l.length?'ไม่มีวันที่ค้าง ส่งครบทุกวันแล้ว':'เดือนนี้ยังไม่มีไฟล์รวมส่ง'}</section>`}
 <div class="two"><section><div class="row"><h2>สถานะของพัสดุค้างส่ง</h2><span class="bd ${p.length?'a':'g'}">${N(p.length)} เลข</span></div><div class="bar big">${ss.map(([s,n])=>`<i style="width:${100*n/p.length}%;background:${SC[s]||'#8b93a7'}"></i>`).join('')}</div><div class="lg">${ss.map(([s,n])=>`<span class="key" style="--k:${SC[s]||'#8b93a7'}">${s?E(LB[s]):'ไม่ทราบสาเหตุ'} <b>${N(n)}</b></span>`).join('')||'<span class="mut">ไม่มีค้างส่ง</span>'}</div></section>
 <section><div class="row"><h2>ยอดที่พบตามขนส่ง</h2><small>พบขนส่ง / พร้อมส่ง</small></div>${['J&T','SPX','ไม่ระบุ'].map(by).join('')||'<p class="empty">ไม่มีข้อมูล</p>'}</section></div>
 ${(()=>{const c=nf('can'),o=a.filter(x=>x.can&&x.scan).length;return c?`<section class="stock row"${o?' style="background:var(--rs);border-color:var(--re)"':''}><div><h2${o?' style="color:var(--r)"':''}>ลูกค้ายกเลิก ${N(c)} เลข</h2><small>${o?`ขนส่งรับไปแล้ว ${N(o)} เลข ของหลุดส่งออกไป ต้องตามคืน`:'ตัดออกจากยอดแล้ว ไม่กลับมาค้างอีกแม้เลขยังอยู่ในไฟล์'}</small></div><button data-a="go:can">ดูรายการ</button></section>`:''})()}
 <section class="stock row"><div><h2>ของหมด / ปิดงาน · ตัดออกจากยอดแล้ว</h2><small>${N(nf('cut'))} เลข · จะกลับมานับเองเมื่อถูกยิงใหม่ในไฟล์รวมส่งวันหลัง</small></div><button data-a="go:cut">ดูรายการ</button></section>
 <div class="two"><section><div class="row"><h2>ส่งจริงรายวัน</h2><div class="seg"><button class="${st.span==='week'?'on':''}" data-a="span" data-v="week">7 วันล่าสุด</button><button class="${st.span==='month'?'on':''}" data-a="span" data-v="month">ทั้งเดือน</button></div></div>
 <div class="grp"><span class="key jt">J&T</span><span class="key sx">SPX</span><small>กดที่แท่งเพื่อดูเลขของวันนั้น</small></div>
 ${ds.length?`<div class="chart">${ds.map(d=>{const v=g[d],h=n=>n?Math.max(3,n/mx*275):0;return `<button class="col" data-a="day" data-v="${d}" title="${D(d)} J&T ${N(v.j)} · SPX ${N(v.s)} · ค้าง ${N(v.p)}">${N(v.j+v.s)}<div class="st">${v.s?`<i class="kf sx" style="height:${h(v.s)}px"></i>`:''}${v.j?`<i class="kf jt" style="height:${h(v.j)}px"></i>`:''}</div><span>${+d.slice(8)}</span></button>`}).join('')}</div>`:'<p class="empty">เดือนนี้ยังไม่มีไฟล์รวมส่ง</p>'}</section>
 <section><div class="row"><h2>ต้องตามต่อ</h2><span class="bd ${q.length?'a':'g'}">${q.length?N(q.length)+' เลข':'ไม่มีค้าง'}</span></div><small>ค้างส่งของทุกวันทุกเดือน${q.length?' · นานสุด '+late+' วัน':''}</small>${miss(q)}
 ${q.slice(0,4).map(x=>`<div class="li"><div><b>${E(x.id)}</b><small>${E(x.c)} · พร้อมส่ง ${D(x.d)} · ค้าง ${gap(x.d,today())} วัน</small><small>${E(LB[x.s])}${x.note?' · '+E(x.note):''}</small></div><button data-a="open" data-v="${E(x.id)}">จัดการ</button></div>`).join('')||'<p class="empty">ส่งครบทุกเลขแล้ว</p>'}
 ${q.length>4?`<button class="lnk" data-a="allpend">ดูทั้งหมด ${N(q.length)} เลข</button>`:''}</section></div>
 <section><div class="row"><h2>ปฏิทิน ${E(MN(m))}</h2><div class="grp"><span class="bd g">ส่งครบ</span><span class="bd a">มีค้าง</span></div></div><div class="cal">${['อา','จ','อ','พ','พฤ','ศ','ส'].map(x=>`<small>${x}</small>`).join('')}${'<i></i>'.repeat(pad)}${Array.from({length:nd},(_,k)=>{const d=m+'-'+String(k+1).padStart(2,'0'),v=g[d];return `<button class="day ${v?(v.p?'a':'g'):''}" ${v?'':'disabled'} data-a="day" data-v="${d}"><b>${k+1}</b>${v?`<span>ส่ง ${N(v.j+v.s)}</span>${v.p?`<span>ค้าง ${N(v.p)}</span>`:''}`:''}</button>`}).join('')}</div></section>`
}
const FL=[['0','เหลือต้องจัดการ',x=>pend(x)&&!x.s],['pend','ค้างส่งทั้งหมด',pend],['done','พบขนส่ง',x=>live(x)&&x.scan],['late','พบข้ามวัน',x=>live(x)&&x.scan>x.d],['nos','ไม่ได้ยิงที่บริษัท',x=>live(x)&&x.nos],['2','แพ็คต่อ',x=>pend(x)&&x.s===2],['8','พิมพ์ใหม่',x=>pend(x)&&x.s===8],['7','ใบงานหาย',x=>pend(x)&&x.s===7],['can','ลูกค้ายกเลิก',x=>x.d&&x.can],['cut','ของหมด / ปิดงาน',x=>x.d&&!x.scan&&closed(x.s)&&!x.can],['all','ยอดพร้อมส่งทั้งหมด',live],['rep','ซ้ำข้ามวัน',x=>x.d&&x.rep],['extra','ไม่อยู่ในไฟล์รวมส่ง',x=>!x.d&&x.scan>=stat.first]]
function pager(n,pg,a){return `<div class="row" style="margin-top:12px"><small>แสดง ${n?pg*20+1:0}–${Math.min(n,pg*20+20)} จาก ${N(n)} เลข</small><div class="grp"><button data-a="${a}" data-v="-1" ${pg?'':'disabled'}>ก่อนหน้า</button><button data-a="${a}" data-v="1" ${pg*20+20<n?'':'disabled'}>ถัดไป</button></div></div>`}
function list(){
 const q=st.q.trim().toUpperCase(),d=st.day,dg={};for(const x of all)if(x.d&&live(x))dg[x.d]=(dg[x.d]||0)+(pend(x)?1:0);else if(x.d)dg[x.d]??=0
 const base=all.filter(x=>(!d||(d.length===7?x.d?.startsWith(d):x.d===d))&&(!st.ship||x.c===st.ship)&&(!q||q.split(/[\s,;]+/).some(w=>(x.id+' '+x.name+' '+x.sku+' '+x.status).toUpperCase().includes(w))))
 const tabs=q?[['find','ผลค้นหา',()=>true],...FL]:FL;let f=tabs.find(t=>t[0]===(q&&!st.fq?'find':st.f))||tabs[0]
 shown=base.filter(f[2]);if(st.pg*20>=shown.length)st.pg=0
 const nsh=base.filter(x=>live(x)&&x.scan).length
 return `<div class="row"><h1>รายการพัสดุ</h1><div class="grp"><button data-a="stock" ${nsh?'':'disabled'}>ไฟล์ลงสต๊อก ${N(nsh)} เลข</button><button data-a="csv">โหลดรายการนี้</button></div></div>
 <section><div class="grp">${calBox('day',!d?'ทุกวันพร้อมส่ง':d.length===7?'ทั้งเดือน '+MN(d):'พร้อมส่ง '+D(d),dg,'ทุกวัน','ส่งครบ','ค้าง',1)}<select id="ship" aria-label="ขนส่ง">${[['','ทุกขนส่ง'],['J&T','J&T'],['SPX','SPX']].map(x=>opt(...x,st.ship)).join('')}</select><input id="q" type="search" placeholder="ค้นหาเลข สินค้า หรือ SKU" value="${E(st.q)}" style="flex:1 1 200px"></div>
 ${d.length===10?`<div class="chk" style="margin-top:12px"><small>ไฟล์ของวันนี้</small>${files(d)}</div>`:''}
 <div class="tabs" style="margin-top:14px">${tabs.map(t=>`<button class="${t===f?'on':''}" data-a="f" data-v="${t[0]}">${t[1]} <b>${N(base.filter(t[2]).length)}</b></button>`).join('')}</div>
 ${shown.some(pend)?`<div class="grp" style="margin-top:14px"><label class="grp"><input class="tick" type="checkbox" id="tickall" ${sel.size&&sel.size===shown.filter(pend).length?'checked':''}> เลือกทั้งหมด ${N(shown.filter(pend).length)} เลข</label><button class="pri" data-a="many" ${sel.size?'':'disabled'}>เปลี่ยนสถานะ ${N(sel.size)} เลข</button></div>`:''}
 <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>เลือก</th><th>เลขพัสดุ</th><th>สินค้า</th><th>พร้อมส่ง</th><th>สถานะ</th><th>ขนส่งรับ</th></tr></thead><tbody>${shown.slice(st.pg*20,st.pg*20+20).map(x=>`<tr data-a="open" data-v="${E(x.id)}"><td>${pend(x)?`<input type="checkbox" aria-label="เลือก ${E(x.id)}" data-tick="${E(x.id)}" ${sel.has(x.id)?'checked':''}>`:''}</td><td><b>${E(x.id)}</b><small>${E(x.c)}</small></td><td class="t">${E(x.name||'—')}<small>${E(x.sku)}</small></td><td>${x.d?D(x.d):'ไม่อยู่ในไฟล์รวมส่ง'}</td><td><span class="bd ${TC[x.s]}">${E(LB[x.s])}</span>${x.can&&x.scan?'<span class="bd r">ยกเลิกแล้ว แต่ขนส่งรับไป</span>':''}${x.nos?'<span class="bd a">ขนส่งไม่ได้ยิงที่บริษัท · ไปยิงที่สาขา</span>':''}<small>${E(x.note||(x.scan?'':x.status))}</small></td><td>${x.scan?D(x.scan):'—'}</td></tr>`).join('')||'<tr><td colspan="6"><p class="empty">ไม่มีเลขในกลุ่มนี้</p></td></tr>'}</tbody></table></div>${pager(shown.length,st.pg,'pg')}</section>`
}
const sent=()=>all.filter(x=>x.fol),SF={open:x=>['lost','recheck','wait'].includes(x.cls),done:x=>x.cls==='done',ret:x=>['back','backx','coming'].includes(x.cls),wait:x=>x.cls==='wait',lost:x=>['lost','recheck'].includes(x.cls),none:x=>x.cls==='none',all:()=>true,backx:x=>x.cls==='backx',claim:x=>x.claim}
// หน้าไม่เคลื่อนไหวแสดงแค่ J&T (ผู้ใช้สั่ง 28 ธ.ค. 69) ข้อมูลช้อปปี้ยังอยู่ และหน้าตีกลับยังใช้ sent()
const sentJ=()=>sent().filter(x=>x.c!=='SPX')
const stt=x=>x.chk?x.chk.txt:'ยังไม่มีผลเช็ก'
function stuck(){
 const s=sentJ(),sg=s.reduce((o,x)=>{o[x.scan]=(o[x.scan]||0)+(x.cls==='none'?1:0);return o},{})
 const base=s.filter(x=>(!st.sd||x.scan===st.sd)),n=k=>base.filter(SF[k]).length,q=st.sq.trim().toUpperCase()
 sshown=base.filter(x=>q?(x.id+' '+x.name+' '+x.sku).toUpperCase().includes(q):SF[st.sf](x)).sort((a,b)=>(still(b)??since(b)??-1)-(still(a)??since(a)??-1));if(st.spg*20>=sshown.length)st.spg=0
 const cards=[['all','ส่งทั้งหมด','cp','ตามวันที่ขนส่งรับ'],['done','เซ็นรับแล้ว','cg','จบงาน'],['ret','ตีกลับ','cp','คืนแล้วหรือกำลังคืน'],['wait','รอดูต่อ','ca','ยังไม่ครบ 10 วัน'],['lost','สูญหาย / ครบ 10 วัน','cr','ส่งเคลมหรือเช็กซ้ำ'],['none','ยังไม่เช็ก','','ไม่นับเป็นสูญหาย']]
 return `<div class="row"><div><h1>พัสดุไม่เคลื่อนไหว J&amp;T</h1><small>นิ่ง 10 วันขึ้นไปและยังไม่เซ็นรับ = สูญหาย ส่งเคลม โดยเทียบกับตีกลับก่อนเสมอ<br>ขึ้นเฉพาะไฟล์ที่โยนในหน้านี้ ไฟล์เทียบยอดส่งไม่มาขึ้นเอง</small></div><div class="grp"><button class="pri" data-a="upf">โยนไฟล์เข้าหน้านี้</button><button class="pri" data-a="chk">เช็กเลย</button><button data-a="copychk">คัดลอกเลขที่ต้องเช็ก</button><button data-a="csvs">โหลดรายการนี้</button></div></div>
 <div class="grp">${calBox('sd',st.sd?'ส่ง '+D(st.sd)+(sg[st.sd]==null?'':sg[st.sd]?` · เหลือเช็ก ${N(sg[st.sd])}`:' · เช็กครบ'):'ส่งทุกวัน',sg,'ส่งทุกวัน','เช็กครบ','ยังไม่เช็ก')}<input id="sq" type="search" placeholder="ค้นหาเลขหรือสินค้า" value="${E(st.sq)}" style="flex:1 1 180px"></div>
 <div class="cards">${cards.map(([k,l,c,t])=>card(l,n(k),t,c,'sf:'+k,!q&&st.sf===k)).join('')}</div>
 <section><div class="tabs"><button class="${st.sf==='open'?'on':''}" data-a="sf:open">ต้องตาม ${N(n('open'))}</button><button class="${st.sf==='backx'?'on':''}" data-a="sf:backx">คืนแล้วแต่ยังไม่ลงชีต ${N(n('backx'))}</button><button class="${st.sf==='claim'?'on':''}" data-a="sf:claim">ส่งเคลมไว้ ${N(n('claim'))}</button></div>
 <div class="scroll" style="margin-top:12px"><table class="stack"><thead><tr><th>เลขพัสดุ</th><th>สินค้า</th><th>เคลื่อนไหวล่าสุดวันที่</th><th>สถานะ</th><th>ไม่เคลื่อนไหวมา</th><th>สรุป</th></tr></thead><tbody>${sshown.slice(st.spg*20,st.spg*20+20).map(x=>{const g=['lost','recheck','wait'].includes(x.cls)?still(x):null;return `<tr data-a="open" data-v="${E(x.id)}"><td><b>${E(x.id)}</b><small>${E(x.c)} · ส่ง ${D(x.scan)}</small></td><td class="t">${E(x.name||'—')}<small>${E(x.sku)}</small></td><td>${x.chk?.last?D(x.chk.last.slice(0,10)):'—'}<small>${x.chk?'เช็กเมื่อ '+D(x.chk.on):''}</small></td><td class="t">${E(stt(x))}</td><td>${g==null?since(x)==null?'—':`ส่งมาแล้ว ${since(x)} วัน`:`<b class="${g>=7?'cr':''}">${g} วัน</b>`}</td><td><span class="bd ${ck(x)[1]}">${ck(x)[0]}</span><small>${x.ret?'รับคืน '+D(x.ret):''}${x.claim?E(CL[x.claim.st]||'')+' '+D(x.claim.d):''}</small></td></tr>`}).join('')||'<tr><td colspan="6"><p class="empty">ไม่มีเลขในกลุ่มนี้</p></td></tr>'}</tbody></table></div>${pager(sshown.length,st.spg,'spg')}</section>`
}
const back=x=>['back','backx','coming'].includes(x.cls)
function prods(s){const o={};for(const x of s){if(!x.name&&!x.sku)continue;const k=(x.sku.split(';')[0].trim()||x.name),g=o[k]??={k,name:x.name,t:0,r:0};g.t++;if(back(x))g.r++}return Object.values(o)}
function retlog(){ // เลขที่บริษัทรับคืนตามชีต นับตามวันที่รับคืน
 const R=[...(stat.ret||[])];if(!R.length)return '<section class="empty">ยังไม่มีเลขรับคืน โยนชีตตีกลับ (Excel) เข้ามาได้เลย</section>'
 const cr=i=>i.startsWith('TH')?'SPX':'J&T',ms=[...new Set(R.map(r=>r[1].slice(0,7)))].sort(),m=ms.includes(st.rl)?st.rl:ms.at(-1),l=R.filter(r=>r[1].startsWith(m)),g={},q=st.rq.trim().toUpperCase(),w=q.split(/[\s,;]+/)
 for(const [i,d] of l){const o=g[d]??={j:0,s:0};cr(i)==='SPX'?o.s++:o.j++}
 const ds=Object.keys(g).sort(),mx=Math.max(1,...ds.map(d=>g[d].j+g[d].s)),h=n=>n?Math.max(3,n/mx*245):0,sp=l.filter(r=>cr(r[0])==='SPX').length,day=g[st.rd]?st.rd:''
 rshown=(q?R.filter(r=>{const x=byId.get(r[0]);return w.some(k=>(r[0]+' '+(x?.name||'')+' '+(x?.sku||'')).toUpperCase().includes(k))}):l.filter(r=>!day||r[1]===day)).sort((a,b)=>b[1].localeCompare(a[1])||a[0].localeCompare(b[0]));if(st.rpg*20>=rshown.length)st.rpg=0
 const lastd=ds.at(-1),box=(c,n)=>`<section><span class="key ${c==='SPX'?'sx':'jt'}">${c} ตีกลับ</span><b>${N(n)}</b><small>เลข · ${E(MN(m))}</small></section>`
 return `<section><div class="row"><div class="tabs">${ms.map(x=>`<button class="${x===m?'on':''}" data-a="rl" data-v="${x}">${E(MN(x))} <b>${N(R.filter(r=>r[1].startsWith(x)).length)}</b></button>`).join('')}</div></div></section>
 <div class="bigs">${box('J&T',l.length-sp)}${box('SPX',sp)}</div>
 <section><h2>เลขที่บริษัทรับคืน ตามชีตตีกลับ</h2><small>นับตามวันที่รับคืน ลงถึง ${D(lastd)} · เลขที่ลงซ้ำนับครั้งเดียว</small>
 <div class="grp" style="margin-top:12px"><b>${E(MN(m))} รับคืน ${N(l.length)} เลข</b><span class="key jt">J&T</span><span class="key sx">SPX</span><small>กดที่แท่งเพื่อดูเลขของวันนั้น</small></div>
 <div class="chart" style="height:310px">${ds.map(d=>{const v=g[d];return `<button class="col" data-a="rd" data-v="${d}" aria-pressed="${d===day}" ${d===day?'style="background:var(--ps)"':''} title="${D(d)} J&T ${N(v.j)} · SPX ${N(v.s)}">${N(v.j+v.s)}<div class="st">${v.s?`<i class="kf sx" style="height:${h(v.s)}px"></i>`:''}${v.j?`<i class="kf jt" style="height:${h(v.j)}px"></i>`:''}</div><span>${+d.slice(8)}</span></button>`}).join('')}</div>
 <div class="grp" style="margin-top:14px"><input id="rq" type="search" placeholder="ค้นหาเลขว่าตีกลับมาหรือยัง (ทุกเดือน)" aria-label="ค้นหาเลขรับคืน" value="${E(st.rq)}" style="flex:1 1 220px">${day&&!q?`<button data-a="rd" data-v="">ดูทั้งเดือน</button>`:''}<button data-a="csvr" ${rshown.length?'':'disabled'}>โหลดรายการนี้</button></div>
 <p style="margin-top:10px"><b>${q?'ผลค้นหาทุกเดือน':day?'รับคืน '+D(day):'รับคืนทั้งเดือน'} · ${N(rshown.length)} เลข</b></p>
 <div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>เลขพัสดุ</th><th>รับคืน</th><th>ส่งออก</th><th>สินค้า</th></tr></thead><tbody>${rshown.slice(st.rpg*20,st.rpg*20+20).map(([i,d])=>{const x=byId.get(i);return `<tr><td><b>${E(i)}</b><small>${cr(i)}</small></td><td>${D(d)}</td><td>${x?.scan?D(x.scan):'—'}</td><td class="t">${E(x?.name||'—')}<small>${E(x?.sku||'')}</small></td></tr>`}).join('')||`<tr><td colspan="4"><p class="empty">${q?'ไม่พบเลขนี้ในชีตตีกลับ':'ไม่มีเลข'}</p></td></tr>`}</tbody></table></div>${pager(rshown.length,st.rpg,'rpg')}</section>`
}
// แท็บ "ตามวันที่ส่ง · จากผลเช็ก" ถูกซ่อนไว้ตามที่ขอ 25 ธ.ค. 69 เปิดคืนได้โดยใส่ปุ่ม data-a=rt data-v=d กลับ
function returns(){
 const top=(sub,right)=>`<div class="row"><div><h1>ตีกลับ</h1><small>${sub}</small></div><div class="grp">${right}<button data-a="addret">เพิ่มเลขรับคืน</button></div></div>`
 if(st.rt==='m')return top('คิดจากเลขที่บริษัทรับคืนในแต่ละเดือน','')+retlog()
 const s0=sent(),ms=[...new Set(s0.map(x=>x.scan))].sort().reverse(),s=s0.filter(x=>!st.rm||x.scan===st.rm),un=s.filter(x=>x.cls==='none').length
 const P=prods(s).filter(p=>p.r).sort((a,b)=>st.sort==='n'?b.r-a.r||b.t-a.t:b.r/b.t-a.r/a.t||b.r-a.r),tp=prods(s).filter(p=>p.r).sort((a,b)=>b.r-a.r||b.r/b.t-a.r/a.t).slice(0,8),mx=Math.max(1,...tp.map(p=>p.r))
 const big=c=>{const a=s.filter(x=>x.c===c),r=a.filter(back),h=k=>r.filter(x=>x.cls===k).length,u=a.filter(x=>x.cls==='none').length;return `<section><span class="key ${c==='SPX'?'sx':'jt'}">${c} ตีกลับ</span><b>${a.length?pc(r.length,a.length):'—'}</b><small>${a.length?`${N(r.length)} จาก ${N(a.length)} เลข · ลงชีตแล้ว ${N(h('back'))} · ขนส่งบอกคืนแต่ยังไม่ลงชีต ${N(h('backx'))} · กำลังคืน ${N(h('coming'))}${u?`<br>ยังไม่เช็ก ${N(u)} เลข ตัวเลขนี้อาจเพิ่มขึ้น`:''}`:'ยังไม่มีไฟล์ของช่วงนี้'}</small></section>`}
 return top('คิดจากเลขที่ขนส่งรับไปในวันที่เลือก แล้วดูว่ากลับมากี่เลข'+(stat.last?' · ชีตรับคืนล่าสุดลงถึง '+D(stat.last):''),`<select id="rm" aria-label="วันที่ส่ง">${opt('','ส่งทุกวัน',st.rm)}${ms.map(d=>opt(d,'ส่ง '+D(d),st.rm)).join('')}</select>`)+`
 <div class="bigs">${big('J&T')}${big('SPX')}</div>
 ${un&&un<s.length?`<p class="note">มี ${N(un)} จาก ${N(s.length)} เลขที่ยังไม่ได้เช็กสถานะ เลือกวันที่เช็กครบแล้วจะได้ % ที่แม่นกว่า</p>`:''}
 <section><h2>สินค้าที่ตีกลับมากที่สุด</h2><small>ตัวเลขบนแท่งคือจำนวนชิ้นที่ตีกลับ</small>${tp.length?`<div class="chart">${tp.map(p=>`<div class="col" style="flex-basis:84px;max-width:130px" title="${E(p.name)} ${E(p.k)}">${N(p.r)}<div class="st"><i style="height:${Math.max(4,p.r/mx*240)}px;background:var(--p)"></i></div><span style="white-space:normal;text-align:center;line-height:1.25;height:2.5em;overflow:hidden">${E(p.name||p.k)}</span></div>`).join('')}</div>`:'<p class="empty">ยังไม่มีสินค้าตีกลับในช่วงนี้</p>'}</section>
 <section><div class="row"><h2>แยกตามสินค้า</h2><div class="seg"><button class="${st.sort==='n'?'on':''}" data-a="sort" data-v="n">จำนวนมากสุด</button><button class="${st.sort==='p'?'on':''}" data-a="sort" data-v="p">% มากสุด</button></div></div><small>ชื่อสินค้ามาจากไฟล์ J&T VIP ส่วนไฟล์ SPX ไม่มีชื่อสินค้า</small>
 <div class="scroll" style="margin-top:10px"><table class="stack"><thead><tr><th>สินค้า</th><th class="n">ส่ง</th><th class="n">ตีกลับ</th><th class="n">%</th></tr></thead><tbody>${P.map(p=>`<tr><td class="t"><b>${E(p.name||'—')}</b><small>${E(p.k)}</small></td><td class="n">${N(p.t)}</td><td class="n">${N(p.r)}</td><td class="n"><b>${pc(p.r,p.t)}</b>${p.t<20?'<small>ข้อมูลยังน้อย</small>':''}</td></tr>`).join('')||'<tr><td colspan="4"><p class="empty">ไม่มีข้อมูล</p></td></tr>'}</tbody></table></div></section>`
}

// ---------- เงิน COD ----------
const B2=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2}),A4=a=>(/^SPX/.test(a)?'SPX ':'J&T ')+String(a).slice(-4)
const plus=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10)
function slips(){return [...stat.slip.values()].map(b=>{const o=stat.okd.get(b.no),got=o&&o.got!=null?o.got:null;return {...b,got,mis:o?.mis||'',by:o?.at,sh:got==null?0:Math.round((b.paid-got)*100)/100}}).sort((a,b)=>b.d.localeCompare(a.d)||a.acc.localeCompare(b.acc))}
// เซ็นรับแล้วแต่ไม่อยู่ในใบโอน: J&T โอนวันถัดจากวันเซ็นรับ จึงฟันธงว่าต้องทวงเฉพาะเมื่อมีใบโอนของวันถัดไปแล้ว ถ้าไม่มีใบ = ยังไม่ได้โยนไฟล์
function codCheck(){
 const have=new Set([...stat.slip.values()].map(b=>b.acc+b.d)),late=[],need={},diff=[]
 for(const x of all){const e=stat.exp.get(x.id);if(x.c!=='J&T'||x.cls!=='done'||!e||stat.paid.has(x.id)||!x.chk?.last)continue
  const on=x.chk.last.slice(0,10),a=acc(x);if(gap(on,today())<=3)continue
  if(have.has(a+plus(on,1)))late.push({id:x.id,on,a,e,x});else{const g=need[a+plus(on,1)]??={a,d:plus(on,1),n:0,v:0};g.n++;g.v+=e}}
 for(const [id,p] of stat.paid){const e=stat.exp.get(id);if(e!=null&&Math.abs(e-p.v)>.005)diff.push({id,on:p.on,a:p.acc,e,v:p.v,d:p.d,x:byId.get(id)})}
 return {late:late.sort((a,b)=>a.on.localeCompare(b.on)),need:Object.values(need).sort((a,b)=>a.d.localeCompare(b.d)),diff}
}
function cod(){
 const S=slips(),top=`<div><h1>เงิน COD</h1><small>เทียบใบโอนเงินของขนส่งกับยอดที่เข้าธนาคาร แล้วติ๊กว่าได้รับ</small></div>`
 if(!S.length)return top+'<section class="empty"><h2>ยังไม่มีใบโอนเงิน COD</h2><p>โยนใบโอน COD ของ J&T (COD-VIP….xls) หรือช้อปปี้ (…cod_report.xlsx) เข้ามาได้เลย</p><br><button class="pri" data-a="upload">นำเข้าไฟล์</button></section>'
 const ms=[...new Set(S.map(b=>b.d.slice(0,7)))].sort(),m=ms.includes(st.cm)?st.cm:ms.at(-1),L=S.filter(b=>b.d.startsWith(m)),F={all:()=>true,ok:b=>b.got!=null,wait:b=>b.got==null,short:b=>b.sh>0},sum=(l,k)=>l.reduce((a,b)=>a+(b[k]||0),0),ok=L.filter(F.ok),wt=L.filter(F.wait),bad=L.filter(F.short),lst=L.filter(F[st.cf])
 const g={};for(const b of L){const o=g[b.d]??={y:0,w:0,s:0};if(b.got==null)o.w+=b.paid;else{o.y+=Math.min(b.got,b.paid);o.s+=Math.max(0,b.sh)}}
 const ds=Object.keys(g).sort(),mx=Math.max(1,...ds.map(d=>g[d].y+g[d].w+g[d].s)),h=v=>v?Math.max(3,v/mx*215):0
 const C=codCheck(),q=st.cq.trim().toUpperCase(),T=st.cl==='diff'?C.diff:C.late;cshown=T;if(st.cpg*20>=T.length)st.cpg=0
 const find=q?q.split(/[\s,;]+/).filter(Boolean).slice(0,30).map(i=>{const p=stat.paid.get(i),e=stat.exp.get(i),b=p&&S.find(s=>s.no===p.no),x=byId.get(i),no=b&&b.mis.split(' ').includes(i);return `<div class="li"><div><b>${E(i)}</b><small>${p?`${E(A4(p.acc))} · โอน ${D(p.d)} · ลูกค้ารับ ${D(p.on)} · ${B2(p.v)} บาท${e!=null&&e!==p.v?' · ตั้ง COD ไว้ '+B2(e):''}`:`ยังไม่อยู่ในใบโอนที่โยนเข้ามา${e?' · ตั้ง COD ไว้ '+B2(e)+' บาท':''}${x?.scan?' · '+CK[x.cls][0]:''}`}</small></div><span class="bd ${p?no?'r':b.got==null?'a':'g':'r'}">${p?no?'ติ๊กว่าไม่ได้รับ':b.got==null?'โอนแล้ว รอเช็กเงินเข้า':'ได้รับแล้ว':'ไม่พบในใบโอน'}</span></div>`}).join(''):''
 return `<div class="row">${top}<div class="grp"><select id="cm" aria-label="เดือนที่โอน">${ms.slice().reverse().map(x=>opt(x,MN(x),m)).join('')}</select></div></div>
 <div class="cards">${[['all','ขนส่งแจ้งโอน',sum(L,'paid'),'cp',N(L.length)+' ใบ · '+N(sum(L,'n'))+' เลข'],['ok','ได้รับจริงแล้ว',sum(ok,'got'),'cg',N(ok.length)+' ใบ'],['wait','รอเช็กเงินเข้า',sum(wt,'paid'),'ca',N(wt.length)+' ใบ'],['short','เงินขาด',sum(bad,'sh'),'cr',N(bad.length)+' ใบ']].map(([k,l,v,c,t])=>card(l,v,t,c,'cf:'+k,st.cf===k)).join('')}</div>
 <section><div class="row"><div><h2>ใบโอนจากขนส่ง</h2><small>ติ๊กเมื่อเห็นเงินเข้าธนาคารแล้ว ถ้าเข้าไม่ครบให้แก้ยอดในช่องเงินเข้าจริง</small></div></div>
 ${lst.map(b=>{const dn=b.got!=null;return `<div class="slip"><input class="tick" type="checkbox" data-ct="${E(b.no)}" ${dn?'checked':''} aria-label="ได้รับเงินแล้ว ${E(A4(b.acc))} ${D(b.d)}"><div class="nm"><b>${E(A4(b.acc))} · โอน ${D(b.d)}</b><small>${N(b.n)} เลข · ${E(b.bank)}${b.offset?' · หักค่าส่ง '+B2(b.offset):''}</small></div><div class="am"><small>ขนส่งแจ้งโอน</small><b>${B2(b.paid)}</b></div><div class="am"><small>เงินเข้าจริง</small>${dn?`<input type="number" min="0" step="0.01" data-cg="${E(b.no)}" value="${b.got}" aria-label="เงินเข้าจริง">`:'<b class="mut">ยังไม่ติ๊ก</b>'}</div><div class="en"><span class="bd ${dn?b.sh>0?'r':b.sh<0?'a':'g':'a'}">${dn?b.sh>0?'ขาด '+B2(b.sh):b.sh<0?'เกิน '+B2(-b.sh):'ได้รับครบ':'รอเช็ก'}</span><button class="lnk" data-a="codv" data-v="${E(b.no)}">ดูรายเลข</button></div></div>`}).join('')||'<p class="empty">ไม่มีใบโอนในกลุ่มนี้</p>'}</section>
 <div class="two"><section><h2>เงินโอนรายวัน</h2><div class="grp" style="margin-top:8px"><span class="key" style="--k:#17ad86">ได้รับแล้ว</span><span class="key" style="--k:#f0a63a">รอเช็ก</span><span class="key" style="--k:#ce3859">ขาด</span></div>
 <div class="chart" style="height:280px">${ds.map(d=>{const v=g[d];return `<div class="col" style="flex-basis:52px" title="${D(d)} ได้รับ ${B2(v.y)} · รอเช็ก ${B2(v.w)} · ขาด ${B2(v.s)}">${N(Math.round(v.y+v.w+v.s))}<div class="st">${[[v.s,'#ce3859'],[v.w,'#f0a63a'],[v.y,'#17ad86']].map(([n,c])=>n?`<i style="height:${h(n)}px;background:${c}"></i>`:'').join('')}</div><span>${+d.slice(8)}</span></div>`}).join('')}</div></section>
 <section><h2>แยกตามรหัส</h2><small>ได้รับแล้ว / แจ้งโอน</small>${[...new Set(L.map(b=>b.acc))].sort().map(a=>{const l=L.filter(b=>b.acc===a),y=sum(l,'got'),v=sum(l,'paid');return `<div class="cr2"><div class="row"><b>${E(A4(a))}</b><span><b>${B2(y)}</b> / ${B2(v)}</span></div><div class="bar"><i style="width:${v?Math.min(100,100*y/v):0}%;background:#17ad86"></i></div></div>`}).join('')}
 <label for="cq" style="display:block;margin:20px 0 6px;font-weight:600">เลขนี้เงินมาหรือยัง</label><input id="cq" type="search" placeholder="ใส่เลขพัสดุ" value="${E(st.cq)}" style="width:100%">${find}</section></div>
 <section><h2>ต้องทวงขนส่ง</h2><small>เทียบทีละเลขกับยอด COD ในไฟล์ VIP และผลเช็กว่าลูกค้าเซ็นรับแล้ว · J&T</small>
 <div class="tabs" style="margin-top:10px"><button class="${st.cl==='diff'?'':'on'}" data-a="cl" data-v="late">เซ็นรับเกิน 3 วัน เงินยังไม่มา <b>${N(C.late.length)}</b></button><button class="${st.cl==='diff'?'on':''}" data-a="cl" data-v="diff">ยอดโอนไม่ตรง <b>${N(C.diff.length)}</b></button></div>
 ${C.need.length?`<p class="note" style="margin-top:12px">ยังไม่มีใบโอนของวันเหล่านี้ เลยยังบอกไม่ได้ว่าเงินมาหรือยัง: ${C.need.slice(-8).map(n=>`${E(A4(n.a))} โอนราว ${D(n.d)} (${N(n.n)} เลข ${B2(n.v)} บาท)`).join(' · ')}${C.need.length>8?` และก่อนหน้านั้นอีก ${N(C.need.length-8)} ใบ`:''}</p>`:''}
 ${!stat.exp.size?'<p class="note" style="margin-top:12px">ยังไม่มียอด COD ให้เทียบ โยนไฟล์ J&T VIP เดิมซ้ำหนึ่งรอบ เว็บจะเก็บยอด COD ให้ โดยไม่นับเลขซ้ำ</p>':''}
 ${T.length?`<p class="row" style="margin-top:12px"><b>${N(T.length)} เลข · ${B2(T.reduce((a,r)=>a+(st.cl==='diff'?r.e-r.v:r.e),0))} บาท</b><button data-a="csvc">โหลดรายการนี้</button></p><div class="scroll" style="margin-top:8px"><table class="stack"><thead><tr><th>เลขพัสดุ</th><th>สินค้า</th><th>ลูกค้าเซ็นรับ</th><th class="n">ตั้ง COD</th><th class="n">โอนมา</th></tr></thead><tbody>${T.slice(st.cpg*20,st.cpg*20+20).map(r=>`<tr data-a="open" data-v="${E(r.id)}"><td><b>${E(r.id)}</b><small>${E(A4(r.a))}</small></td><td class="t">${E(r.x?.name||'—')}</td><td>${D(r.on)}</td><td class="n">${B2(r.e)}</td><td class="n"><b class="cr">${r.v==null?'ยังไม่มา':B2(r.v)}</b></td></tr>`).join('')}</tbody></table></div>${pager(T.length,st.cpg,'cpg')}`:'<p class="empty">ไม่มีเลขที่ต้องทวงจากไฟล์ที่มีตอนนี้</p>'}</section>`
}
let cshown=[]
function codView(no){const b=slips().find(x=>x.no===no);if(!b)return;const ms=new Set(b.mis.split(' ')),R=b.list.split(';').map(r=>r.split(',')),cn=stat.cname.get(no),sm=Math.round((b.paid-R.reduce((a,r)=>a+(ms.has(r[0])?+r[1]:0),0))*100)/100
 pop(E(A4(b.acc))+' · โอน '+D(b.d),`<p style="margin:8px 0"><small>${E(no)}<br>เอาติ๊กออกเฉพาะเลขที่เงินไม่มา แล้วกดบันทึก ยอดเข้าจริงจะคิดให้เอง</small></p>${b.got!=null&&b.got!==sm?`<p class="note">ตอนนี้พิมพ์ยอดเข้าจริงไว้ ${B2(b.got)} บาท ต่างจากที่ติ๊กรายเลข ถ้ากดบันทึกตรงนี้จะใช้ยอดจากที่ติ๊กแทน</p>`:''}<p class="row" style="position:sticky;top:-22px;background:var(--box);padding:10px 0;z-index:1"><b style="font-size:20px"><span id="cvs">${B2(sm)}</span> / ${B2(b.paid)}</b><button class="pri" data-a="codsave" data-v="${E(no)}">บันทึกว่าได้รับ</button></p>
 ${R.map(([i,v,d])=>{const e=stat.exp.get(i),x=byId.get(i);return `<label class="li" style="margin:0;font-weight:400;grid-template-columns:auto minmax(0,1fr) auto"><input class="tick" type="checkbox" data-cv="${E(i)}" data-n="${v}" ${ms.has(i)?'':'checked'}><div><b>${E(i)}</b><small>ลูกค้ารับ ${D(d)}${x?.name?' · '+E(x.name):''}${cn?.get(i)?' · '+E(cn.get(i)):''}${e!=null&&Math.abs(e-v)>.005?` · <span class="cr">ตั้ง COD ไว้ ${B2(e)}</span>`:''}</small></div><b>${B2(v)}</b></label>`}).join('')}`)}
async function codSet(no,got,mis){await add({k:'codok',no,got,mis:mis||''});build()}

// ---------- หน้าต่าง ----------
const pop=(t,b)=>{const g=$('dlg');g.innerHTML=`<div class="row"><h2>${t}</h2><button class="lnk" data-a="close">ปิด</button></div>${b}<p id="err" class="cr" role="alert"></p>`;if(!g.open)g.showModal();g.scrollTop=0}
const toast=t=>{$('toast').textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>$('toast').textContent='',4500)}
const acts=[[3,'ของหมด · ตัดออกจากยอด'],[2,'แพ็คต่อ'],[8,'พิมพ์ใหม่ · ใช้เลขเดิม'],[7,'ใบงานหาย'],[1,'แพ็คแล้ว รอสแกน'],[16,'ลูกค้ายกเลิก · ไม่กลับมาค้างอีก'],[10,'ปิดงาน ไม่ส่งแล้ว'],[0,'กลับไปเหลือต้องจัดการ']]
function form(ids){return `<label for="to">เปลี่ยนสถานะเป็น</label><select id="to">${opt('','เลือกสถานะ',null)}${acts.map(([v,l])=>opt(String(v),l)).join('')}</select><label for="when">วันที่</label><input id="when" type="date" value="${today()}" max="${today()}"><label for="why">หมายเหตุ</label><input id="why" maxlength="120" placeholder="ไม่ใส่ก็ได้"><br><br><button class="pri" data-a="save" data-v="${E(ids.join(','))}">บันทึก ${N(ids.length)} เลข</button>`}
function openOne(id){const x=byId.get(id);if(!x)return
 pop(E(id),`<p>${E(x.c)}${x.name?' · '+E(x.name)+' '+E(x.sku):''}</p><p class="grp" style="margin-top:8px"><span class="bd ${TC[x.s]}">${E(LB[x.s])}</span>${x.can&&x.scan?'<span class="bd r">ยกเลิกแล้ว แต่ขนส่งรับไป</span>':''}${x.nos?'<span class="bd a">ขนส่งไม่ได้ยิงที่บริษัท · ไปยิงที่สาขา</span>':''}${x.scan?`<span class="bd ${ck(x)[1]}">${ck(x)[0]}</span>`:''}</p>
 ${pend(x)||(x.d&&!x.scan)?form([id]):''}
 ${x.scan?`<label>ติดตามหลังส่ง</label><p>${x.chk?`${x.chk.last?'เคลื่อนไหวล่าสุด '+E(x.chk.last)+' · ':''}${E(x.chk.txt)} · เช็กเมื่อ ${D(x.chk.on)}`:'ยังไม่มีผลเช็ก'}${x.ret?' · บริษัทรับคืน '+D(x.ret):''}</p>${['lost','recheck','wait'].includes(x.cls)||x.claim?`<label for="cst">การเคลม</label><select id="cst">${opt('','ยังไม่ส่งเคลม',x.claim?.st||'')}${Object.entries(CL).map(([k,v])=>opt(k,v,x.claim?.st)).join('')}</select><label for="cno">หมายเหตุเคลม</label><input id="cno" maxlength="120" value="${E(x.claim?.note||'')}"><br><br><button class="pri" data-a="claim" data-v="${E(id)}">บันทึกการเคลม</button>`:''}`:''}
 ${stat.paid.has(id)||stat.exp.get(id)?`<label>เงิน COD</label><p>${stat.exp.get(id)?'ตั้งไว้ '+B2(stat.exp.get(id))+' บาท · ':''}${stat.paid.has(id)?`ขนส่งโอนมา ${B2(stat.paid.get(id).v)} บาท เมื่อ ${D(stat.paid.get(id).d)}`:'ยังไม่อยู่ในใบโอนที่โยนเข้ามา'}</p>`:''}
 <label>ประวัติ</label>${x.h.slice().reverse().map(e=>`<div class="li" style="display:block"><small>${D(e.d)}</small><b>${e.s===-1?'อยู่ในไฟล์พร้อมส่ง':e.s===-2?'ข้อมูลสถานะจากไฟล์':E(LB[e.s])}</b><small>${E(e.note)}</small></div>`).join('')}`)}
const drop='<div id="drop" data-a="pickf" role="button" tabindex="0"><svg viewBox="0 0 24 24"><path d="M12 3v12M17 8l-5-5-5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg><br><b>ลากไฟล์มาวาง หรือกดเลือกไฟล์</b><br><small>โยนทีละไฟล์หรือหลายไฟล์พร้อมกันก็ได้ ยอดขึ้นเองทันที</small></div>'
let upF=false
const upF1=()=>{upF=true;pop('โยนไฟล์เข้าหน้าไม่เคลื่อนไหว',`<br>${drop}<div id="res"></div><p style="margin-top:14px"><small>หน้านี้ดูแค่ J&T ใช้ไฟล์ J&T VIP ของวันที่อยากติดตาม ไฟล์เดิมที่เคยโยนเทียบยอดส่งแล้วก็โยนซ้ำตรงนี้ได้ ยอดไม่เบิ้ล</small></p>`)}
const upload=()=>{upF=false;pop('นำเข้าไฟล์',`<br>${drop}<div id="res"></div><p style="margin-top:14px"><small>รู้จักเอง: ไฟล์รวมส่ง (ชื่อขึ้นต้นด้วยวันที่ เช่น 24.12.69) · ไฟล์ของเข้า (เช่น ของเข้า24.12.69 ไม่ต้องเปลี่ยนชื่อ) · J&T VIP · SPX · ไฟล์ผลเช็กสถานะ · ไฟล์ตีกลับ · ใบโอนเงิน COD ของ J&T และช้อปปี้<br>เก็บเฉพาะเลขพัสดุ สินค้า วันที่ ยอด COD และสถานะ ส่วนใบโอน COD เก็บชื่อลูกค้าด้วย ไม่เก็บเบอร์และที่อยู่<br>ไฟล์ที่โยนตรงนี้ใช้เทียบยอดส่ง ไม่ไปขึ้นหน้าไม่เคลื่อนไหว ถ้าจะติดตาม ให้กดโยนไฟล์ในหน้านั้น</small></p>`)}
function hist(){const g={};for(const b of docs)if(b.file||b.k==='act')(g[b.grp||b._id]??=[]).push(b)
 pop('ประวัตินำเข้า','<button data-a="backup" style="margin:12px 0">สำรองข้อมูลทั้งหมด</button>'+(Object.entries(g).sort((a,b)=>a[1][0].at<b[1][0].at?1:-1).slice(0,40).map(([k,v])=>{const b=v[0],n=v.reduce((s,x)=>s+(x.n||0),0);return `<div class="li"><div><b>${E(b.file||'เปลี่ยนสถานะเป็น '+LB[b.dict[0][1]])}</b><small>${N(n)} เลข · ${new Date(b.at).toLocaleString('th-TH',{timeZone:'Asia/Bangkok',dateStyle:'medium',timeStyle:'short'})}${b.off?' · ยกเลิกแล้ว':''}</small></div>${b.old?'':`<button data-a="off" data-v="${E(k)}">${b.off?'นำกลับมา':'ยกเลิก'}</button>`}</div>`}).join('')||'<p class="empty">ยังไม่มีประวัติ</p>'))}

// ---------- บันทึก ----------
let seq=0
const newId=()=>new Date().toISOString().replace(/\D/g,'')+'-'+String(++seq).padStart(3,'0')+Math.random().toString(36).slice(2,6)
async function add(b){if(!db)throw Error('ยังเชื่อมต่อข้อมูลไม่ได้');const id=newId(),v={at:new Date().toISOString(),...b}
 for(let t=0;;t++)try{await db.doc('log/'+id).set(v);break}catch(e){if(t||e.code!=='unavailable')throw Error({quota_exceeded:'พื้นที่เก็บข้อมูลเต็ม',invalid_argument:'บัญชีนี้ไม่มีสิทธิ์บันทึก หรือข้อมูลใหญ่เกินไป'}[e.code]||'บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');await new Promise(r=>setTimeout(r,900))}
 if(!docs.some(d=>d._id===id))docs.push({...v,_id:id})}
async function addRows(b,rows){const grp=newId();for(let i=0;i<rows.length;i+=4000)await add({...b,grp,n:Math.min(4000,rows.length-i),rows:rows.slice(i,i+4000).join(';')})}

// ---------- อ่านไฟล์ ----------
const cl=v=>String(v??'').trim().toUpperCase(),ts=v=>v instanceof Date?v.toISOString().slice(0,19).replace('T',' '):String(v??'').trim(),okId=i=>/^[A-Z0-9_-]{6,30}$/.test(i)
function dmy(v){if(v instanceof Date)return v.toISOString().slice(0,10);const s=String(v??'').trim();let m=s.match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return m[0];m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{2,4})/);if(!m)return '';let y=+m[3];if(y<100)y+=y>50?2500:2000;if(y>2400)y-=543;return `${y}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`}
const kind=t=>/^สูญหาย/.test(t)?'L':/ส่งคืนสำเร็จ|เซ็นรับพัสดุตีกลับ|ตีกลับ.*เซ็นรับ|บอกคืน/.test(t)?'R':/ตีกลับ|ส่งคืน|return/i.test(t)?'B':/ยังไม่เซ็นรับ/.test(t)?'O':/เซ็นรับ|จัดส่งสำเร็จ|delivered/i.test(t)?'S':'O'
const TM=['มกราคม','กุมภาพันธ์','มีนาคม','เมษายน','พฤษภาคม','มิถุนายน','กรกฎาคม','สิงหาคม','กันยายน','ตุลาคม','พฤศจิกายน','ธันวาคม']
function table(){const D=[],ix=new Map();return {D,i(x){const k=JSON.stringify(x);if(!ix.has(k)){ix.set(k,D.length);D.push(x)}return ix.get(k)}}}
// อ่าน .xls (BIFF8) -> [{name,rows}]
function readXls(u8){
 const v=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),SS=1<<v.getUint16(30,1),END=0xFFFFFFFA,off=i=>(i+1)*SS
 const fs=[];for(let i=0;i<109;i++){const x=v.getUint32(76+i*4,1);if(x<END)fs.push(x)}
 for(let d=v.getUint32(68,1),k=v.getUint32(72,1);k-->0&&d<END;){for(let i=0;i<SS/4-1;i++){const x=v.getUint32(off(d)+i*4,1);if(x<END)fs.push(x)}d=v.getUint32(off(d)+SS-4,1)}
 const next=i=>v.getUint32(off(fs[i/(SS/4)|0])+(i%(SS/4))*4,1)
 const chain=(i,n)=>{const p=[];for(let k=0;i<END&&k<1e6;k++){p.push(u8.subarray(off(i),off(i)+SS));i=next(i)}const o=new Uint8Array(p.length*SS);p.forEach((x,k)=>o.set(x,k*SS));return n==null?o:o.subarray(0,n)}
 const dir=chain(v.getUint32(48,1)),dv=new DataView(dir.buffer),es=[]
 for(let i=0;i+128<=dir.length;i+=128){const n=dv.getUint16(i+64,1);let s='';for(let k=0;k<n-2;k+=2)s+=String.fromCharCode(dv.getUint16(i+k,1));es.push({s,t:dir[i+66],st:dv.getUint32(i+116,1),sz:dv.getUint32(i+120,1)})}
 const e=es.find(x=>/^(Workbook|Book)$/i.test(x.s));if(!e)throw Error('ไม่ใช่ไฟล์ xls')
 let b
 if(e.sz>=v.getUint32(56,1))b=chain(e.st,e.sz)
 else{const root=chain(es.find(x=>x.t===5).st),mf=chain(v.getUint32(60,1)),mv=new DataView(mf.buffer);b=new Uint8Array(e.sz);for(let i=e.st,k=0;i<END&&k<e.sz;k+=64){b.set(root.subarray(i*64,i*64+Math.min(64,e.sz-k)),k);i=mv.getUint32(i*4,1)}}
 const w=new DataView(b.buffer,b.byteOffset,b.byteLength),R=[]
 for(let p=0;p+4<=b.length;){const t=w.getUint16(p,1),n=w.getUint16(p+2,1);if(!t&&!n)break;R.push([t,p+4,n]);p+=4+n}
 const str=(p,n,wide)=>{let s='';for(let k=0;k<n;k++)s+=String.fromCharCode(wide?w.getUint16(p+k*2,1):b[p+k]);return s}
 const sst=[],sheets=[];let cur=null
 const rk=x=>{let n;if(x&2)n=x>>2;else{const d=new DataView(new ArrayBuffer(8));d.setInt32(4,x&~3);d.setInt32(0,0);const q=new DataView(new ArrayBuffer(8));q.setUint32(0,(x&~3)>>>0);n=q.getFloat64(0)}return x&1?n/100:n}
 const put=(r,c,x)=>{(cur.rows[r]??=[])[c]=x}
 let si=-1;const bs=[]
 R.forEach(([t,p,n],i)=>{
  if(t===0x85)bs.push(str(p+8,b[p+6],b[p+7]&1))
  else if(t===0xFC){const seg=[[p,p+n]];for(let k=i+1;R[k]?.[0]===0x3C;k++)seg.push([R[k][1],R[k][1]+R[k][2]])
   let g=0,q=p+8;const tot=w.getUint32(p+4,1),adv=()=>{if(q>=seg[g][1]&&seg[g+1])q=seg[++g][0]}
   for(let c=0;c<tot;c++){adv();const len=w.getUint16(q,1);let fl=b[q+2];q+=3;let rn=0,ex=0;if(fl&8){rn=w.getUint16(q,1);q+=2}if(fl&4){ex=w.getUint32(q,1);q+=4}
    let s='',left=len;while(left){if(q>=seg[g][1]){if(!seg[g+1])break;q=seg[++g][0];fl=b[q++]}const wd=fl&1,m=Math.min(left,(seg[g][1]-q)>>wd);s+=str(q,m,wd);q+=m<<wd;left-=m}
    sst.push(s);let sk=rn*4+ex;while(sk>0){const m=Math.min(sk,seg[g][1]-q);q+=m;sk-=m;if(sk){if(!seg[g+1])break;q=seg[++g][0]}}}}
  else if(t===0x809){if(w.getUint16(p+2,1)===0x10){cur={name:bs[++si],rows:[]};sheets.push(cur)}else cur=null}
  else if(cur){const r=n>5&&w.getUint16(p,1),c=n>5&&w.getUint16(p+2,1)
   if(t===0xFD)put(r,c,sst[w.getUint32(p+6,1)]);else if(t===0x203)put(r,c,w.getFloat64(p+6,1));else if(t===0x27E)put(r,c,rk(w.getInt32(p+6,1)))
   else if(t===0xBD)for(let k=0;k<(n-6)/6;k++)put(r,c+k,rk(w.getInt32(p+6+k*6,1)))
   else if(t===0x204)put(r,c,str(p+9,w.getUint16(p+6,1),b[p+8]&1));else if(t===6&&w.getUint16(p+12,1)!==0xFFFF)put(r,c,w.getFloat64(p+6,1))}})
 return sheets.map(s=>({name:s.name,rows:Array.from(s.rows,r=>Array.from(r||[],x=>x??''))}))
}
function parseCod(rows,file){
 const at=k=>{for(const r of rows){const i=r.findIndex(c=>String(c??'').trim()===k);if(i>=0)return String(r.slice(i+1).find(c=>String(c??'').trim())??'').trim()}return ''},nu=v=>+String(v??'').replace(/[^\d.-]/g,'')
 const no=(rows.flat().map(c=>String(c??'')).find(c=>/COD-VIP\d+/.test(c))||file.name).match(/COD-VIP\d+/)?.[0]||file.name,ac=rows.flat().map(c=>String(c??'').trim()).find(c=>/^VIP\d{10}$/.test(c))||'',d=dmy(at('Transfer Date'))
 const hi=rows.findIndex(r=>r.some(c=>/^Tracking no/i.test(String(c??'').trim()))&&r.some(c=>/^COD Amount/i.test(String(c??'').trim())));if(hi<0||!d||!ac)throw Error('ใบโอน COD ไฟล์นี้หัวตารางไม่ตรงแบบที่รู้จัก')
 const h=rows[hi].map(c=>String(c??'').trim()),ci=h.findIndex(c=>/^Tracking no/i.test(c)),ca=h.findIndex(c=>/^COD Amount/i.test(c)),cd=h.findIndex(c=>/^Destination/i.test(c)),cp=h.findIndex(c=>/^Recipient Name/i.test(c)),nm=[],out=[];let s=0
 for(const r of rows.slice(hi+1)){const id=cl(r[ci]);if(!/^\d{12}$/.test(id))continue;const v=nu(r[ca]);if(!Number.isFinite(v))throw Error('อ่านยอดเงินของเลข '+id+' ไม่ได้');s+=v;out.push([id,v,dmy(ts(r[cd]))].join(','));const p=cp<0?'':String(r[cp]??'').replace(/[;,\s]+/g,' ').trim().slice(0,60);if(p)nm.push(id+','+p)}
 s=Math.round(s*100)/100;const tt=nu(at('Total COD Amount'))||s,offset=nu(at('Freight Offset Amount'))||0,ap=at('Actual Amount Paid'),paid=ap?nu(ap):Math.round((tt-offset)*100)/100
 if(!out.length)throw Error('ไม่พบเลขพัสดุในใบโอน COD')
 return {cod:{no,acc:ac,d,bank:at('COD Bank name'),total:tt,offset,paid,n:out.length,list:out.join(';')},sum:s,nm}}
// ใบโอน COD ของช้อปปี้ (ns_sellers_cod_report): ดูจากหัวตาราง ไม่ดูชื่อไฟล์ แยกใบตามบัญชีและวันที่โอน
const spxCodAt=rows=>rows.slice(0,10).findIndex(r=>{const h=r.map(c=>String(c??'').trim());return h.includes('COD remittance date')&&h.includes('Tracking no')&&h.includes('COD amount')})
function parseSpxCod(rows,hi){
 const h=rows[hi].map(c=>String(c??'').trim()),c=k=>h.indexOf(k),ci=c('Tracking no'),ca=c('COD amount'),cr=c('COD remittance date'),cd=c('Delivered date'),cb=c('Bank'),ac=c('Account ID'),cp=c('Buyer name'),nu=v=>+String(v??'').replace(/,/g,'').trim(),g=new Map()
 for(const r of rows.slice(hi+1)){const id=cl(r[ci]);if(!okId(id)||!/\d/.test(id))continue;const v=nu(r[ca]),d=dmy(ts(r[cr])),acc='SPX'+String(r[ac]??'').trim();if(!d||String(r[ca]??'').trim()===''||!Number.isFinite(v))throw Error('อ่านยอดเงินหรือวันโอนของเลข '+id+' ไม่ได้')
  const k=acc+'|'+d,o=g.get(k)||g.set(k,{acc,d,bank:String(r[cb]??'').trim(),s:0,out:[],nm:[],ids:new Set()}).get(k);if(o.ids.has(id))throw Error('เลข '+id+' ซ้ำในใบโอนเดียวกัน');o.ids.add(id);o.s+=v;o.out.push([id,v,dmy(ts(r[cd]))].join(','));const p=cp<0?'':String(r[cp]??'').replace(/[;,\s]+/g,' ').trim().slice(0,60);if(p)o.nm.push(id+','+p)}
 if(!g.size)throw Error('ไม่พบเลขพัสดุในใบโอน COD')
 const top=rows.slice(0,hi).flat(),ti=top.findIndex(x=>/^Total Amount/i.test(String(x??'').trim())),head=ti<0?NaN:nu(top.slice(ti+1).find(x=>String(x??'').trim()!==''))
 return {cods:[...g.values()].map(o=>{const s=Math.round(o.s*100)/100,tt=g.size===1&&Number.isFinite(head)?head:s,base='SPX-'+o.acc.slice(3)+'-'+o.d,old=[...stat.slip.values()].filter(b=>b.acc===o.acc&&b.d===o.d);let no=base
  for(const b of old){const L=new Set(b.list.split(';').map(x=>x.split(',')[0])),n=[...o.ids].filter(i=>L.has(i)).length;if(n===o.ids.size&&n===L.size&&Math.abs(b.total-tt)<.005){no=b.no;break}if(n)throw Error(`ใบโอนช้อปปี้วันที่ ${D(o.d)} มีในเว็บแล้ว แต่ไฟล์นี้เลขหรือยอดไม่เหมือนเดิม ยังไม่ได้บันทึก`);no=base+'-'+(old.length+1)}
  return {cod:{no,acc:o.acc,d:o.d,bank:o.bank,total:tt,offset:0,paid:tt,n:o.out.length,list:o.out.join(';')},sum:s,nm:o.nm}})}}
const tabsOf=async file=>[...new DOMParser().parseFromString(fflate.strFromU8(fflate.unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:f=>f.name==='xl/workbook.xml'})['xl/workbook.xml']),'text/xml').getElementsByTagName('sheet')].map(x=>x.getAttribute('name'))
async function parse(file){
 const xl=/\.xlsx$/i.test(file.name),old=/\.xls$/i.test(file.name);let rows=old?readXls(new Uint8Array(await file.arrayBuffer()))[0].rows:xl?await readXlsxFile(file):Papa.parse(await file.text(),{skipEmptyLines:'greedy'}).data,T=table(),out=[],h=(rows[0]||[]).map(x=>String(x??'').trim())
 if(xl&&/^Report Download Time/.test(h[0]||'')&&rows.length===1){const z=fflate.unzipSync(new Uint8Array(await file.arrayBuffer())),p='xl/worksheets/sheet1.xml';z[p]=fflate.strToU8(fflate.strFromU8(z[p]).replace(/<dimension\b[^>]*>(?:<\/dimension>)?/,''));rows=await readXlsxFile(fflate.zipSync(z,{level:0}).buffer)}
 const sc=spxCodAt(rows);if(sc>=0)return parseSpxCod(rows,sc)
 if(rows.slice(0,20).some(r=>r.some(c=>/COD REMITTANCE/i.test(String(c??'')))))return parseCod(rows,file)
 if(old&&h[1]!=='หมายเลข AWB')throw Error('ไฟล์ .xls นี้ไม่ใช่ใบโอน COD เปิดแล้วบันทึกเป็น .xlsx ก่อนโยนเข้ามา')
 if(h[1]==='หมายเลข AWB'&&h[2]==='เวลาที่บันทึก'){
  const acc=(file.name.match(/VIP\d+/)||[''])[0],gi=h.findIndex(x=>/ชื่อสินค้า/.test(x)),gc=h.findIndex(x=>/^ยอดเงิน ?COD/i.test(x)),cx=[],names=[],nx=new Map(),ds=new Set()
  for(const r of rows.slice(1)){const id=cl(r[1]),t=ts(r[2]);if(!okId(id)||!/^\d{4}-/.test(t))continue
   if(gc>=0){const v=+String(r[gc]??'').replace(/,/g,'')||0;if(v&&stat.exp?.get(id)!==v)cx.push(id+','+v)}
   const d=t.slice(0,10),e=byId.get(id);(out.ids??=[]).push(id);const raw=gi<0?'':String(r[gi]??'').trim(),[nm,...sk]=raw.split(/\s*sku:/),pn=nm.trim()+'|'+sk.join('; ').replace(/;\s*$/,'').trim()
   if(e?.scan&&e.h.some(y=>y.s===6&&y.d===d)&&(e.name||!raw)){out.dup=(out.dup||0)+1;ds.add(d);continue}
   if(raw&&!nx.has(pn)){nx.set(pn,names.length+1);names.push(pn)}
   ds.add(d);out.push([id,T.i([d,6,'J&T','AWB ~ '+acc,'']),t.slice(11),raw?nx.get(pn):''].join(','))}
  return {k:'scan',cx,dict:T.D,names:['',...names],out,label:'J&T รับแล้ว '+[...ds].map(D).join(', '),days:ds}}
 if(/^Report Download Time/.test(h[0]||'')){
  if(rows[1]?.[0]!=='Tracking No.'||rows[1]?.[10]!=='Actual Pickup/Drop Off Time')throw Error('หัวตาราง SPX ไม่ตรงแบบที่รู้จัก')
  const ds=new Set();let no=0
  for(const r of rows.slice(3)){const id=cl(r[0]);if(!okId(id))continue;const t=ts(r[10]),got=t&&t!=='-',hit=got||MOVING.test(String(r[5]??'').trim()),d0=(got?t:ts(r[4])).slice(0,10),rq=byId.get(id)?.d,d=hit&&!got&&rq>d0?rq:d0;if(!/^20\d\d-/.test(d))continue // ไม่มีเวลารับ: ใช้วันที่พร้อมส่งถ้าช้ากว่าวันสร้าง
   const note=(hit?'SPX รับจริง ~ · ':'SPX ยังไม่มีเวลารับ · ')+String(r[5]??''),e=byId.get(id);if(hit){ds.add(d);(out.ids??=[]).push(id)}else no++
   if(e?.h.some(y=>y.s===(hit?6:-2)&&y.d===d&&y.note.split(' · ')[1]===String(r[5]??'')&&!(got&&/^SPX รับจริง\s+· /.test(y.note)))){out.dup=(out.dup||0)+1;continue}
   out.push([id,T.i([d,hit?6:-2,'SPX',note,hit?'':'SPX · '+String(r[5]??'')]),got?t.slice(11):''].join(','))}
  return {k:'scan',dict:T.D,out,label:'SPX รับจริง '+[...ds].map(D).join(', ')+(no?' · ไม่มีเวลารับ '+N(no):''),days:ds}}
 if(rows[1]?.[2]==='JT'&&rows[1]?.[3]==='Spx'){
  const inb=/^\s*ของเข้า/.test(file.name),d=dmy(file.name.replace(/^\s*ของเข้า\s*/,''));if(!d)throw Error('ชื่อไฟล์ต้องมีวันที่ เช่น 24.12.69.xlsx หรือ ของเข้า24.12.69.xlsx')
  let tot=0;const inn=new Set()
  for(const sheet of await tabsOf(file)){if(sheet.trim()==='รวมส่ง')continue;const c=await readXlsxFile(file,{sheet}) // ไฟล์ของเข้าแยกแท็บตามชื่อสินค้า จึงอ่านทุกแท็บ
   for(const r of c){const id=cl(r[0]);if(!okId(id)||!/\d/.test(id))continue;tot++;if(inn.has(id))continue;inn.add(id)
    if(byId.get(id)?.h.some(y=>y.s===-1&&y.d===d)){out.dup=(out.dup||0)+1;continue}
    out.push([id,T.i([d,-1,id.startsWith('TH')?'SPX':/^\d+$/.test(id)?'J&T':'ไม่ระบุ',(inb?'ของเข้า · ':'รวมส่ง · ')+sheet.trim().replaceAll('~','-'),''])].join(','))}}
  const want=+rows[2]?.[4];return {k:'ready',dict:T.D,out,label:(inb?'ของเข้า ':'พร้อมส่ง ')+D(d)+(want&&want!==tot?` · ชีตบอก ${N(want)} แต่อ่านได้ ${N(tot)}`:''),days:new Set([d])}}
 const col=re=>h.findIndex(x=>re.test(x)),ci=col(/เลข.*(พัสดุ|ขนส่ง|ติดตาม)|tracking|awb/i),cm=col(/เคลื่อนไหวล่าสุด/),cs=col(/^สถานะ/),cr=col(/วันที่รับคืน|วันที่ตีกลับ/)
 if(ci>=0&&cm>=0&&cs>=0){const cc=col(/วันที่เช็ก/);for(const r of rows.slice(1)){const id=cl(r[ci]);if(!okId(id)||!String(r[cs]??'').trim())continue;const tx=String(r[cs]).trim();out.push([id,T.i([cc>=0&&dmy(r[cc])||today(),kind(tx),tx]),ts(r[cm]).slice(0,16)].join(','))}return {k:'track',dict:T.D,out,label:'ผลเช็กสถานะ'}}
 if(ci>=0&&cr>=0){for(const r of rows.slice(1)){const id=cl(r[ci]),d=dmy(r[cr]);if(okId(id)&&d)out.push(id+','+T.i([d]))}return {k:'ret',dict:T.D,out,label:'เลขรับคืน'}}
 if(xl&&h.some(x=>/^วันที่ ?\d+$/.test(x))){ // ชีตตีกลับ: 1 แท็บต่อเดือน 1 คอลัมน์ต่อวัน
  const sn=await tabsOf(file),y=(file.name.match(/ปี ?(\d{2})/)||[])[1],Y=y?2500+ +y-543:+today().slice(0,4)
  for(const name of sn){const mi=TM.findIndex(t=>name.includes(t));if(mi<0)continue;const c=await readXlsxFile(file,{sheet:name}),dd=(c[0]||[]).map(x=>+(String(x??'').match(/^วันที่ ?(\d+)$/)||[])[1])
   for(const r of c.slice(1))r.forEach((v,i)=>{const id=cl(v);if(!dd[i]||!/^(\d{12}|TH\w{10,16})$/.test(id))return;const d=`${Y}-${String(mi+1).padStart(2,'0')}-${String(dd[i]).padStart(2,'0')}`;if((stat.ret?.get(id)||'9')<=d){out.dup=(out.dup||0)+1;return}out.push(id+','+T.i([d]))})}
  return {k:'ret',dict:T.D,out,label:'ชีตตีกลับ'}}
 return {ask:true,rows,h,file}
}
let busy=Promise.resolve()
function take(fs){fs=[...fs];if(!fs.length)return;const op=$('dlg').open&&$('res'),fo=op?upF:VW()==='stuck';if(!op)fo?upF1():upload();busy=busy.then(async()=>{for(const f of fs){
 const el=document.createElement('div');el.className='li';el.innerHTML='<div><b></b><small>กำลังอ่าน…</small></div><span class="bd">รอ</span>';el.querySelector('b').textContent=f.name;$('res')?.append(el)
 const say=(t,c,l)=>{el.querySelector('small').textContent=t;const s=el.querySelector('span');s.className='bd '+c;s.textContent=l}
 try{if(!ready)throw Error('ข้อมูลยังโหลดไม่เสร็จ รอสักครู่แล้วโยนใหม่')
  if(/\.json$/i.test(f.name)){await restore(f,say);continue}
 const p=await parse(f);p.fo=fo
  if(p.ask){ask(p,el,say);continue}
  if(await keep(p,f.name,say)&&fo&&!$('dlg').querySelector('[data-a=chk]'))$('res')?.insertAdjacentHTML('beforebegin','<p style="margin-top:12px"><button class="pri" data-a="chk">เช็กเลย ว่าถึงไหนแล้ว</button></p>')}catch(e){say(/[ก-๙]/.test(e.message||'')?e.message:'อ่านไฟล์นี้ไม่ได้ ไฟล์อาจเสียหรือไม่ใช่ Excel','r','ไม่สำเร็จ')}
}})}
async function restore(f,say){ // RESTORE: ไฟล์สำรอง [{_id,...}]
 const L=JSON.parse(await f.text());if(!Array.isArray(L)||!L.every(b=>b&&b._id&&b.k&&b.at))throw Error('ไม่ใช่ไฟล์สำรองของ ParcelCheck')
 const have=new Set(docs.map(d=>d._id)),todo=L.filter(b=>!have.has(b._id));let i=0
 for(const {_id,...v} of todo){say(`กำลังกู้ข้อมูล ${++i} จาก ${todo.length} ชุด…`,'a','รอ');for(let t=0;;t++)try{await db.doc('log/'+_id).set(v);break}catch(e){if(t>2)throw Error(`กู้ได้ ${i-1} จาก ${todo.length} ชุด โยนไฟล์เดิมซ้ำเพื่อทำต่อ`);await new Promise(r=>setTimeout(r,1500))}
  if(!docs.some(d=>d._id===_id))docs.push({...v,_id})}
 build();draw();say(`กู้ข้อมูลแล้ว ${N(todo.length)} ชุด${L.length-todo.length?' · มีอยู่แล้ว '+N(L.length-todo.length):''}`,'g','สำเร็จ')}
// ไฟล์ที่โยนในหน้าไม่เคลื่อนไหว: เก็บเหมือนปกติ แล้วจดเลขเข้ารายการติดตามด้วย
async function keep(p,name,say){
 if(!p.fo||!['scan','ready'].includes(p.k))return store(p,name,say)
 if(p.k==='ready')throw Error('ไฟล์นี้เป็นไฟล์พร้อมส่งของพนักงาน ให้โยนที่ปุ่มนำเข้าไฟล์ด้านบน')
 let m=['','g','สำเร็จ'];const r=p.out.length||p.out.dup?await store(p,name,(...x)=>{m=x}):0,ids=[...new Set(p.out.ids||[])],nw=ids.filter(i=>!stat.fol.has(i)&&!byId.get(i)?.fol),grp=newId()
 if(!ids.length)throw Error('ไม่พบเลขที่ขนส่งรับแล้วในไฟล์นี้')
 for(let i=0;i<nw.length;i+=3000){const l=nw.slice(i,i+3000);await add({k:'fol',file:'ไม่เคลื่อนไหว · '+name,grp,n:l.length,list:l.join(';')})}
 build();st.sd=[...p.days].sort().at(-1)||'';st.sf='all';st.sq='';st.spg=0;draw()
 const sx=/^SPX/.test(p.label);say(m[0]+(sx?' · เก็บแล้ว แต่หน้านี้แสดงแค่ J&T ดูช้อปปี้ได้ที่หน้ารายการพัสดุ':nw.length?` · ขึ้นหน้าไม่เคลื่อนไหวแล้ว ${N(nw.length)} เลข`:p.out.length?' · ขึ้นหน้าไม่เคลื่อนไหวแล้ว':' · อยู่หน้าไม่เคลื่อนไหวครบแล้ว'),'g',nw.length||p.out.length?'สำเร็จ':'มีแล้ว');return !sx&&(r||/^J&T/.test(p.label))}
async function store(p,name,say){
 if(p.cods){const m=[];for(const q of p.cods)await store(q,name,(...x)=>m.push(x));return say(m.map(x=>x[0]).join(' / '),m.some(x=>x[1]!=='g')?'a':'g',(m.find(x=>x[1]!=='g')||m.find(x=>x[2]==='สำเร็จ')||m[0])[2])}
 if(p.cod){const b=p.cod,nn=p.nm.length&&!stat.cname.has(b.no);if(nn){await add({k:'codn',no:b.no,list:p.nm.join(';')});build()}if(stat.slip.has(b.no))return say(`ใบโอน COD ${A4(b.acc)} โอน ${D(b.d)} · มีอยู่แล้ว ไม่ได้เพิ่มซ้ำ${nn?` · เพิ่มชื่อลูกค้า ${N(p.nm.length)} เลข`:''}`,'g','มีแล้ว')
  await add({k:'cod',file:name,...b});build();st.cm=b.d.slice(0,7);draw();const bad=Math.abs(p.sum-b.total)>.005
  return say(`ใบโอน COD ${A4(b.acc)} โอน ${D(b.d)} · ${N(b.n)} เลข ${B2(b.paid)} บาท${bad?` · ระวัง รวมรายเลขได้ ${B2(p.sum)} ไม่ตรงกับหัวใบ ${B2(b.total)}`:''} · ไปติ๊กรับที่หน้าเงิน COD`,bad?'a':'g',bad?'ยอดไม่ตรง':'สำเร็จ')}
 if(p.cx?.length){for(let i=0;i<p.cx.length;i+=4000)await add({k:'codx',list:p.cx.slice(i,i+4000).join(';')});build();draw()}
 const cxs=p.cx?.length?` · เก็บยอด COD ${N(p.cx.length)} เลข`:'',dup=p.out.dup||0
 if(!p.out.length){if(dup)return say(`${p.label} · มีอยู่แล้วทั้ง ${N(dup)} เลข ไม่ได้เพิ่มซ้ำ${cxs}`,'g','มีแล้ว');throw Error('ไม่พบเลขพัสดุในไฟล์')}
 const n=p.out.length;await addRows({k:p.k,file:name,dict:p.dict,...(p.names?{names:p.names}:{})},p.out);build();draw()
 const miss=p.k==='scan'?[...p.days].filter(d=>d>=stat.first&&!stat.got[d]?.ready):[]
 say(`${p.label} · เพิ่ม ${N(n)} เลข${dup?' · ซ้ำ '+N(dup):''}${cxs}${miss.length?' · รอไฟล์รวมส่งวันที่ '+miss.map(D).join(', '):''}`,'g','สำเร็จ');return p.k==='scan'&&/^J&T/.test(p.label)
}
function ask(p,el,say){const i=asks.push([p,say])-1,g=p.h.findIndex(x=>/เลข|tracking|awb/i.test(x));say('ไม่รู้จักรูปแบบไฟล์นี้ เลือกประเภทก่อน','a','รอเลือก')
 el.insertAdjacentHTML('beforeend',`<div style="grid-column:1/-1"><select id="ak${i}" aria-label="ประเภทไฟล์">${[...(p.fo?[]:[['ready','พร้อมส่ง']]),['J&T','J&T รับแล้ว'],['SPX','SPX รับแล้ว'],['ret','เลขรับคืน']].map(x=>opt(...x)).join('')}</select><br><br><input id="ad${i}" type="date" value="${today()}" aria-label="วันที่"><br><br><select id="ac${i}" aria-label="คอลัมน์เลขพัสดุ">${p.h.map((x,j)=>opt(String(j),x||'คอลัมน์ '+(j+1),String(Math.max(g,0)))).join('')}</select><br><br><button class="pri" data-a="askok" data-v="${i}">บันทึกไฟล์นี้</button></div>`)}
async function askOk(i,btn){const [p,say]=asks[i],k=$('ak'+i).value,d=$('ad'+i).value,c=+$('ac'+i).value,T=table(),out=[],s=k==='ready'?-1:6;if(!d)return;btn.disabled=true
 for(const r of p.rows){const id=cl(r[c]);if(!okId(id)||!/\d{4}/.test(id))continue;if(k==='ret'){out.push(id+','+T.i([d]));continue}(out.ids??=[]).push(id)
  if(byId.get(id)?.h.some(y=>y.s===s&&y.d===d)){out.dup=(out.dup||0)+1;continue}out.push(id+','+T.i([d,s,k==='ready'?(id.startsWith('TH')?'SPX':'J&T'):k,p.file.name.replaceAll('~','-'),'']))}
 try{await keep({fo:p.fo,k:k==='ret'?'ret':k==='ready'?'ready':'scan',dict:T.D,out,label:D(d),days:new Set([d])},p.file.name,say);btn.parentNode.remove()}catch(e){say(e.message,'r','ไม่สำเร็จ');btn.disabled=false}}

// ---------- ปุ่มเช็กเลย (J&T) ----------
// jtBot ถูกแปลงเป็นบุ๊กมาร์ก แล้วทำงานในหน้า J&T VIP ที่ผู้ใช้ล็อกอินเอง: กดค้นหาในหน้านั้นแทนคน ทีละวัน
// ส่งกลับแค่ เลขพัสดุ สถานะ วันที่ขยับล่าสุด ไม่เก็บชื่อ เบอร์ ที่อยู่ และไม่แตะรหัสผ่าน
const JT='https://vip.jtexpress.co.th'
function jtBot(HOME,opt){
 opt=opt||{};const say=t=>{let b=document.getElementById('pcbot');if(!b){b=document.createElement('div');b.id='pcbot';b.style.cssText='position:fixed;z-index:999999;right:20px;bottom:20px;max-width:340px;background:#6246dd;color:#fff;font:600 16px/1.5 sans-serif;padding:16px 20px;border-radius:14px;box-shadow:0 8px 30px #0005;white-space:pre-line';document.body.append(b)}b.textContent='ParcelCheck\n'+t}
 if(location.host!=='vip.jtexpress.co.th')return alert('ปุ่มนี้ใช้ในหน้า J&T VIP เท่านั้น เปิด J&T จากปุ่มเช็กเลยในเว็บ ParcelCheck ก่อน')
 if(window.PCRUN)return say('กำลังเช็กอยู่ รอสักครู่')
 const W=ms=>new Promise(r=>setTimeout(r,ms)),vis=(q,t)=>[...document.querySelectorAll(q)].find(e=>e.offsetParent&&(t===undefined||e.innerText.trim()===t)),until=async(f,w,n=120)=>{for(let k=0;k<n;k++){const v=f();if(v)return v;await W(400)}throw Error(w)}
 if(!document.querySelector('a[href="#/order/orderWaybill"]'))return say('ยังไม่ได้ล็อกอิน ล็อกอิน J&T ก่อน แล้วกดบุ๊กมาร์กนี้อีกครั้ง')
 window.PCRUN=1;const cap=window.PCCAP=[]
 if(!window.PCHK){window.PCHK=1;const P=XMLHttpRequest.prototype,o=P.open,s=P.send;P.open=function(m,u){this._pu=u;return o.apply(this,arguments)};P.send=function(b){if(/getWaybills|trackingList/.test(this._pu))this.addEventListener('load',()=>{try{window.PCCAP.push({u:this._pu,b:String(b||''),t:typeof this.response==='string'?this.response:JSON.stringify(this.response)})}catch(e){}});return s.apply(this,arguments)}}
 const op=opt.to||window.opener,home=op&&!op.closed,ask=(m,k)=>new Promise(r=>{const h=e=>{if(e.origin===HOME&&e.data&&e.data.pc===k){removeEventListener('message',h);clearTimeout(t);r(e.data)}},t=setTimeout(()=>{removeEventListener('message',h);r(null)},20000);addEventListener('message',h);op.postMessage(m,HOME)})
 ;(async()=>{try{
  let days=opt.days,out=[],gone=0,saved=0
  const send=async(d,rows)=>{if(!rows.length)return;out.push(...rows);if(!home)return;const a=await ask({pc:'rows',day:d,rows},'ok');if(!a||a.err)throw Error('ส่งผลเข้า ParcelCheck ไม่ได้ '+((a&&a.err)||'หน้าเว็บอาจถูกปิดไปแล้ว'));saved+=a.n},F=new Map(),todo=[],TIP='\nเปิดหน้านี้ค้างไว้ อย่าย่อหรือเอาหน้าต่างอื่นบัง'
  if(!days&&home)days=(await ask({pc:'need'},'todo'))?.days
  if(!days){const a=prompt('เช็กของที่ส่งวันที่เท่าไร (เช่น 2026-12-16 หรือหลายวันคั่นด้วยเว้นวรรค)');days=(a||'').match(/\d{4}-\d\d-\d\d/g)}
  if(!days||!days.length){say('ยังไม่ได้เลือกวันที่ เลือกวันในหน้าเช็กเลยของ ParcelCheck ก่อน');return}
  for(let di=0;di<days.length;di++){const d=days[di],hd='วันที่ส่ง '+d.slice(8)+'/'+d.slice(5,7)+' (วันที่ '+(di+1)+' จาก '+days.length+')\n'
   say(hd+'กำลังดึงรายการ…'+TIP);const got=re=>cap.filter(c=>/getWaybills/.test(c.u)&&c.b.includes('"dateType":"3"')&&c.b.includes('"startDate":"'+d+'"')&&re.test(c.b)).at(-1),read=c=>{const j=JSON.parse(c.t);if(!j.data||!j.data.list)throw Error('J&T ไม่ส่งรายการมา อาจหลุดล็อกอิน');return j.data}
   if(!di){document.querySelector('a[href="#/order/orderWaybill"]').click();await until(()=>vis('.vxe-table,.el-table')&&vis('button','ค้นหา')&&!vis('textarea'),'หน้า J&T ไม่ขยับ เปิดหน้านี้ไว้ด้านหน้าสุด');await W(3000)}
   if(!vis('.el-date-editor')){(await until(()=>vis('button','การคัดกรองขั้นสูง'),'ไม่เจอปุ่มการคัดกรองขั้นสูง')).click();await until(()=>vis('.el-date-editor'),'ไม่เจอช่องวันที่')}
   await W(600);(await until(()=>vis('label.el-radio','วันที่ส่ง'),'ไม่เจอตัวเลือกวันที่ส่ง')).click();await W(400)
   const v=vis('.el-date-editor').__vue__;v.$emit('input',[d,d]);v.$emit('change',[d,d]);await W(500)
   cap.length=0;vis('button','ค้นหา').click();let pg=read(await until(()=>got(/./),'ค้นหารายการไม่สำเร็จ'));const list=[]
   if(pg.total>pg.list.length){await W(1000);vis('.el-pagination').__vue__.$emit('size-change',500);pg=read(await until(()=>got(/"pageSize":500\b/),'ดึงรายการไม่สำเร็จ'))}
   list.push(...pg.list);for(let n=2;n<=(pg.pages||1);n++){say(hd+'ดึงรายการหน้า '+n+' จาก '+pg.pages);await W(1000);vis('.el-pagination').__vue__.$emit('current-change',n);list.push(...read(await until(()=>got(RegExp('"page":'+n+'\\b')),'ดึงหน้า '+n+' ไม่สำเร็จ')).list)}
   const signed=[];for(const r of list){const i=String(r.billcode);if(F.has(i))continue;F.set(i,{f:String(r.signFlag),d});String(r.signFlag)==='1'?signed.push([i,'เซ็นรับแล้ว',String(r.signDate||'').slice(0,16)]):todo.push(i)}
   await send(d,signed);await W(600)
  }
  if(todo.length){document.querySelector('a[href="#/service/expressTrack"]').click();await until(()=>vis('textarea'),'หน้า J&T ไม่ขยับ เปิดหน้านี้ไว้ด้านหน้าสุด');await W(800);const tl=()=>cap.filter(c=>/trackingList/.test(c.u));let buf={},bn=0
   const flush=async()=>{for(const d in buf)await send(d,buf[d]);buf={};bn=0}
   for(let i=0;i<todo.length;i+=20){say('ทั้งหมด '+F.size+' เลข เซ็นรับแล้ว '+(F.size-todo.length)+'\nดูเลขที่ยังไม่เซ็น '+Math.min(i+20,todo.length)+' จาก '+todo.length+TIP);const ta=vis('textarea');Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(ta,todo.slice(i,i+20).join(','));ta.dispatchEvent(new Event('input',{bubbles:true}));await W(300);const n=tl().length;vis('button','ค้นหา').click();await until(()=>tl().length>n,'ติดตามพัสดุไม่สำเร็จ')
    for(const it of JSON.parse(tl().at(-1).t).data?.responseitems||[])for(const t of it.tracesList||[]){const x=(t.details||[]).slice().sort((a,b)=>a.scantime.localeCompare(b.scantime)).at(-1),r=F.get(String(t.billcode));if(!x||!r||r.ok)continue;r.ok=1;(buf[r.d]??=[]).push([String(t.billcode),x.scantype==='เซ็นรับพัสดุตีกลับ'?'ตีกลับ · เซ็นรับคืนแล้ว':(r.f==='2'?'ตีกลับ · ':'ยังไม่เซ็นรับ · ')+x.scantype,x.scantime.slice(0,16)]);bn++}
    if(bn>=300)await flush();await W(1200)}
   await flush()}
  gone=F.size-out.length
  if(!home&&!opt.done){const u=URL.createObjectURL(new Blob(['\ufeffเลขพัสดุ,สถานะ,เคลื่อนไหวล่าสุด\n'+out.map(r=>r.join(',')).join('\n')])),a=document.createElement('a');a.href=u;a.download='ผลเช็ก-JT.csv';a.click()}
  opt.done&&opt.done(out,gone);say('เช็กเสร็จแล้ว '+out.length+' เลข'+(home?'\nบันทึกเข้า ParcelCheck แล้ว '+saved+' เลข':'\nได้ไฟล์ ผลเช็ก-JT.csv โยนเข้า ParcelCheck ได้เลย')+(gone?'\nไม่มีข้อมูลติดตาม '+gone+' เลข':'')+'\nถ้ามีอีกบัญชี ออกแล้วล็อกอินบัญชีนั้น แล้วกดบุ๊กมาร์กซ้ำ')
 }catch(e){opt.fail&&opt.fail(e);say('หยุดกลางทาง: '+e.message+'\nส่วนที่เช็กแล้วบันทึกไว้แล้ว กดบุ๊กมาร์กอีกครั้งเพื่อทำต่อ')}finally{window.PCRUN=0}})()
}
const OPEN=['none','wait','recheck','lost','coming'],acc=x=>(x.h.find(e=>e.s===6&&/VIP\d+/.test(e.note))?.note.match(/VIP\d+/)||[''])[0]
function chkDays(){const o={};for(const x of all)if(x.fol&&x.c==='J&T'&&x.scan<today()&&OPEN.includes(x.cls)){const g=o[x.scan]??={n:0};g.n++;const a=acc(x);g[a]=(g[a]||0)+1}return o}
let chkSel=null
function chkPop(){const o=chkDays(),ds=Object.keys(o).sort();if(!chkSel)chkSel=new Set(ds.filter(d=>gap(d,today())>=5))
 pop('เช็กเลย · J&T',`<p style="margin:10px 0"><b>1. เลือกวันที่ส่งที่จะเช็ก</b><br><small>ติ๊กให้แล้วเฉพาะวันที่ส่งไปเกิน 5 วัน</small></p>${ds.map(d=>`<label class="li" style="margin:0;font-weight:400"><div><b>${D(d)}</b><small>เหลือต้องเช็ก ${N(o[d].n)} เลข${ACC.map(a=>o[d][a]?` · ${a.slice(-4)} ${N(o[d][a])}`:'').join('')}</small></div><input class="tick" type="checkbox" data-cd="${d}" ${chkSel.has(d)?'checked':''}></label>`).join('')||'<p class="empty">ไม่มีเลข J&T ที่ต้องเช็ก</p>'}
 <p style="margin:16px 0 8px"><b>2. เปิด J&T แล้วล็อกอิน</b></p><button class="pri" data-a="chkgo" ${ds.length?'':'disabled'}>เปิด J&T VIP</button>
 <p style="margin:16px 0 8px"><b>3. ในหน้า J&T กดบุ๊กมาร์ก "เช็กเลย"</b><br><small>ผลเข้าเว็บนี้เอง ระหว่างเช็กให้เปิดหน้า J&T ค้างไว้ด้านหน้า และอย่าปิดหน้านี้ ทำทีละบัญชี (0018 แล้วค่อย 0020)</small></p>
 <div class="note"><b>ทำครั้งแรกครั้งเดียว:</b> ใน Chrome กด Ctrl+Shift+B ให้แถบบุ๊กมาร์กขึ้น แล้วลากปุ่มนี้ไปวางบนแถบ<br><br><a class="bm" data-a="bm" href="${E('javascript:'+encodeURIComponent('('+jtBot+')('+JSON.stringify(location.origin)+')'))}" style="display:inline-block;background:var(--p);color:#fff;padding:9px 18px;border-radius:10px;font-weight:700;text-decoration:none;cursor:grab">เช็กเลย</a></div><p id="chkst" class="cg" role="status" style="margin-top:12px"></p>`)}
addEventListener('message',async e=>{if(e.origin!==JT||!e.data?.pc)return;const re=m=>e.source.postMessage(m,JT)
 if(e.data.pc==='need'){for(let i=0;i<40&&!ready;i++)await new Promise(r=>setTimeout(r,400));return re({pc:'todo',days:[...(chkSel||[])].sort()})}
 if(e.data.pc!=='rows'||!Array.isArray(e.data.rows))return
 try{if(!ready)throw Error('ข้อมูลยังโหลดไม่เสร็จ');const T=table(),out=[],seen=new Set()
  for(const r of e.data.rows){const id=cl(r?.[0]),tx=String(r?.[1]??'').slice(0,80),t=String(r?.[2]??''),x=byId.get(id);if(!/^\d{12}$/.test(id)||!tx||!/^\d{4}-\d\d-\d\d \d\d:\d\d$/.test(t)||!x?.scan||seen.has(id)||['S','R'].includes(x.chk?.cls))continue;seen.add(id);out.push([id,T.i([today(),kind(tx),tx]),t].join(','))}
  if(out.length)await addRows({k:'track',file:'เช็ก J&T ส่ง '+D(String(e.data.day).slice(0,10)),dict:T.D},out);build();draw();if($('chkst'))$('chkst').textContent=`ส่ง ${D(e.data.day)} เช็กเข้ามาแล้ว ${N(out.length)} เลข`;toast(`ผลเช็ก J&T ส่ง ${D(e.data.day)} เข้าแล้ว ${N(out.length)} เลข`);re({pc:'ok',n:out.length})
 }catch(x){re({pc:'ok',err:x.message})}})

// ---------- ดาวน์โหลด ----------
function xlsx(rows){const x=s=>E(s).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g,''),u=fflate.strToU8,H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>',M='http://schemas.openxmlformats.org/',R=M+'officeDocument/2006/relationships'
 return fflate.zipSync({'[Content_Types].xml':u(H+`<Types xmlns="${M}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`),'_rels/.rels':u(H+`<Relationships xmlns="${M}package/2006/relationships"><Relationship Id="r1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`),'xl/workbook.xml':u(H+`<workbook xmlns="${M}spreadsheetml/2006/main" xmlns:r="${R}"><sheets><sheet name="Sheet1" sheetId="1" r:id="r1"/></sheets></workbook>`),'xl/_rels/workbook.xml.rels':u(H+`<Relationships xmlns="${M}package/2006/relationships"><Relationship Id="r1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`),'xl/worksheets/sheet1.xml':u(H+`<worksheet xmlns="${M}spreadsheetml/2006/main"><cols><col min="1" max="12" width="20" customWidth="1"/></cols><sheetData>${rows.map((r,i)=>`<row r="${i+1}">`+r.map((v,j)=>typeof v==='number'?`<c r="${String.fromCharCode(65+j)}${i+1}"><v>${v}</v></c>`:`<c r="${String.fromCharCode(65+j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${x(v??'')}</t></is></c>`).join('')+'</row>').join('')}</sheetData></worksheet>`)})}
async function dl(name,rows){const d=await claude.use('downloads');if(!d)return toast('หน้านี้โหลดไฟล์ไม่ได้ ลองเปิดในเบราว์เซอร์');try{await d.save({filename:name+'.xlsx',data:xlsx(rows)});toast('บันทึกไฟล์แล้ว')}catch(e){if(e.code!=='declined')toast('โหลดไฟล์ไม่สำเร็จ ลองใหม่อีกครั้ง')}}
const S3=['ขนส่ง','พร้อมส่ง','สถานะ','หมายเหตุ','ขนส่งรับ','สินค้า','SKU']
const A={
 chk:()=>{chkSel=null;chkPop();return 1},bm:()=>{toast('ปุ่มนี้ต้องลากไปวางบนแถบบุ๊กมาร์ก แล้วไปกดในหน้า J&T');return 1},chkgo:()=>{if(!chkSel.size)return void($('err').textContent='เลือกวันที่ก่อน');window.open(JT+'/#/login','pcjt');$('chkst').textContent='เปิด J&T แล้ว รอผลเช็กอยู่…';return 1},
 close:()=>$('dlg').close(),upload,upf:upF1,hist,pickf:()=>$('files').click(),open:openOne,
 cal:k=>{st.calm=(st[k]||'9999-12').slice(0,7);st.cal=st.cal===k?'':k},calm:v=>{st.calm=v},cald:v=>{const [k,d]=v.split('|');st[k]=d;st.cal='';st.dp=0;st.pg=st.spg=0;sel.clear();setTimeout(()=>$('cb-'+k)?.focus({preventScroll:true}))},
 mon:v=>{st.m=v;st.dp=0},od:()=>{st.od=!st.od;st.dp=0},dp:v=>{st.dp+=+v},
 seek:()=>{Object.assign(st,{day:'',f:'all',ship:'',q:'',pg:0});location.hash='list';setTimeout(()=>$('q')?.focus(),80)},extra:()=>{Object.assign(st,{day:'',f:'extra',ship:'',q:'',pg:0});location.hash='list'},
 daypend:v=>{Object.assign(st,{day:v,f:'pend',ship:'',q:'',pg:0});location.hash='list'},span:v=>{st.span=v},sort:v=>{st.sort=v},
 day:v=>{Object.assign(st,{day:v,f:all.some(x=>x.d===v&&pend(x))?'pend':'done',ship:'',q:'',pg:0});location.hash='list'},
 go:v=>{Object.assign(st,{day:st.m,f:v,ship:'',q:'',pg:0});location.hash='list'},allpend:()=>{Object.assign(st,{day:'',f:'pend',ship:'',q:'',pg:0});location.hash='list'},
 f:v=>{st.f=v;st.fq=v!=='find';st.pg=0;sel.clear()},rt:v=>{st.rt=v},rl:v=>{st.rl=v;st.rd=st.rq='';st.rpg=0},rd:v=>{st.rd=st.rd===v?'':v;st.rq='';st.rpg=0},rpg:v=>{st.rpg+=+v},sf:v=>{st.sf=v;st.sq='';st.spg=0},pg:v=>{st.pg+=+v},spg:v=>{st.spg+=+v},
 many:()=>{pop('เปลี่ยนสถานะหลายเลข',`<p>เลือกไว้ ${N(sel.size)} เลข</p>${form([...sel])}`);return 1},
 async save(v,b){const s=$('to').value,d=$('when').value,note=$('why').value.trim();if(s==='')return void($('err').textContent='เลือกสถานะก่อนบันทึก');if(!d)return void($('err').textContent='เลือกวันที่ก่อนบันทึก')
  const ids=v.split(',');b.disabled=true;try{await addRows({k:'act',dict:[[d,+s,'',note.replaceAll('~','-'),'']]},ids.map(i=>i+',0'));sel.clear();build();$('dlg').close();toast(`บันทึก ${N(ids.length)} เลขแล้ว ยกเลิกได้ที่ประวัตินำเข้า`)}catch(e){$('err').textContent=e.message;b.disabled=false}},
 async claim(v,b){const s=$('cst').value;b.disabled=true;try{await add({k:'claim',id:v,st:s,d:today(),note:$('cno').value.trim()});build();$('dlg').close();toast('บันทึกการเคลมแล้ว')}catch(e){$('err').textContent=e.message;b.disabled=false}},
 async off(v,b){b.disabled=true;const g=docs.filter(x=>(x.grp||x._id)===v),to=!g[0].off;try{for(const x of g){await db.doc('log/'+x._id).update({off:to});x.off=to}build();hist()}catch{$('err').textContent='แก้ไม่สำเร็จ ลองใหม่อีกครั้ง'}},
 backup:async()=>{const d=await claude.use('downloads');try{await d.save({filename:'ParcelCheck-สำรอง-'+today()+'.json',data:JSON.stringify(docs)});toast('บันทึกไฟล์สำรองแล้ว')}catch(e){if(e?.code!=='declined')toast('สำรองไม่สำเร็จ ลองใหม่อีกครั้ง')}return 1},
 cf:v=>{st.cf=v},cl:v=>{st.cl=v;st.cpg=0},cpg:v=>{st.cpg+=+v},codv:v=>{codView(v);return 1},
 async codsave(v,b){const o=[...document.querySelectorAll('[data-cv]')],mis=o.filter(x=>!x.checked).map(x=>x.dataset.cv),pd=stat.slip.get(v),out=o.reduce((a,x)=>a+(x.checked?0:+x.dataset.n),0);b.disabled=true;try{await codSet(v,Math.round((pd.paid-out)*100)/100,mis.join(' '));$('dlg').close();toast(mis.length?`บันทึกแล้ว ขาด ${N(mis.length)} เลข ${B2(out)} บาท`:'บันทึกว่าได้รับครบแล้ว')}catch(e){$('err').textContent=e.message;b.disabled=false;return 1}},
 csvc:()=>{const f=st.cl==='diff';dl(f?'COD-ยอดไม่ตรง':'COD-ต้องทวง',[['เลขพัสดุ','รหัส','ลูกค้าเซ็นรับ','ตั้ง COD','โอนมา','สินค้า'],...cshown.map(r=>[r.id,A4(r.a),r.on,r.e,r.v??'ยังไม่มา',r.x?.name||''])]);return 1},
 addret:()=>{pop('เพิ่มเลขรับคืน',`<label for="rd">วันที่รับคืน</label><input id="rd" type="date" value="${today()}" max="${today()}"><label for="rt">วางเลขพัสดุที่รับคืน</label><textarea id="rt" rows="6" placeholder="หนึ่งเลขต่อบรรทัด วางจาก Excel ได้"></textarea><br><br><button class="pri" data-a="retok">บันทึก</button><p><small>หรือโหลดชีตตีกลับเป็นไฟล์ Excel แล้วโยนเข้ามาทั้งไฟล์ก็ได้</small></p>`);return 1},
 async retok(_,b){const ids=[...new Set($('rt').value.toUpperCase().split(/[\s,;]+/).filter(okId))],d=$('rd').value;if(!ids.length||!d)return void($('err').textContent='ใส่เลขพัสดุและวันที่ก่อนบันทึก');b.disabled=true;try{await addRows({k:'ret',file:'เลขรับคืน '+D(d),dict:[[d]]},ids.map(i=>i+',0'));build();$('dlg').close();toast(`เพิ่มเลขรับคืน ${N(ids.length)} เลขแล้ว`)}catch(e){$('err').textContent=e.message;b.disabled=false}},
 stock:()=>{const d=st.day,r=all.filter(x=>live(x)&&x.scan&&(!d||(d.length===7?x.d.startsWith(d):x.d===d))&&(!st.ship||x.c===st.ship));dl('ลงสต๊อก-ส่งจริง-'+(d||'ทุกวัน'),[['เลขพัสดุ'],...r.map(x=>[x.id])]);return 1},
 csv:()=>{dl('รายการพัสดุ-'+(st.day||'ทุกวัน'),[['เลขพัสดุ',...S3],...shown.map(x=>[x.id,x.c,x.d,LB[x.s]+(x.can&&x.scan?' (ลูกค้ายกเลิก)':'')+(x.nos?' (ขนส่งไม่ได้ยิงที่บริษัท ไปยิงที่สาขา)':''),x.note||x.status,x.scan,x.name,x.sku])]);return 1},
 csvs:()=>{dl('ไม่เคลื่อนไหว-'+(st.sd||'ทุกวัน'),[['เลขพัสดุ','ขนส่ง','วันที่ส่ง','เคลื่อนไหวล่าสุด','สถานะ','ไม่เคลื่อนไหวกี่วัน','สรุป','วันที่เช็ก','สินค้า','SKU'],...sshown.map(x=>[x.id,x.c,x.scan,x.chk?.last,stt(x),still(x)??(since(x)==null?'':'ส่งมาแล้ว '+since(x)),ck(x)[0],x.chk?.on,x.name,x.sku])]);return 1},
 csvr:()=>{dl('เลขรับคืน-'+(st.rq.trim()?'ค้นหา':rshown[0][1].slice(0,st.rd?10:7)),[['เลขพัสดุ','ขนส่ง','วันที่รับคืน','วันที่ส่งออก','สินค้า','SKU'],...rshown.map(([i,d])=>{const x=byId.get(i);return [i,i.startsWith('TH')?'SPX':'J&T',d,x?.scan||'',x?.name||'',x?.sku||'']})]);return 1},
 copychk:async()=>{const r=sentJ().filter(x=>(!st.sd||x.scan===st.sd)&&['lost','recheck','wait','none','coming'].includes(x.cls));try{await navigator.clipboard.writeText(r.map(x=>x.id).join('\n'));toast(`คัดลอก ${N(r.length)} เลขแล้ว`)}catch{toast('คัดลอกไม่ได้ ใช้ปุ่มโหลดรายการแทน')}return 1},
 askok:(v,b)=>{askOk(+v,b);return 1}
}
const still1=new Set(['chk','bm','chkgo','open','upload','upf','hist','pickf','close'])
document.addEventListener('click',e=>{if(!e.target.closest('.dpk'))calShut()},true)
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&st.cal){const k=st.cal;calShut();$('cb-'+k)?.focus()}})
document.addEventListener('click',async e=>{if(e.target.closest('[data-tick]'))return;const b=e.target.closest('[data-a]');if(!b||b.disabled)return;if(b.classList.contains('bm'))e.preventDefault();const [a,v]=b.dataset.a.split(':');if(await A[a](v??b.dataset.v,b)!==1&&!still1.has(a))draw()})
document.addEventListener('keydown',e=>{if(e.target.id==='drop'&&(e.key==='Enter'||e.key===' ')){e.preventDefault();$('files').click()}})
async function codTick(t){const no=t.dataset.ct||t.dataset.cg,b=stat.slip.get(no),v=t.dataset.ct?(t.checked?b.paid:null):t.value===''?NaN:+t.value;if(v!==null&&!(v>=0)){toast('ใส่ยอดเป็นตัวเลขก่อน');return draw()}
 t.disabled=true;try{await codSet(no,v,'');toast(v===null?'เอาติ๊กออกแล้ว':`บันทึก ${A4(b.acc)} โอน ${D(b.d)} ได้รับ ${B2(v)} บาท`)}catch(e){toast(e.message)}draw()}
document.addEventListener('change',e=>{const t=e.target,i=t.id;if(t.dataset.ct||t.dataset.cg)return void codTick(t);if(t.dataset.cv){const p=stat.slip.get(document.querySelector('[data-a=codsave]').dataset.v);$('cvs').textContent=B2(Math.round((p.paid-[...document.querySelectorAll('[data-cv]')].reduce((a,x)=>a+(x.checked?0:+x.dataset.n),0))*100)/100);return}if(t.dataset.cd){t.checked?chkSel.add(t.dataset.cd):chkSel.delete(t.dataset.cd);return}if(t.dataset.tick){t.checked?sel.add(t.dataset.tick):sel.delete(t.dataset.tick);return draw()}
 if(i==='files'){take(t.files);t.value='';return}
 if(i==='tickall'){sel=new Set(t.checked?shown.filter(pend).map(x=>x.id):[]);return draw()}
 const k={day:'day',ship:'ship',sd:'sd',sc:'sc',rm:'rm',cm:'cm'}[i];if(k){st[k]=t.value;st.pg=st.spg=0;sel.clear();draw()}})
let tm;document.addEventListener('input',e=>{const i=e.target.id;if(!['q','sq','rq','cq'].includes(i))return;st[i]=e.target.value;st.fq=false;st.pg=st.spg=st.rpg=0;sel.clear();clearTimeout(tm);tm=setTimeout(()=>{draw();const n=$(i);n.focus();n.setSelectionRange(n.value.length,n.value.length)},280)})
let dg=0;addEventListener('dragenter',e=>{if(e.dataTransfer?.types.includes('Files')){dg++;document.body.classList.add('over')}});addEventListener('dragleave',()=>{if(--dg<1){dg=0;document.body.classList.remove('over')}});addEventListener('dragover',e=>e.preventDefault());addEventListener('drop',e=>{e.preventDefault();dg=0;document.body.classList.remove('over');if(e.dataTransfer?.files.length)take(e.dataTransfer.files)})
addEventListener('hashchange',()=>{st.cal='';sel.clear();draw();scrollTo(0,0)})

// ---------- เริ่ม ----------
async function boot(s){Object.assign(st,s||{});draw()
 db=await window.claude?.use('db')
 if(!db){$('main').innerHTML='<p class="empty">เปิดข้อมูลไม่ได้ ลองเข้าสู่ระบบ Claude แล้วกด F5</p>';return}
 const slow=setTimeout(()=>toast('โหลดข้อมูลนานกว่าปกติ ตัวเลขอาจยังไม่ใช่ล่าสุด'),10000);let first=true,t
 db.collection('log').onSnapshot(q=>{
  if(!q.metadata.fromCache)clearTimeout(slow);else if(!q.size)return
  docs=q.docs.map(d=>({...d.data(),_id:d.id}));clearTimeout(t)
  t=setTimeout(()=>{ready=true;build();if(first){first=false;if(!st.sd){const w=sentJ().filter(x=>['lost','recheck','wait'].includes(x.cls)&&x.chk.last).map(x=>x.scan).sort();st.sd=st.rm=w[0]||''}}
   const a=document.activeElement;if(a&&(['q','sq','rq','cq'].includes(a.id)||a.dataset?.cg))return;draw()},first?0:150)
 },()=>{clearTimeout(slow);toast('การเชื่อมต่อข้อมูลหลุด กด F5 เพื่อโหลดใหม่')})
}
const hot=window.claude?.hot;hot?.snapshot?.(()=>st);hot?.ready?hot.ready(boot):boot(hot?.data)
window.PC={st,get all(){return all},get docs(){return docs},live,pend,parse,xlsx,take,jtBot}
}
