/* Footprint Bench: package templates, IPC-7351B land pattern math, KiCad .kicad_mod writer */
"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const REFV="$"+"{REFERENCE}";
const UNITS={mm:1,mil:0.0254,in:25.4};
const UNIT_LABEL={mm:"mm",mil:"mil",in:"inch"};
const DENS={M:["Most","More copper: hand soldering, wave, rework"],N:["Nominal","Balanced: the usual choice for reflow"],L:["Least","Less copper: dense, high-component-count boards"]};

/* ---------- pictograms ---------- */
const PIC={
 chip:'<rect x="11" y="10" width="26" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="11" y="10" width="6" height="12" rx="1" fill="currentColor" opacity=".45"/><rect x="31" y="10" width="6" height="12" rx="1" fill="currentColor" opacity=".45"/>',
 dual:'<rect x="16" y="5" width="16" height="22" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/>'+[8,13,18,23].map(y=>`<rect x="9" y="${y}" width="7" height="2" fill="currentColor"/><rect x="32" y="${y}" width="7" height="2" fill="currentColor"/>`).join("")+'<circle cx="19.5" cy="8.5" r="1.2" fill="currentColor"/>',
 sot:'<rect x="17" y="9" width="14" height="14" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="10" y="11" width="7" height="2.2" fill="currentColor"/><rect x="10" y="19" width="7" height="2.2" fill="currentColor"/><rect x="31" y="15" width="7" height="2.2" fill="currentColor"/>',
 quad:'<rect x="15" y="7" width="18" height="18" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/>'+[10,14,18,22].map(v=>`<rect x="10" y="${v-0.8}" width="5" height="1.6" fill="currentColor"/><rect x="33" y="${v-0.8}" width="5" height="1.6" fill="currentColor"/>`).join("")+[18,22,26,30].map(v=>`<rect x="${v-0.8}" y="2" width="1.6" height="5" fill="currentColor"/><rect x="${v-0.8}" y="25" width="1.6" height="5" fill="currentColor"/>`).join(""),
 nolead:'<rect x="13" y="5" width="22" height="22" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.4"/><rect x="19" y="11" width="10" height="10" fill="currentColor" opacity=".45"/>'+[10,14,18,22].map(v=>`<rect x="13" y="${v-0.8}" width="3.2" height="1.6" fill="currentColor"/><rect x="31.8" y="${v-0.8}" width="3.2" height="1.6" fill="currentColor"/>`).join("")+[18,22,26,30].map(v=>`<rect x="${v-0.8}" y="5" width="1.6" height="3.2" fill="currentColor"/><rect x="${v-0.8}" y="23.8" width="1.6" height="3.2" fill="currentColor"/>`).join(""),
 bga:'<rect x="11" y="3" width="26" height="26" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/>'+[0,1,2,3].map(r=>[0,1,2,3].map(c=>`<circle cx="${16.5+c*5}" cy="${8.5+r*5}" r="1.6" fill="currentColor"/>`).join("")).join(""),
 tht:'<rect x="14" y="3" width="20" height="26" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 1.5"/>'+[8,14,20,26].map(y=>`<circle cx="17" cy="${y-2}" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="31" cy="${y-2}" r="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>`).join("")
};

/* ---------- templates (defaults in mm) ---------- */
const TPL={
 chip:{title:"Chip",sub:"Two-terminal chip parts: resistors, capacitors, inductors, LEDs (0402, 0603, 0805, 1206…).",fields:[
  {k:"prefix",t:"text",label:"Name prefix",hint:"R, C, L, D, LED, Fuse… goes at the front of the name",def:"C"},
  {k:"L",t:"range",label:"Body length",sym:"L",def:[1.45,1.75]},
  {k:"W",t:"range",label:"Body width",sym:"W",def:[0.65,0.95]},
  {k:"T",t:"range",label:"Terminal length",sym:"T, a or L1",def:[0.2,0.5]},
  {k:"H",t:"len",label:"Height, max",sym:"H",def:0.95,opt:1}]},
 dual:{title:"SOIC / SOP",sub:"Gull-wing leads on two sides: SOIC, SOP, SSOP, TSSOP, MSOP, also with an exposed pad.",fields:[
  {k:"family",t:"text",label:"Package family",hint:"Used at the start of the footprint name",def:"SOIC"},
  {k:"N",t:"int",label:"Pin count",def:8},
  {k:"e",t:"len",label:"Pin pitch",sym:"e",def:1.27},
  {k:"HE",t:"range",label:"Lead span, tip to tip",sym:"E or HE",def:[5.8,6.2]},
  {k:"Lf",t:"range",label:"Foot length",sym:"L",def:[0.4,1.27]},
  {k:"b",t:"range",label:"Lead width",sym:"b",def:[0.31,0.51]},
  {k:"D",t:"len",label:"Body length",sym:"D",def:4.9},
  {k:"E1",t:"len",label:"Body width",sym:"E1",def:3.9},
  {k:"epW",t:"len",label:"Exposed pad width",sym:"E2",hint:"Leave at 0 when there is no exposed pad",def:0,opt:1},
  {k:"epH",t:"len",label:"Exposed pad length",sym:"D2",def:0,opt:1},
  {k:"H",t:"len",label:"Height, max",sym:"A",def:1.75,opt:1}]},
 sot:{title:"SOT-23",sub:"SOT-23 with 3, 5 or 6 leads (also SC-59, SC-74, TSOT-23).",fields:[
  {k:"variant",t:"select",label:"Lead count",opts:["SOT-23","SOT-23-5","SOT-23-6"],def:"SOT-23"},
  {k:"e",t:"len",label:"Pin pitch",sym:"e",def:0.95},
  {k:"HE",t:"range",label:"Lead span, tip to tip",sym:"E or HE",def:[2.1,2.64]},
  {k:"Lf",t:"range",label:"Foot length",sym:"L",def:[0.3,0.6]},
  {k:"b",t:"range",label:"Lead width",sym:"b",def:[0.3,0.5]},
  {k:"D",t:"len",label:"Body length",sym:"D",def:2.9},
  {k:"E1",t:"len",label:"Body width",sym:"E1",def:1.3},
  {k:"H",t:"len",label:"Height, max",sym:"A",def:1.12,opt:1}]},
 quad:{title:"QFP",sub:"Gull-wing leads on four sides: QFP, LQFP, TQFP.",fields:[
  {k:"family",t:"text",label:"Package family",def:"LQFP"},
  {k:"Ny",t:"int",label:"Pins on the left side",hint:"Same count on the right side",def:12},
  {k:"Nx",t:"int",label:"Pins on the bottom side",hint:"Same count on the top side",def:12},
  {k:"e",t:"len",label:"Pin pitch",sym:"e",def:0.5},
  {k:"HX",t:"range",label:"Lead span, left to right",sym:"HD",def:[8.8,9.2]},
  {k:"HY",t:"range",label:"Lead span, top to bottom",sym:"HE",def:[8.8,9.2]},
  {k:"Lf",t:"range",label:"Foot length",sym:"L",def:[0.45,0.75]},
  {k:"b",t:"range",label:"Lead width",sym:"b",def:[0.17,0.27]},
  {k:"BX",t:"len",label:"Body width",sym:"D1",def:7},
  {k:"BY",t:"len",label:"Body height",sym:"E1",def:7},
  {k:"epW",t:"len",label:"Exposed pad width",sym:"D2",hint:"Leave at 0 when there is no exposed pad",def:0,opt:1},
  {k:"epH",t:"len",label:"Exposed pad height",sym:"E2",def:0,opt:1},
  {k:"H",t:"len",label:"Height, max",sym:"A",def:1.6,opt:1}]},
 nolead:{title:"QFN / DFN",sub:"No-lead packages with terminals under the body edge: QFN, DFN, SON, usually with an exposed pad.",fields:[
  {k:"family",t:"text",label:"Package family",def:"QFN"},
  {k:"Ny",t:"int",label:"Pins on the left side",hint:"Same count on the right side",def:8},
  {k:"Nx",t:"int",label:"Pins on the bottom side",hint:"Same count on top. Use 0 for DFN or SON (pins on two sides only)",def:8},
  {k:"e",t:"len",label:"Pin pitch",sym:"e",def:0.5},
  {k:"BX",t:"range",label:"Body width",sym:"D",def:[4.9,5.1]},
  {k:"BY",t:"range",label:"Body height",sym:"E",def:[4.9,5.1]},
  {k:"Lt",t:"range",label:"Terminal length",sym:"L",def:[0.3,0.5]},
  {k:"b",t:"range",label:"Terminal width",sym:"b",def:[0.18,0.3]},
  {k:"epW",t:"len",label:"Exposed pad width",sym:"D2",hint:"Leave at 0 when there is no exposed pad",def:3.45,opt:1},
  {k:"epH",t:"len",label:"Exposed pad height",sym:"E2",def:3.45,opt:1},
  {k:"pasteCov",t:"int",label:"Solder paste on exposed pad, %",hint:"50–70% is typical; the paste is split into windows to stop the part floating",def:60},
  {k:"H",t:"len",label:"Height, max",sym:"A",def:1,opt:1}]},
 bga:{title:"BGA",sub:"Ball grid arrays. Rows are letters (A, B, C… skipping I, O, Q, S, X, Z) and columns are numbers.",fields:[
  {k:"rows",t:"int",label:"Rows",def:8},
  {k:"cols",t:"int",label:"Columns",def:8},
  {k:"pitch",t:"len",label:"Ball pitch",sym:"e",def:0.8},
  {k:"ball",t:"len",label:"Ball diameter, nominal",sym:"b",def:0.4},
  {k:"padRatio",t:"ratio",label:"Pad size ÷ ball size",hint:"0.8 is typical for non-solder-mask-defined pads",def:0.8},
  {k:"BX",t:"len",label:"Body width",sym:"D",def:7},
  {k:"BY",t:"len",label:"Body height",sym:"E",def:7},
  {k:"removed",t:"text",label:"Missing balls",hint:"Positions with no ball, e.g. D4 D5 E4 E5",def:""},
  {k:"H",t:"len",label:"Height, max",sym:"A",def:1.2,opt:1}]},
 tht:{title:"Through-hole",sub:"DIP packages and pin headers, one or two rows.",fields:[
  {k:"family",t:"text",label:"Package family",hint:"e.g. DIP, PinHeader, PinSocket, TerminalBlock",def:"DIP"},
  {k:"rows",t:"select",label:"Rows",opts:["2","1"],def:"2"},
  {k:"n",t:"int",label:"Pins per row",def:4},
  {k:"pitch",t:"len",label:"Pin pitch",sym:"e",def:2.54},
  {k:"rowSp",t:"len",label:"Row spacing, centre to centre",sym:"eA or E",def:7.62,opt:1},
  {k:"lead",t:"len",label:"Lead size, max",sym:"b",hint:"For square or flat leads, use the diagonal",def:0.6},
  {k:"ann",t:"len",label:"Annular ring",hint:"Copper width around the hole, per side",def:0.4},
  {k:"numbering",t:"select",label:"Pin numbering",opts:["Around (DIP)","Zig-zag (header)"],def:"Around (DIP)"},
  {k:"BX",t:"len",label:"Body width",hint:"0 picks a size from the pin layout",def:6.35,opt:1},
  {k:"BY",t:"len",label:"Body length",def:0,opt:1}]},
};
const TPL_ORDER=["chip","dual","sot","quad","nolead","bga","tht"];

/* ---------- number helpers ---------- */
const num=s=>{if(s===null||s===undefined)return NaN;const t=String(s).trim().replace(",",".");return t===""?NaN:Number(t)};
const fmt=x=>{if(!isFinite(x))return"0";let s=String(Math.round(x*1e4)/1e4);if(s==="-0")s="0";if(/e/i.test(s))s=x.toFixed(4);return s};
const f2=x=>{let s=String(Math.round(x*1000)/1000);return s==="-0"?"0":s};
const up=x=>Math.ceil(x*100-1e-6)/100, dn=x=>Math.floor(x*100+1e-6)/100;
const hyp=(...a)=>Math.sqrt(a.reduce((s,x)=>s+x*x,0));
const nom=r=>(r[0]+r[1])/2;
const fam=(s,d)=>(String(s||"").trim().replace(/[\s\/\\:*?"<>|]+/g,"_")||d);
const uid=()=>(crypto.randomUUID?crypto.randomUUID():"xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==="x"?r:(r&3|8)).toString(16)}));
function need(c,m){if(!c)throw new Error(m)}

/* ---------- IPC-7351B land calculation ---------- */
const FAB=0.05,PLC=0.05;
function fil(kind,pitch,d){const i={M:0,N:1,L:2}[d]??1;
  if(kind==="gull")return{Jt:[0.55,0.35,0.15][i],Jh:[0.45,0.35,0.25][i],Js:pitch>0.625?[0.05,0.03,0.01][i]:[0.01,-0.02,-0.04][i]};
  if(kind==="chip")return{Jt:[0.55,0.35,0.15][i],Jh:-0.05,Js:[0.05,0,-0.05][i]};
  return{Jt:[0.4,0.3,0.2][i],Jh:0,Js:-0.04};}
function ipc(S,T,W,J){
  const[Lmin,Lmax]=S,[Tmin,Tmax]=T,[Wmin,Wmax]=W;
  const CL=Lmax-Lmin,CT=Tmax-Tmin,CW=Wmax-Wmin;
  const Smin=Lmin-2*Tmax,Smax=Lmax-2*Tmin,CS=Smax-Smin,CSr=Math.sqrt(CL*CL+2*CT*CT),SmaxR=Smax-(CS-CSr)/2;
  const Z=up(Lmin+2*J.Jt+hyp(CL,FAB,PLC));
  const G=Math.max(0,dn(SmaxR-2*J.Jh-hyp(CSr,FAB,PLC)));
  const X=up(Wmin+2*J.Js+hyp(CW,FAB,PLC));
  return{Z,G,X,len:Math.round((Z-G)/2*1000)/1000,C:Math.round((Z+G)/2*1000)/1000};
}
function fitX(X,pitch,o,notes){const lim=dn(pitch-o.minGap);
  if(X>lim&&lim>0){notes.push(`Pad width trimmed from ${f2(X)} to ${f2(lim)} mm to keep ${f2(o.minGap)} mm between neighbouring pads.`);return lim}return X}
function smd(n,x,y,w,h,o){return{num:String(n),type:"smd",shape:o.round?"roundrect":"rect",x,y,w,h,paste:true}}
function epPads(n,w,h,cov,o){
  cov=Math.max(10,Math.min(100,cov||100));
  const out=[{num:String(n),type:"smd",shape:o.round?"roundrect":"rect",x:0,y:0,w,h,paste:cov>=100,ep:true}];
  if(cov<100){const nx=Math.max(1,Math.ceil(w/1.6-1e-6)),ny=Math.max(1,Math.ceil(h/1.6-1e-6)),k=Math.sqrt(cov/100);
    const cw=w/nx,ch=h/ny,aw=dn(cw*k),ah=dn(ch*k);
    for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)out.push({num:"",type:"paste",shape:"roundrect",x:-w/2+cw*(i+.5),y:-h/2+ch*(j+.5),w:aw,h:ah})}
  return out}
function landSum(l,X,pitch){return[["Pad, length × width",`${f2(l.len)} × ${f2(X)} mm`],["Pad row centres",`${f2(l.C)} mm`],["Outer edges, Z",`${f2(l.Z)} mm`],["Gap between rows, G",`${f2(l.G)} mm`],["Gap between neighbours",`${f2(pitch-X)} mm`]]}

/* ---------- package generators ---------- */
const GEN={
 chip(p,o){
  const land=ipc(p.L,p.T,p.W,fil("chip",0,o.density));const cx=land.C/2;
  const pads=[smd(1,-cx,0,land.len,land.X,o),smd(2,cx,0,land.len,land.X,o)];
  const Ln=nom(p.L),Wn=nom(p.W),code=String(Math.round(Ln*10)).padStart(2,"0")+String(Math.round(Wn*10)).padStart(2,"0");
  const pre=fam(p.prefix,"C");
  return{pads,body:{w:Ln,h:Wn},attr:"smd",marker:null,chamfer:false,notes:[],
   name:`${pre}_${code}Metric`,descr:`${pre} chip, ${code} metric (${f2(Ln)} x ${f2(Wn)} mm), IPC-7351B ${DENS[o.density][0].toLowerCase()} land pattern`,tags:`${pre.toLowerCase()} chip ${code}`,
   summary:[["Pad, length × width",`${f2(land.len)} × ${f2(land.X)} mm`],["Pad centres",`${f2(land.C)} mm`],["Outer edges, Z",`${f2(land.Z)} mm`],["Gap between pads, G",`${f2(land.G)} mm`]]};
 },
 dual(p,o){
  const N=p.N;need(N>=2&&N%2===0,"Pin count must be an even number, 2 or more.");need(p.e>0,"Pin pitch must be above 0.");
  const n=N/2,e=p.e,notes=[];const land=ipc(p.HE,p.Lf,p.b,fil("gull",e,o.density));const X=fitX(land.X,e,o,notes),cx=land.C/2;
  const pads=[];for(let i=0;i<n;i++)pads.push(smd(i+1,-cx,(i-(n-1)/2)*e,land.len,X,o));
  for(let i=0;i<n;i++)pads.push(smd(n+1+i,cx,((n-1-i)-(n-1)/2)*e,land.len,X,o));
  const ep=p.epW>0&&p.epH>0;if(ep)pads.push(...epPads(N+1,p.epW,p.epH,70,o));
  const F=fam(p.family,"SOIC");
  return{pads,body:{w:p.E1,h:p.D},attr:"smd",marker:"left",notes,
   name:`${F}-${N}${ep?"-1EP":""}_${f2(p.E1)}x${f2(p.D)}mm_P${f2(e)}mm${ep?`_EP${f2(p.epW)}x${f2(p.epH)}mm`:""}`,
   descr:`${F}, ${N} pins${ep?" plus exposed pad":""}, ${f2(p.E1)} x ${f2(p.D)} mm body, ${f2(e)} mm pitch`,tags:`${F} SO ${N} ${f2(e)}mm`,summary:landSum(land,X,e)};
 },
 sot(p,o){
  const e=p.e,notes=[];need(e>0,"Pin pitch must be above 0.");const land=ipc(p.HE,p.Lf,p.b,fil("gull",e,o.density));const X=fitX(land.X,e,o,notes),cx=land.C/2;
  const v=p.variant||"SOT-23";
  const pos=v==="SOT-23"?[[1,-cx,-e],[2,-cx,e],[3,cx,0]]:v==="SOT-23-5"?[[1,-cx,-e],[2,-cx,0],[3,-cx,e],[4,cx,e],[5,cx,-e]]:[[1,-cx,-e],[2,-cx,0],[3,-cx,e],[4,cx,e],[5,cx,0],[6,cx,-e]];
  return{pads:pos.map(([n,x,y])=>smd(n,x,y,land.len,X,o)),body:{w:p.E1,h:p.D},attr:"smd",marker:"left",notes,
   name:v,descr:`${v}, ${pos.length} pins, ${f2(e)} mm pitch`,tags:`${v} SOT`,summary:landSum(land,X,e)};
 },
 quad(p,o){return quadLike(p,o,false)},
 nolead(p,o){return quadLike(p,o,true)},
 bga(p,o){
  const{rows,cols,pitch}=p;need(rows>0&&cols>0,"Rows and columns must be 1 or more.");need(rows<=60&&cols<=60,"Rows and columns are limited to 60 each.");need(pitch>0,"Ball pitch must be above 0.");
  const d=dn(p.ball*(p.padRatio>0?p.padRatio:0.8));need(d>0,"Ball diameter must be above 0.");
  const rm=new Set(String(p.removed||"").toUpperCase().split(/[\s,;]+/).filter(Boolean));
  const pads=[];for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const nm=rowName(r)+(c+1);if(rm.has(nm))continue;
    pads.push({num:nm,type:"smd",shape:"circle",x:(c-(cols-1)/2)*pitch,y:(r-(rows-1)/2)*pitch,w:d,h:d,paste:true})}
  need(pads.length,"Every ball is marked as missing.");
  return{pads,body:{w:p.BX,h:p.BY},attr:"smd",marker:"corner",court:1,notes:[],
   name:`BGA-${pads.length}_${f2(p.BX)}x${f2(p.BY)}mm_Layout${cols}x${rows}_P${f2(pitch)}mm`,descr:`BGA, ${pads.length} balls, ${cols} x ${rows} grid, ${f2(pitch)} mm pitch, ${f2(p.BX)} x ${f2(p.BY)} mm body`,tags:`BGA ${pads.length} ${f2(pitch)}mm`,
   summary:[["Pad diameter",`${f2(d)} mm`],["Gap between pads",`${f2(pitch-d)} mm`],["Balls",`${pads.length}`]]};
 },
 tht(p,o){
  const rows=p.rows==="1"?1:2,n=p.n,pitch=p.pitch;need(n>=1,"Pins per row must be 1 or more.");need(pitch>0,"Pin pitch must be above 0.");need(p.lead>0,"Lead size must be above 0.");
  if(rows===2)need(p.rowSp>0,"Row spacing must be above 0 for two rows.");
  const drill=Math.round(Math.ceil((p.lead+0.2)/0.05-1e-6)*0.05*100)/100,pad=Math.round((drill+2*p.ann)*100)/100;
  const zig=String(p.numbering).startsWith("Zig");const pads=[];const mk=(nm,x,y)=>({num:String(nm),type:"thru_hole",shape:nm==1?(o.round?"roundrect":"rect"):"circle",x,y,w:pad,h:pad,drill});
  const yy=i=>(i-(n-1)/2)*pitch;
  if(rows===1){for(let i=0;i<n;i++)pads.push(mk(i+1,0,yy(i)))}
  else{const cx=p.rowSp/2;
    if(zig){for(let i=0;i<n;i++){pads.push(mk(2*i+1,-cx,yy(i)));pads.push(mk(2*i+2,cx,yy(i)))}}
    else{for(let i=0;i<n;i++)pads.push(mk(i+1,-cx,yy(i)));for(let i=0;i<n;i++)pads.push(mk(n+1+i,cx,yy(n-1-i)))}}
  const bw=p.BX>0?p.BX:(rows===2?Math.max(pitch,p.rowSp-1.27):pitch),bh=p.BY>0?p.BY:n*pitch;
  const F=fam(p.family,rows===2&&!zig?"DIP":"PinHeader"),N=rows*n,nn=String(n).padStart(2,"0");
  const name=rows===2&&!zig?`${F}-${N}_W${f2(p.rowSp)}mm`:`${F}_${rows}x${nn}_P${f2(pitch)}mm_Vertical`;
  return{pads,body:{w:bw,h:bh},attr:"through_hole",marker:"left",court:0.5,notes:[],originPin1:o.origin==="pin1",
   name,descr:`${F}, ${N} pins, ${rows} row${rows>1?"s":""}, ${f2(pitch)} mm pitch${rows>1?`, ${f2(p.rowSp)} mm row spacing`:""}`,tags:`THT ${F} ${f2(pitch)}mm`,
   summary:[["Drill",`${f2(drill)} mm`],["Pad diameter",`${f2(pad)} mm`],["Annular ring",`${f2((pad-drill)/2)} mm`],["Copper gap between pins",`${f2(pitch-pad)} mm`]]};
 }
};
function rowName(r){const L="ABCDEFGHJKLMNPRTUVWY";return r<20?L[r]:L[Math.floor(r/20)-1]+L[r%20]}
function quadLike(p,o,nl){
  const Nx=p.Nx,Ny=p.Ny,e=p.e;need(Nx>=0&&Ny>=0&&Nx+Ny>0,"Enter how many pins are on each side.");need(e>0,"Pin pitch must be above 0.");
  const notes=[],J=fil(nl?"nolead":"gull",e,o.density);
  const sx=nl?p.BX:p.HX,sy=nl?p.BY:p.HY,T=nl?p.Lt:p.Lf;
  const lx=ipc(sx,T,p.b,J),ly=ipc(sy,T,p.b,J);const Xx=fitX(lx.X,e,o,notes),Xy=fitX(ly.X,e,o,notes);
  const pads=[];let k=1;
  if(Ny)for(let i=0;i<Ny;i++)pads.push(smd(k++,-lx.C/2,(i-(Ny-1)/2)*e,lx.len,Xx,o));
  if(Nx)for(let i=0;i<Nx;i++)pads.push(smd(k++,(i-(Nx-1)/2)*e,ly.C/2,Xy,ly.len,o));
  if(Ny)for(let i=0;i<Ny;i++)pads.push(smd(k++,lx.C/2,((Ny-1-i)-(Ny-1)/2)*e,lx.len,Xx,o));
  if(Nx)for(let i=0;i<Nx;i++)pads.push(smd(k++,((Nx-1-i)-(Nx-1)/2)*e,-ly.C/2,Xy,ly.len,o));
  const N=k-1,ep=p.epW>0&&p.epH>0;if(ep)pads.push(...epPads(N+1,p.epW,p.epH,nl?p.pasteCov:70,o));
  const bw=nl?nom(p.BX):p.BX,bh=nl?nom(p.BY):p.BY;const F=fam(p.family,nl?(Nx?"QFN":"DFN"):"LQFP");
  const sum=landSum(lx,Xx,e);if(Math.abs(lx.C-ly.C)>0.005)sum.splice(2,0,["Pad row centres, top/bottom",`${f2(ly.C)} mm`]);
  return{pads,body:{w:bw,h:bh},attr:"smd",marker:"left",notes,
   name:`${F}-${N}${ep?"-1EP":""}_${f2(bw)}x${f2(bh)}mm_P${f2(e)}mm${ep?`_EP${f2(p.epW)}x${f2(p.epH)}mm`:""}`,
   descr:`${F}, ${N} pins${ep?" plus exposed pad":""}, ${f2(bw)} x ${f2(bh)} mm body, ${f2(e)} mm pitch`,tags:`${F} ${N} ${f2(e)}mm`,summary:sum};
}

/* ---------- finishing: silk, fab, courtyard, checks ---------- */
function bb(q){const r=(q.rot||0)*Math.PI/180,c=Math.abs(Math.cos(r)),s=Math.abs(Math.sin(r));const hw=(q.w*c+q.h*s)/2,hh=(q.w*s+q.h*c)/2;return{l:q.x-hw,r:q.x+hw,t:q.y-hh,b:q.y+hh}}
function clip(seg,rects){
  const hz=Math.abs(seg.y1-seg.y2)<1e-9;let a=hz?Math.min(seg.x1,seg.x2):Math.min(seg.y1,seg.y2),b=hz?Math.max(seg.x1,seg.x2):Math.max(seg.y1,seg.y2);
  const c=hz?seg.y1:seg.x1;let parts=[[a,b]];
  for(const r of rects){let lo,hi;if(hz){if(!(c>r.t&&c<r.b))continue;lo=r.l;hi=r.r}else{if(!(c>r.l&&c<r.r))continue;lo=r.t;hi=r.b}
    parts=parts.flatMap(([p,q])=>{if(q<=lo||p>=hi)return[[p,q]];const o=[];if(p<lo)o.push([p,lo]);if(q>hi)o.push([hi,q]);return o})}
  return parts.filter(([p,q])=>q-p>=0.15).map(([p,q])=>hz?{x1:p,y1:c,x2:q,y2:c}:{x1:c,y1:p,x2:c,y2:q});
}
function padGap(a,b){
  if(a.shape==="circle"&&b.shape==="circle"&&!a.rot&&!b.rot)return Math.hypot(a.x-b.x,a.y-b.y)-a.w/2-b.w/2;
  const A=bb(a),B=bb(b);const dx=Math.max(0,Math.max(A.l,B.l)-Math.min(A.r,B.r)),dy=Math.max(0,Math.max(A.t,B.t)-Math.min(A.b,B.b));
  if(dx===0&&dy===0)return-Math.min(Math.min(A.r,B.r)-Math.max(A.l,B.l),Math.min(A.b,B.b)-Math.max(A.t,B.t));
  const rad=q=>q.rot?0:q.shape==="roundrect"?Math.min(0.25*Math.min(q.w,q.h),0.25):q.shape==="oval"?Math.min(q.w,q.h)/2:0;
  if(dx>0&&dy>0){const r=rad(a)+rad(b);return Math.hypot(dx+r,dy+r)-r}
  return Math.hypot(dx,dy);
}
function finalize(g,o){
  const cu=g.pads.filter(q=>q.type!=="paste");need(cu.length,"Add at least one pad.");
  const B={l:Infinity,r:-Infinity,t:Infinity,b:-Infinity};const grow=x=>{B.l=Math.min(B.l,x.l);B.r=Math.max(B.r,x.r);B.t=Math.min(B.t,x.t);B.b=Math.max(B.b,x.b)};
  cu.forEach(q=>grow(bb(q)));
  const bw=g.body?.w||0,bh=g.body?.h||0,body=bw>0&&bh>0?{l:-bw/2,r:bw/2,t:-bh/2,b:bh/2}:null;if(body)grow(body);
  const lines=[],polys=[];
  if(body){const c=g.chamfer===false?0:Math.min(1,0.25*Math.min(bw,bh));
    const pts=c>0?[[body.l+c,body.t],[body.r,body.t],[body.r,body.b],[body.l,body.b],[body.l,body.t+c]]:[[body.l,body.t],[body.r,body.t],[body.r,body.b],[body.l,body.b]];
    pts.forEach((pt,i)=>{const n=pts[(i+1)%pts.length];lines.push({layer:"F.Fab",w:0.1,x1:pt[0],y1:pt[1],x2:n[0],y2:n[1]})});
    const off=0.11,s={l:body.l-off,r:body.r+off,t:body.t-off,b:body.b+off},ex=o.silkClr+0.06;
    const rects=cu.map(q=>{const k=bb(q);return{l:k.l-ex,r:k.r+ex,t:k.t-ex,b:k.b+ex}});
    [[s.l,s.t,s.r,s.t],[s.r,s.t,s.r,s.b],[s.l,s.b,s.r,s.b],[s.l,s.t,s.l,s.b]].forEach(([x1,y1,x2,y2])=>clip({x1,y1,x2,y2},rects).forEach(sg=>lines.push({layer:"F.SilkS",w:0.12,...sg})));
  }
  const p1=cu.find(q=>q.num==="1")||cu.find(q=>q.num==="A1");
  if(g.marker==="left"&&p1){const k=bb(p1),tip=k.l-o.silkClr-0.1,s=0.5;polys.push({layer:"F.SilkS",pts:[[tip,p1.y],[tip-s,p1.y-s*0.55],[tip-s,p1.y+s*0.55]]})}
  if(g.marker==="corner"&&body){const L=body.l-0.36,T=body.t-0.36;polys.push({layer:"F.SilkS",pts:[[L,T],[L+0.9,T],[L,T+0.9]]})}
  const m=isFinite(o.court)?o.court:(g.court??{M:0.5,N:0.25,L:0.1}[o.density]);
  let C={l:Math.floor((B.l-m)*100+1e-6)/100,r:Math.ceil((B.r+m)*100-1e-6)/100,t:Math.floor((B.t-m)*100+1e-6)/100,b:Math.ceil((B.b+m)*100-1e-6)/100};
  const fs=Math.max(0.3,Math.min(1,Math.round((body?Math.min(bw,bh):1)*0.25*100)/100));
  let ref={x:0,y:C.t-0.8},val={x:0,y:C.b+0.8},fab={x:0,y:0,s:fs,t:Math.max(0.05,Math.round(fs*0.15*100)/100)};
  let pads=g.pads.map(q=>({...q}));
  if(g.originPin1&&p1){const dx=-p1.x,dy=-p1.y,sh=(x,y)=>[x+dx,y+dy];
    pads.forEach(q=>{q.x+=dx;q.y+=dy});lines.forEach(l=>{l.x1+=dx;l.x2+=dx;l.y1+=dy;l.y2+=dy});polys.forEach(pl=>pl.pts=pl.pts.map(([x,y])=>sh(x,y)));
    C={l:C.l+dx,r:C.r+dx,t:C.t+dy,b:C.b+dy};ref={x:ref.x+dx,y:ref.y+dy};val={x:val.x+dx,y:val.y+dy};fab={...fab,x:dx,y:dy}}
  const warn=[...new Set(g.notes)];let worst=null;const cp=pads.filter(q=>q.type!=="paste");
  if(cp.length<=1600)for(let i=0;i<cp.length;i++)for(let j=i+1;j<cp.length;j++){const a=cp[i],b=cp[j];if(a.num&&a.num===b.num)continue;const gp=padGap(a,b);if(!worst||gp<worst.gap)worst={gap:gp,a:a.num||"hole",b:b.num||"hole"}}
  if(worst&&worst.gap<o.minGap-1e-6)warn.push(worst.gap<=0?`Pads ${worst.a} and ${worst.b} overlap.`:`Pads ${worst.a} and ${worst.b} are ${f2(worst.gap)} mm apart, under your ${f2(o.minGap)} mm minimum gap.`);
  if(body&&!lines.some(l=>l.layer==="F.SilkS"))warn.push("No silkscreen outline fits outside the pads; only the pin 1 mark is on silkscreen.");
  return{...g,pads,lines,polys,crt:C,ref,val,fab,warn,minGap:worst?worst.gap:null};
}

/* ---------- KiCad writer ---------- */
function toKicad(g,meta,o){
  const v8=o.kv!=="7",id=()=>v8?`(uuid "${uid()}")`:`(tstamp ${uid()})`;
  const q=s=>'"'+String(s??"").replace(/\\/g,"\\\\").replace(/"/g,'\\"').replace(/[\r\n]+/g," ")+'"';
  const eff=(s,t)=>`(effects (font (size ${fmt(s)} ${fmt(s)}) (thickness ${fmt(t)})))`;
  const at=(x,y,r)=>v8?`(at ${fmt(x)} ${fmt(y)} ${fmt(r||0)})`:`(at ${fmt(x)} ${fmt(y)}${r?" "+fmt(r):""})`;
  const L=[],name=meta.name;
  L.push(`(footprint ${q(name)}`);
  if(v8)L.push(`\t(version 20240108)`,`\t(generator "footprint_bench")`,`\t(generator_version "1.0")`);else L.push(`\t(version 20221018)`,`\t(generator pcbnew)`);
  L.push(`\t(layer "F.Cu")`);
  if(meta.descr)L.push(`\t(descr ${q(meta.descr)})`);
  if(meta.tags)L.push(`\t(tags ${q(meta.tags)})`);
  if(v8){
    L.push(`\t(property "Reference" "REF**" ${at(g.ref.x,g.ref.y)} (layer "F.SilkS") ${id()} ${eff(1,0.15)})`);
    L.push(`\t(property "Value" ${q(name)} ${at(g.val.x,g.val.y)} (layer "F.Fab") ${id()} ${eff(1,0.15)})`);
    L.push(`\t(property "Footprint" "" ${at(0,0)} (unlocked yes) (layer "F.Fab") (hide yes) ${id()} ${eff(1.27,0.15)})`);
    L.push(`\t(property "Datasheet" ${q(meta.ds)} ${at(0,0)} (unlocked yes) (layer "F.Fab") (hide yes) ${id()} ${eff(1.27,0.15)})`);
    L.push(`\t(property "Description" ${q(meta.descr)} ${at(0,0)} (unlocked yes) (layer "F.Fab") (hide yes) ${id()} ${eff(1.27,0.15)})`);
  }else{
    L.push(`\t(fp_text reference "REF**" ${at(g.ref.x,g.ref.y)} (layer "F.SilkS") ${eff(1,0.15)} ${id()})`);
    L.push(`\t(fp_text value ${q(name)} ${at(g.val.x,g.val.y)} (layer "F.Fab") ${eff(1,0.15)} ${id()})`);
  }
  L.push(`\t(attr ${g.attr})`);
  for(const l of g.lines)L.push(`\t(fp_line (start ${fmt(l.x1)} ${fmt(l.y1)}) (end ${fmt(l.x2)} ${fmt(l.y2)}) (stroke (width ${fmt(l.w)}) (type solid)) (layer "${l.layer}") ${id()})`);
  for(const p of g.polys)L.push(`\t(fp_poly (pts ${p.pts.map(([x,y])=>`(xy ${fmt(x)} ${fmt(y)})`).join(" ")}) (stroke (width 0.12) (type solid)) (fill solid) (layer "${p.layer}") ${id()})`);
  const C=g.crt;L.push(`\t(fp_rect (start ${fmt(C.l)} ${fmt(C.t)}) (end ${fmt(C.r)} ${fmt(C.b)}) (stroke (width 0.05) (type solid)) (fill none) (layer "F.CrtYd") ${id()})`);
  L.push(v8?`\t(fp_text user "${REFV}" ${at(g.fab.x,g.fab.y)} (layer "F.Fab") ${id()} ${eff(g.fab.s,g.fab.t)})`:`\t(fp_text user "${REFV}" ${at(g.fab.x,g.fab.y)} (layer "F.Fab") ${eff(g.fab.s,g.fab.t)} ${id()})`);
  for(const p of g.pads){
    const rr=p.shape==="roundrect"?` (roundrect_rratio ${fmt(Math.min(0.25,0.25/Math.min(p.w,p.h)))})`:"";
    const pa=`(at ${fmt(p.x)} ${fmt(p.y)}${p.rot?" "+fmt(p.rot):""})`,sz=`(size ${fmt(p.w)} ${fmt(p.h)})`;
    if(p.type==="smd")L.push(`\t(pad ${q(p.num)} smd ${p.shape} ${pa} ${sz} (layers ${p.paste?'"F.Cu" "F.Paste" "F.Mask"':'"F.Cu" "F.Mask"'})${rr} ${id()})`);
    else if(p.type==="paste")L.push(`\t(pad "" smd ${p.shape} ${pa} ${sz} (layers "F.Paste")${rr} ${id()})`);
    else if(p.type==="thru_hole")L.push(`\t(pad ${q(p.num)} thru_hole ${p.shape} ${pa} ${sz} (drill ${fmt(p.drill)}) (layers "*.Cu" "*.Mask")${v8?" (remove_unused_layers no)":""}${rr} ${id()})`);
    else L.push(`\t(pad "" np_thru_hole circle ${pa} ${sz} (drill ${fmt(p.drill)}) (layers "*.Cu" "*.Mask") ${id()})`);
  }
  if(meta.model)L.push(`\t(model ${q(meta.model)} (offset (xyz 0 0 0)) (scale (xyz 1 1 1)) (rotate (xyz 0 0 0)))`);
  L.push(")");return L.join("\n")+"\n";
}

