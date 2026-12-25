// เชื่อม app.js กับที่เก็บข้อมูลใน Google Sheet (ผ่าน Apps Script ตาม URL ใน config.js)
{
const KEY='parcelcheck-token',M=new Map();let rev=0,token='',cb=null,fail=null,busy=null
try{token=localStorage.getItem(KEY)||''}catch{}
const keep=t=>{token=t;try{t?localStorage.setItem(KEY,t):localStorage.removeItem(KEY)}catch{}}
const err=(code,message)=>Object.assign(new Error(message||code),{code})
async function call(q){let r;try{r=await fetch(window.PARCEL_API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({...q,token})});r=await r.json()}catch{throw err('unavailable')}
 if(r.error)throw err(r.error,r.message);return r}
const fire=()=>cb?.({metadata:{fromCache:false},size:M.size,docs:[...M].map(([id,d])=>({id,data:()=>d}))})
function pull(){return busy??=(async()=>{try{const r=await call({op:'list',since:rev});for(const d of r.docs)M.set(d.id,JSON.parse(d.json));const ch=r.docs.length||!rev;rev=r.rev;return ch}finally{busy=null}})()}
const put=(id,v)=>call({op:'put',id,json:JSON.stringify(v)}).then(()=>{M.set(id,v)})
const db={doc:p=>{const id=p.split('/')[1];return{set:async v=>{await put(id,v);fire()},update:async v=>{await put(id,{...M.get(id),...v});fire()}}},
 collection:()=>({onSnapshot(f,e){cb=f;fail=e;fire();setInterval(async()=>{if(document.hidden)return;try{if(await pull())fire()}catch(x){if(x.code==='auth'){keep('');location.reload()}}},20000);document.addEventListener('visibilitychange',async()=>{if(!document.hidden)try{if(await pull())fire()}catch{}})}})}
const SAY={pass:'รหัสไม่ถูกต้อง',short:'รหัสต้องมีอย่างน้อย 6 ตัว',locked:'ใส่ผิดหลายครั้ง รอ 10 นาทีแล้วลองใหม่',setup:'ที่เก็บข้อมูลยังไม่ได้ตั้งค่า ให้รัน setup ใน Apps Script ก่อน',unavailable:'ติดต่อที่เก็บข้อมูลไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่'}
function login(fresh){return new Promise(ok=>{const m=document.getElementById('main')
 m.innerHTML=`<section style="max-width:420px;width:100%;margin:6vh auto"><h1>${fresh?'ตั้งรหัสทีม':'ใส่รหัสทีม'}</h1><p class="mut" style="margin:6px 0 14px">${fresh?'ตั้งครั้งเดียว ทุกคนในทีมใช้รหัสนี้เปิดเว็บ อย่างน้อย 6 ตัว อย่าใช้รหัสเดียวกับบัญชีอื่น':'เครื่องนี้จะจำไว้ให้ ไม่ต้องใส่ทุกครั้ง'}</p><form id="lf"><input id="lp" type="password" autocomplete="${fresh?'new':'current'}-password" aria-label="รหัสทีม" required style="width:100%"><br><br><button class="pri">${fresh?'บันทึกรหัสและเข้าเว็บ':'เข้าเว็บ'}</button><p id="le" class="cr" role="alert" style="margin-top:10px"></p></form></section>`
 document.getElementById('lp').focus()
 document.getElementById('lf').onsubmit=async e=>{e.preventDefault();const b=e.target.querySelector('button'),l=document.getElementById('le');b.disabled=true;l.textContent='';try{keep((await call({op:'login',pass:document.getElementById('lp').value})).token);m.innerHTML='<p class="empty">กำลังโหลดข้อมูล…</p>';ok()}catch(x){l.textContent=SAY[x.code]||SAY.unavailable;b.disabled=false}}})}
async function open(){
 for(;;)try{if(!token)await login(!(await call({op:'state'})).set);await pull();return db}
 catch(x){if(x.code==='auth'){keep('');continue}
  const m=document.getElementById('main');m.innerHTML=`<section class="empty"><p>${SAY[x.code]||SAY.unavailable}</p><br><button id="again">ลองใหม่</button></section>`;await new Promise(r=>document.getElementById('again').onclick=r);m.innerHTML='<p class="empty">กำลังโหลดข้อมูล…</p>'}
}
const downloads={save:async({filename,data})=>{const u=URL.createObjectURL(new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000)}}
window.claude={use:async n=>n==='db'?open():n==='downloads'?downloads:null}
}
