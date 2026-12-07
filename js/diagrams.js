/* Footprint Bench: dimensioned reference drawings for each package type */
"use strict";
/* reference drawings */
const DG=(()=>{
  const L=(x1,y1,x2,y2,c="")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${c?` class="${c}"`:""}/>`;
  const T=(x,y,t,a="middle")=>`<text x="${x}" y="${y}" text-anchor="${a}">${t}</text>`;
  const ah=(x,y,d)=>{const p={l:[[x,y],[x+5,y-2.5],[x+5,y+2.5]],r:[[x,y],[x-5,y-2.5],[x-5,y+2.5]],u:[[x,y],[x-2.5,y+5],[x+2.5,y+5]],d:[[x,y],[x-2.5,y-5],[x+2.5,y-5]]}[d];return`<polygon points="${p.map(a=>a.join(",")).join(" ")}"/>`};
  function dH(x1,x2,y,t,k,e1,e2){let s=`<g class="dim" data-k="${k}">`;const sg=v=>v<y?3:-3;
    if(e1!=null)s+=L(x1,e1,x1,y+sg(e1),"ext");const E2=e2??e1;if(E2!=null)s+=L(x2,E2,x2,y+sg(E2),"ext");
    if(x2-x1<16){s+=L(x1-14,y,x2+14,y)+ah(x1,y,"r")+ah(x2,y,"l")}else s+=L(x1,y,x2,y)+ah(x1,y,"l")+ah(x2,y,"r");
    return s+T((x1+x2)/2,y-5,t)+"</g>"}
  function dV(y1,y2,x,t,k,e1,side="r",e2){let s=`<g class="dim" data-k="${k}">`;const sg=v=>v<x?3:-3;
    if(e1!=null)s+=L(e1,y1,x+sg(e1),y1,"ext");const E2=e2??e1;if(E2!=null)s+=L(E2,y2,x+sg(E2),y2,"ext");
    if(y2-y1<16){s+=L(x,y1-14,x,y2+14)+ah(x,y1,"d")+ah(x,y2,"u")}else s+=L(x,y1,x,y2)+ah(x,y1,"u")+ah(x,y2,"d");
    return s+T(side==="r"?x+6:x-6,(y1+y2)/2+4,t,side==="r"?"start":"end")+"</g>"}
  const R=(x,y,w,h,c="body",rx=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" class="${c}"/>`;
  const cap=(x,y,t)=>`<text x="${x}" y="${y}" class="cap" text-anchor="middle">${t}</text>`;
  const ground=(x1,x2,y)=>L(x1,y,x2,y,"gnd");
  function gullSide(ox,k){ // side view of gull-wing at ox
    return R(ox+20,70,60,26,"body",3)+`<path class="lead-s" d="M${ox+20} 80 H${ox+12} V108 H${ox}"/><path class="lead-s" d="M${ox+80} 80 H${ox+88} V108 H${ox+100}"/>`+ground(ox-10,ox+110,111)
      +dH(ox,ox+12,132,"L",k,111)+dV(70,111,ox+122,"A","H",ox+80)+cap(ox+50,172,"Side view")}
  function gullTop(ys1,ys2,eIdx,bIdx){
    let s=R(110,30,80,120,"body",3)+`<circle cx="122" cy="42" r="3.5" class="dot"/>`;
    ys1.forEach(y=>s+=R(80,y-6,30,12,"lead"));ys2.forEach(y=>s+=R(190,y-6,30,12,"lead"));
    s+=dV(ys1[eIdx[0]],ys1[eIdx[1]],62,"e","e",80,"l");
    s+=dV(ys1[bIdx]-6,ys1[bIdx]+6,62,"b","b",80,"l");
    s+=dH(110,190,14,"E1","E1",30)+dH(80,220,172,"E (HE)","HE",ys1[ys1.length-1]+6)+dV(30,150,242,"D","D",190);
    return s+cap(150,198,"Top view")}
  const D={
   chip:()=>R(60,50,140,60,"body",3)+R(60,50,32,60,"term",2)+R(168,50,32,60,"term",2)
     +dH(60,200,26,"L","L",50)+dV(50,110,222,"W","W",200)+dH(60,92,134,"T","T",110)+cap(130,170,"Top view")
     +R(280,74,100,30,"body",3)+R(280,74,22,30,"term",2)+R(358,74,22,30,"term",2)+ground(268,392,104)+dV(74,104,394,"H","H",380)+cap(330,170,"Side view"),
   dual:()=>gullTop([45,75,105,135],[45,75,105,135],[2,3],0)+`<g class="dim" data-k="epW">${R(130,65,40,50,"ep",2)}${T(150,94,"E2×D2")}</g>`+gullSide(280,"Lf"),
   sot:()=>gullTop([50,90,130],[50,130],[0,1],2)+gullSide(280,"Lf"),
   quad:()=>{let s=R(90,50,100,100,"body",3)+`<circle cx="102" cy="62" r="3.5" class="dot"/>`;
     [70,90,110,130].forEach(v=>{s+=R(70,v-5,20,10,"lead")+R(190,v-5,20,10,"lead")});[110,130,150,170].forEach(v=>{s+=R(v-5,30,10,20,"lead")+R(v-5,150,10,20,"lead")});
     s+=`<g class="dim" data-k="epW">${R(115,75,50,50,"ep",2)}${T(140,104,"D2×E2")}</g>`;
     s+=dH(150,170,16,"e","e",30)+dH(105,115,16,"b","b",30)+dH(90,190,192,"D1","BX",150)+dH(70,210,214,"HD","HX",135)
       +dV(50,150,40,"E1","BY",90,"l")+dV(30,170,232,"HE","HY",175);
     return s+cap(140,236,"Top view")+gullSide(290,"Lf")},
   nolead:()=>{let s=R(90,40,100,100,"body",3)+`<circle cx="100" cy="50" r="3" class="dot"/>`;
     [60,80,100,120].forEach(v=>{s+=R(90,v-4,16,8,"term")+R(174,v-4,16,8,"term")});[110,130,150,170].forEach(v=>{s+=R(v-4,40,8,16,"term")+R(v-4,124,8,16,"term")});
     s+=`<g class="dim" data-k="epW">${R(115,65,50,50,"ep",2)}${T(140,94,"D2×E2")}</g>`;
     s+=dH(150,170,20,"e","e",40)+dH(106,114,20,"b","b",40)+dH(90,190,168,"D","BX",140)+dV(40,140,212,"E","BY",190)+dV(124,140,62,"L","Lt",106,"l");
     s+=cap(140,198,"Top view")+R(290,84,100,20,"body",2)+R(290,98,14,6,"term")+R(376,98,14,6,"term")+ground(278,402,104)+dV(84,104,404,"A","H",390)+cap(340,198,"Side view");return s},
   bga:()=>{let s=R(100,30,100,100,"body",3)+`<polygon points="100,30 116,30 100,46" class="dot"/>`;const cx=[115.5,138.5,161.5,184.5],cy=[45.5,68.5,91.5,114.5];
     cy.forEach((y,r)=>{cx.forEach(x=>s+=`<circle cx="${x}" cy="${y}" r="7" class="ball"/>`);s+=`<text x="92" y="${y+4}" class="cap" text-anchor="end">${"ABCD"[r]}</text>`});
     cx.forEach((x,i)=>s+=`<text x="${x}" y="25" class="cap" text-anchor="middle">${i+1}</text>`);
     s+=dH(161.5,184.5,10,"e","pitch",18)+dH(100,200,158,"D","BX",130)+dV(30,130,222,"E","BY",200)+cap(150,190,"Top view (balls shown through the body)");
     s+=R(290,66,100,20,"body",2);[305,328,351,374].forEach(x=>s+=`<circle cx="${x}" cy="93" r="7" class="ball"/>`);s+=ground(278,402,100)+dH(344,358,126,"b","ball",100)+dV(66,100,404,"A","H",390)+cap(340,190,"Side view");return s},
   tht:()=>{let s=R(110,25,80,120,"body",3)+`<path d="M140 25 a10 10 0 0 0 20 0" class="body"/>`;
     [45,75,105,135].forEach(y=>{s+=`<circle cx="95" cy="${y}" r="7" class="lead"/><circle cx="205" cy="${y}" r="7" class="lead"/><circle cx="95" cy="${y}" r="2.5" class="hole"/><circle cx="205" cy="${y}" r="2.5" class="hole"/>`});
     s+=dV(105,135,62,"e","pitch",88,"l")+dH(95,205,172,"eA (row spacing)","rowSp",142)+dH(110,190,12,"E1","BX",25)+dV(25,145,236,"D","BY",190)+cap(150,198,"Top view");
     s+=R(290,40,90,32,"body",3)+R(302,72,8,50,"lead")+R(360,72,8,50,"lead")+ground(280,392,96)+dH(302,310,146,"b (lead)","lead",122)+cap(335,198,"Side view");return s}
  };
  const VB={chip:"0 0 410 180",dual:"0 0 410 206",sot:"0 0 410 206",quad:"0 0 410 244",nolead:"0 0 420 206",bga:"0 0 420 198",tht:"0 0 410 206"};
  return t=>`<svg viewBox="${VB[t]}" role="img" aria-label="Reference drawing showing which datasheet dimension goes in each field">${D[t]()}</svg>`;
})();
