/* Footprint Bench: page logic: form, preview, outputs */
"use strict";
(function(){
const KEY="footprint-bench-simple-v1";
let state={tpl:"dual",vals:{},name:"",nameAuto:true,view:"kicad"};
try{const s=JSON.parse(localStorage.getItem(KEY)||"null");if(s&&TPL[s.tpl]&&s.tpl!=="custom"){state.tpl=s.tpl;state.vals=s.vals||{};state.name=s.name||"";state.nameAuto=s.nameAuto!==false;state.view=s.view==="manual"?"manual":"kicad"}}catch(e){}
for(const t of TPL_ORDER){const d={};for(const f of TPL[t].fields)d[f.k]=f.t==="range"?f.def.map(String):String(f.def);state.vals[t]=Object.assign(d,state.vals[t]||{})}
let saveT=0;const persist=()=>{clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}},300)};
const $=s=>document.querySelector(s);
const O={density:"N",minGap:0.2,silkClr:0.2,court:NaN,round:true,kv:"8",origin:"pin1"};

function getP(){const d=TPL[state.tpl],v=state.vals[state.tpl],p={},errs=[],bad=new Set();
  for(const f of d.fields){const raw=v[f.k];
    if(f.t==="text"||f.t==="select"){p[f.k]=String(raw??"").trim();continue}
    if(f.t==="range"){let a=num(raw&&raw[0]),b=num(raw&&raw[1]);if(isNaN(a)&&isNaN(b)){errs.push(`Enter a value for “${f.label}”.`);bad.add(f.k);continue}
      if(isNaN(a))a=b;if(isNaN(b))b=a;if(a>b)[a,b]=[b,a];p[f.k]=[a,b];continue}
    let x=num(raw);if(isNaN(x)){if(f.opt)x=0;else{errs.push(`Enter a value for “${f.label}”.`);bad.add(f.k);continue}}
    if(f.t==="int")x=Math.round(x);p[f.k]=x}
  return{p,errs,bad}}

/* form */
function renderTiles(){$("#tiles").innerHTML=TPL_ORDER.map(t=>`<button type="button" class="tile" data-tpl="${t}" aria-pressed="${state.tpl===t}"><svg viewBox="0 0 48 32" aria-hidden="true">${PIC[t]}</svg>${TPL[t].title}</button>`).join("");$("#tplSub").textContent=TPL[state.tpl].sub}
$("#tiles").addEventListener("click",e=>{const b=e.target.closest("[data-tpl]");if(!b||b.dataset.tpl===state.tpl)return;state.tpl=b.dataset.tpl;state.nameAuto=true;view.user=false;renderForm();update()});
function renderForm(){renderTiles();renderDiag();const v=state.vals[state.tpl];
  $("#fields").innerHTML=TPL[state.tpl].fields.map(f=>{const sym=f.sym?`<span class="sym">${esc(f.sym)}</span>`:"",id="f_"+f.k;let c;
    if(f.t==="range")c=`<div class="pair"><input id="${id}_0" data-k="${f.k}" data-i="0" inputmode="decimal" placeholder="min" value="${esc(v[f.k][0])}" aria-label="${esc(f.label)} minimum"><span>to</span><input data-k="${f.k}" data-i="1" inputmode="decimal" placeholder="max" value="${esc(v[f.k][1])}" aria-label="${esc(f.label)} maximum"></div>`;
    else if(f.t==="select")c=`<select id="${id}" data-k="${f.k}">${f.opts.map(x=>`<option${x===v[f.k]?" selected":""}>${esc(x)}</option>`).join("")}</select>`;
    else c=`<input id="${id}" data-k="${f.k}" ${f.t==="text"?'class="left" spellcheck="false"':`inputmode="${f.t==="int"?"numeric":"decimal"}"`} value="${esc(v[f.k])}">`;
    const unit=(f.t==="len"||f.t==="range")?` <span class="u">mm</span>`:"";
    return`<div class="fld" data-f="${f.k}"><label for="${f.t==="range"?id+"_0":id}">${esc(f.label)}${unit}${sym}</label>${c}${f.hint?`<small>${esc(f.hint)}</small>`:""}</div>`}).join("")}
$("#fields").addEventListener("input",e=>{const t=e.target,k=t.dataset.k;if(!k)return;const v=state.vals[state.tpl];if(t.dataset.i!==undefined)v[k][+t.dataset.i]=t.value;else v[k]=t.value;schedule()});
$("#fields").addEventListener("change",e=>{if(e.target.tagName==="SELECT")schedule()});
$("#name").addEventListener("input",e=>{state.name=e.target.value;state.nameAuto=false;schedule()});
$("#resetName").onclick=()=>{state.nameAuto=true;update()};

/* preview */
const svg=$("#svg");let view={vb:null,user:false};let cur=null,curText="";
function fitBox(g){const C=g.crt;let l=C.l,r=C.r,t=Math.min(C.t,g.ref.y-0.7),b=Math.max(C.b,g.val.y+0.7);const w=r-l,h=b-t,pad=Math.max(w,h)*0.1+0.4;return{x:l-pad,y:t-pad,w:w+2*pad,h:h+2*pad}}
function setVB(){const r=svg.getBoundingClientRect();let{x,y,w,h}=view.vb;const ar=r.width&&r.height?r.width/r.height:1.4;if(w/h<ar){const nw=h*ar;x-=(nw-w)/2;w=nw}else{const nh=w/ar;y-=(nh-h)/2;h=nh}svg.setAttribute("viewBox",`${x} ${y} ${w} ${h}`);return{x,y,w,h}}
function shapeSVG(q,fill,extra=""){const tr=q.rot?` transform="rotate(${q.rot} ${q.x} ${q.y})"`:"";
  if(q.shape==="circle")return`<circle cx="${q.x}" cy="${q.y}" r="${Math.min(q.w,q.h)/2}" fill="${fill}"${extra}/>`;
  const m=Math.min(q.w,q.h),rx=q.shape==="oval"?m/2:q.shape==="roundrect"?Math.min(0.25*m,0.25):0;
  return`<rect x="${q.x-q.w/2}" y="${q.y-q.h/2}" width="${q.w}" height="${q.h}" rx="${rx}" fill="${fill}"${tr}${extra}/>`}
function drawBoard(){const g=cur;if(!g){svg.innerHTML="";return}
  if(!view.user||!view.vb)view.vb=fitBox(g);const vb=setVB();const span=Math.max(vb.w,vb.h);const st=[0.1,0.25,0.5,1,2.5,5,10,25].find(s=>span/s<=36)||25;
  let o=`<defs><pattern id="hatch" patternUnits="userSpaceOnUse" width="0.16" height="0.16" patternTransform="rotate(45)"><rect width="0.07" height="0.16" fill="rgba(225,230,226,.85)"/></pattern></defs>`;
  let gl="";const x0=Math.floor((vb.x-vb.w)/st)*st,x1=vb.x+2*vb.w,y0=Math.floor((vb.y-vb.h)/st)*st,y1=vb.y+2*vb.h;
  for(let x=x0;x<=x1;x+=st)gl+=`M${x} ${y0}V${y1}`;for(let y=y0;y<=y1;y+=st)gl+=`M${x0} ${y}H${x1}`;
  o+=`<path d="${gl}" stroke="rgba(255,255,255,.07)" stroke-width="1" vector-effect="non-scaling-stroke" fill="none"/>`;
  o+=g.lines.filter(l=>l.layer==="F.Fab").map(l=>`<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#9DB7E0" stroke-width="${l.w}"/>`).join("");
  o+=g.pads.map((q,i)=>q.type==="paste"?"":`<g data-pad="${i}">${shapeSVG(q,"#D8B25A")}${q.drill?`<circle cx="${q.x}" cy="${q.y}" r="${q.drill/2}" fill="#06170E"/>`:""}</g>`).join("");
  o+=g.pads.map(q=>q.type==="paste"||(q.type==="smd"&&q.paste&&q.ep)?shapeSVG(q,"url(#hatch)",' pointer-events="none" opacity=".7"'):"").join("");
  o+=g.pads.map(q=>{if(q.type==="paste"||!q.num)return"";const s=Math.min(1.1,Math.min(q.w,q.h)*0.5,q.num.length>2?q.w*0.35:9);return s<0.12?"":`<text x="${q.x}" y="${q.y}" font-size="${s}" fill="#3A2906" font-weight="600" text-anchor="middle" dominant-baseline="central" pointer-events="none" font-family="IBM Plex Sans,sans-serif">${esc(q.num)}</text>`}).join("");
  o+=g.lines.filter(l=>l.layer==="F.SilkS").map(l=>`<line x1="${l.x1}" y1="${l.y1}" x2="${l.x2}" y2="${l.y2}" stroke="#F4F4EF" stroke-width="${l.w}" stroke-linecap="round"/>`).join("");
  o+=g.polys.map(p=>`<polygon points="${p.pts.map(a=>a.join(",")).join(" ")}" fill="#F4F4EF"/>`).join("");
  const C=g.crt;o+=`<rect x="${C.l}" y="${C.t}" width="${C.r-C.l}" height="${C.b-C.t}" fill="none" stroke="#FF7AB8" stroke-width="1.25" vector-effect="non-scaling-stroke"/>`;
  const cs=Math.max(0.25,span*0.02);o+=`<path d="M${-cs} 0H${cs}M0 ${-cs}V${cs}" stroke="rgba(255,255,255,.6)" stroke-width="1" vector-effect="non-scaling-stroke"/>`;
  svg.innerHTML=o;$("#hud").textContent=`Grid ${f2(st)} mm. Cross = origin (0, 0).`}
svg.addEventListener("pointermove",e=>{const t=e.target.closest&&e.target.closest("[data-pad]");if(!cur)return;
  if(t){const q=cur.pads[+t.dataset.pad];$("#hud").textContent=`Pad ${q.num}: ${f2(q.w)} × ${f2(q.h)} mm at X ${f2(q.x)}, Y ${f2(q.y)}`}});
svg.addEventListener("wheel",e=>{if(!cur)return;e.preventDefault();const r=svg.getBoundingClientRect(),v=svg.viewBox.baseVal;const px=v.x+(e.clientX-r.left)/r.width*v.width,py=v.y+(e.clientY-r.top)/r.height*v.height,k=e.deltaY>0?1.15:1/1.15;
  view.vb={x:px-(px-v.x)*k,y:py-(py-v.y)*k,w:v.width*k,h:v.height*k};view.user=true;drawBoard()},{passive:false});
$("#zFit").onclick=()=>{view.user=false;drawBoard()};
new ResizeObserver(()=>{if(cur)drawBoard()}).observe($("#board"));

/* outputs */
const td=x=>`<td>${esc(x)}</td>`;
const SHAPE={rect:"Rectangle",roundrect:"Rounded rectangle",circle:"Circle",oval:"Oval"};
function manualHTML(g){
  const cu=g.pads.filter(q=>q.type!=="paste"),pa=g.pads.filter(q=>q.type==="paste");
  const ori=g.originPin1?"Origin (0, 0) is the centre of pin 1.":"Origin (0, 0) is the centre of the part.";
  let h=`<p class="note">All values in mm. ${ori} X increases to the right, Y increases downwards (KiCad convention). Viewed from the top.</p>`;
  h+=`<h3>Key values</h3><table class="data"><tbody>${g.summary.map(([a,b])=>`<tr><th>${esc(a)}</th>${td(b)}</tr>`).join("")}<tr><th>Courtyard size</th>${td(`${f2(g.crt.r-g.crt.l)} × ${f2(g.crt.b-g.crt.t)} mm`)}</tr></tbody></table>`;
  h+=`<h3>Pads (${cu.length})</h3><div class="tw"><table class="data"><thead><tr><th>Pad</th><th>Type</th><th>Shape</th><th>X</th><th>Y</th><th>Width</th><th>Height</th><th>Drill</th><th>Layers</th></tr></thead><tbody>${
    cu.map(q=>`<tr>${td(q.num||"–")}${td(q.type==="smd"?"SMD":"Through-hole")}${td(SHAPE[q.shape]||q.shape)}${td(f2(q.x))}${td(f2(q.y))}${td(f2(q.w))}${td(f2(q.h))}${td(q.drill?f2(q.drill):"–")}${td(q.type==="smd"?(q.paste?"F.Cu, F.Paste, F.Mask":"F.Cu, F.Mask"):"*.Cu, *.Mask")}</tr>`).join("")}</tbody></table></div>`;
  if(pa.length)h+=`<h3>Paste windows on the exposed pad (${pa.length})</h3><p class="note">Pads with no number, on layer F.Paste only.</p><div class="tw"><table class="data"><thead><tr><th>X</th><th>Y</th><th>Width</th><th>Height</th></tr></thead><tbody>${pa.map(q=>`<tr>${td(f2(q.x))}${td(f2(q.y))}${td(f2(q.w))}${td(f2(q.h))}</tr>`).join("")}</tbody></table></div>`;
  const seg=(layer,w)=>{const L=g.lines.filter(l=>l.layer===layer);return L.length?`<div class="tw"><table class="data"><thead><tr><th>Line</th><th>Start X</th><th>Start Y</th><th>End X</th><th>End Y</th></tr></thead><tbody>${L.map((l,i)=>`<tr>${td(i+1)}${td(f2(l.x1))}${td(f2(l.y1))}${td(f2(l.x2))}${td(f2(l.y2))}</tr>`).join("")}</tbody></table></div>`:`<p class="note">None.</p>`};
  h+=`<h3>Silkscreen lines (F.SilkS, width 0.12)</h3>${seg("F.SilkS")}`;
  if(g.polys.length)h+=`<p class="note">Pin 1 marker, a filled triangle on F.SilkS with corners at ${g.polys[0].pts.map(([x,y])=>`(${f2(x)}, ${f2(y)})`).join(", ")}.</p>`;
  h+=`<h3>Body outline (F.Fab, width 0.1)</h3>${seg("F.Fab")}`;
  const C=g.crt;h+=`<h3>Courtyard (F.CrtYd, width 0.05)</h3><p class="note">Rectangle from (${f2(C.l)}, ${f2(C.t)}) to (${f2(C.r)}, ${f2(C.b)}).</p>`;
  h+=`<h3>Text</h3><p class="note">Reference “REF**” on F.SilkS at (${f2(g.ref.x)}, ${f2(g.ref.y)}), size 1 mm. Value on F.Fab at (${f2(g.val.x)}, ${f2(g.val.y)}), size 1 mm.</p>`;
  return h}
function csv(g){const r=[["Pad","Type","Shape","X (mm)","Y (mm)","Width (mm)","Height (mm)","Drill (mm)","Layers"]];
  g.pads.forEach(q=>r.push([q.num||(q.type==="paste"?"paste":""),q.type==="smd"?"SMD":q.type==="paste"?"Paste only":"Through-hole",q.shape,f2(q.x),f2(q.y),f2(q.w),f2(q.h),q.drill?f2(q.drill):"",q.type==="smd"?(q.paste?"F.Cu F.Paste F.Mask":"F.Cu F.Mask"):q.type==="paste"?"F.Paste":"*.Cu *.Mask"]));
  return r.map(a=>a.map(x=>/[",]/.test(x)?`"${x.replace(/"/g,'""')}"`:x).join(",")).join("\n")+"\n"}
function manualText(g){const cu=g.pads.filter(q=>q.type!=="paste");let t=`${state.name}\nAll values in mm. ${g.originPin1?"Origin = centre of pin 1.":"Origin = centre of part."} Y increases downwards.\n\n`;
  t+=g.summary.map(([a,b])=>`${a}: ${b}`).join("\n")+"\n\nPads\nPad\tX\tY\tWidth\tHeight\tDrill\n"+cu.map(q=>[q.num,f2(q.x),f2(q.y),f2(q.w),f2(q.h),q.drill?f2(q.drill):"-"].join("\t")).join("\n");
  t+="\n\nSilkscreen lines (x1, y1 to x2, y2)\n"+g.lines.filter(l=>l.layer==="F.SilkS").map(l=>`(${f2(l.x1)}, ${f2(l.y1)}) to (${f2(l.x2)}, ${f2(l.y2)})`).join("\n");
  t+="\n\nBody outline\n"+g.lines.filter(l=>l.layer==="F.Fab").map(l=>`(${f2(l.x1)}, ${f2(l.y1)}) to (${f2(l.x2)}, ${f2(l.y2)})`).join("\n");
  const C=g.crt;t+=`\n\nCourtyard rectangle: (${f2(C.l)}, ${f2(C.t)}) to (${f2(C.r)}, ${f2(C.b)})\n`;return t}

function setView(v){state.view=v;document.querySelectorAll("[data-view]").forEach(b=>b.setAttribute("aria-selected",b.dataset.view===v));$("#pKicad").hidden=v!=="kicad";$("#pManual").hidden=v!=="manual";persist()}
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>setView(b.dataset.view));

let tmr=0;function schedule(){clearTimeout(tmr);tmr=setTimeout(update,80)}
function update(){const{p,errs,bad}=getP();let g=null,err=null;
  document.querySelectorAll(".fld").forEach(el=>el.classList.toggle("bad",bad.has(el.dataset.f)));
  if(errs.length)err=errs[0];else try{g=finalize(GEN[state.tpl](p,O),O)}catch(e){err=e.message||"Those values don’t make a footprint."}
  if(g){if(state.nameAuto)state.name=g.name;state.name=String(state.name||"").replace(/[\s\/\\:*?"<>|]+/g,"_")||g.name}
  cur=g;const ni=$("#name");if(document.activeElement!==ni)ni.value=state.name;$("#resetName").hidden=!(g&&!state.nameAuto&&g.name!==state.name);
  $("#boardMsg").textContent=err||"";$("#boardMsg").classList.toggle("on",!!err);drawBoard();
  const ck=err?[["e",err]]:g.warn.map(w=>["w",w]);$("#checks").innerHTML=ck.map(([c,t])=>`<li class="${c}">${esc(t)}</li>`).join("");
  curText=g?toKicad(g,{name:state.name,descr:g.descr,tags:g.tags,ds:"",model:""},O):"";
  $("#code").textContent=curText||"Fix the values above to make the file.";$("#fname").textContent=g?state.name+".kicad_mod":"";
  $("#manual").innerHTML=g?manualHTML(g):`<p class="note">Fix the values above to see the coordinates.</p>`;
  document.querySelectorAll(".needg").forEach(b=>b.disabled=!g);persist()}

/* save / copy */
let downloads=null,toastT=0;const toast=(id,t)=>{const el=$(id);el.textContent=t;clearTimeout(toastT);toastT=setTimeout(()=>el.textContent="",5000)};
async function save(name,data,tid){
  if(downloads){try{await downloads.save({filename:name,data});toast(tid,"Saved.")}catch(e){toast(tid,e&&e.code==="host_unavailable"?"This app can’t save files. Use Copy instead.":"Not saved.")}return}
  const url=URL.createObjectURL(new Blob([data],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);toast(tid,"Downloaded.")}
async function copy(text,tid){let ok=false;try{await navigator.clipboard.writeText(text);ok=true}catch(e){}
  if(!ok){const ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();try{ok=document.execCommand("copy")}catch(e){}ta.remove()}
  toast(tid,ok?"Copied.":"Copy didn’t work here. Select the text and copy it by hand.")}
$("#saveK").onclick=()=>cur&&save(state.name+".kicad_mod",curText,"#tK");
$("#copyK").onclick=()=>cur&&copy(curText,"#tK");
$("#saveM").onclick=()=>cur&&save(state.name+"_coordinates.csv",csv(cur),"#tM");
$("#copyM").onclick=()=>cur&&copy(manualText(cur),"#tM");

/* ---- UI hooks (need the page) ---- */
function renderDiag(){$("#diag").innerHTML=DG(state.tpl)+`<figcaption>Click a label to jump to its field. The field you’re editing lights up here.</figcaption>`}
function hl(k){document.querySelectorAll("#diag .dim").forEach(g=>g.classList.toggle("hl",g.dataset.k===k))}
$("#fields").addEventListener("focusin",e=>hl(e.target.dataset.k));
$("#fields").addEventListener("focusout",()=>hl(null));
$("#diag").addEventListener("click",e=>{const g=e.target.closest(".dim");if(!g)return;const el=document.getElementById("f_"+g.dataset.k)||document.getElementById("f_"+g.dataset.k+"_0");if(el){el.focus();el.scrollIntoView({block:"center",behavior:"smooth"})}});
$("#diag").addEventListener("mouseover",e=>{const g=e.target.closest(".dim");document.querySelectorAll("#fields .fld").forEach(f=>f.classList.toggle("peek",!!g&&f.dataset.f===g.dataset.k))});
$("#diag").addEventListener("mouseleave",()=>document.querySelectorAll("#fields .fld.peek").forEach(f=>f.classList.remove("peek")));

renderForm();setView(state.view);update();
(async()=>{if(window.claude&&typeof window.claude.use==="function"){try{downloads=await window.claude.use("downloads")}catch(e){}}
  })();

})();
