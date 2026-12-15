{
const ART={ei:'le rattachement à l\u2019EI',sasu:'la SASU',eurl:'l\u2019EURL'};
const D = {sit:'seul',parts:1,bnc:120000,conv:100,autres:0,ca:80000,tvar:20,ch:12000,chr:100,fr:false,fei:800,fsoc:3000,fcre:1500,amo:5,smode:'opt',sal:30000,emode:'opt',rem:20000,dist:100,dopt:'auto',cap:1000,ttns:42};
const PD = [
['pass','PASS (€)',48060],
['b1','IR : fin tranche 0 % (€)',11600],['b2','IR : fin tranche 11 % (€)',29579],['b3','IR : fin tranche 30 % (€)',84577],['b4','IR : fin tranche 41 % (€)',181917],
['qf','Plafond par demi-part (€)',1807],['dcs','Décote seule (€)',897],['dcc','Décote couple (€)',1483],
['abmin','Abattement 10 % : minimum (€)',509],['abmax','Abattement 10 % : maximum (€)',14556],
['isr','IS taux réduit (%)',15],['iss','IS seuil taux réduit (€)',42500],['isn','IS taux normal (%)',25],
['pfu','Flat tax : part impôt (%)',12.8],['ps','Prélèvements sociaux (%)',18.6],['csgd','CSG déductible dividendes (%)',6.8],
['ab26','Abattement assiette TNS (%)',26],['csgt','CSG-CRDS indépendants (%)',9.7],['csgn','CSG-CRDS non déductible (%)',2.9],
['bas1','CARMF base tranche 1 (%)',8.73],['bas2','CARMF base tranche 2 (%)',1.87],['rcv','CARMF complémentaire (%)',11.8],['asvf','ASV forfait (€)',1917],['asvp','ASV proportionnel (%)',1.3333],
['mal','Maladie : taux max progressif (%)',8.5],['maladd','Maladie : supplément non conventionné (%)',3.25],['af','Allocations familiales (%)',3.1],
['emal','SASU maladie employeur (%)',13],['eaf','SASU alloc. familiales (%)',5.25],['eat','SASU AT/MP (%)',0.7],['evp','SASU vieillesse plaf. employeur (%)',8.55],['evd','SASU vieillesse déplaf. employeur (%)',2.11],['eaa1','Agirc-Arrco T1 employeur (%)',4.72],['eaa2','Agirc-Arrco T2 employeur (%)',12.95],['edivers','Autres employeur : FNAL, CSA, formation, apprentissage… (%)',1.646],
['svp','Vieillesse plaf. salariale (%)',6.9],['svd','Vieillesse déplaf. salariale (%)',0.4],['saa1','Agirc-Arrco T1 salarial (%)',3.15],['saa2','Agirc-Arrco T2 salarial (%)',8.64],['scsg','CSG-CRDS salaire (%)',9.7]
];
const $ = id => document.getElementById(id);
const fmt = n => (Math.round(n)||0).toLocaleString('fr-FR')+' €';
const pc = n => (Math.round(n*1000)/10).toLocaleString('fr-FR')+' %';
const clamp = (x,a,b) => Math.min(Math.max(x,a),b);
let S = {...D}, P = Object.fromEntries(PD.map(p=>[p[0],p[2]]));
try{const s=JSON.parse(localStorage.getItem('eisoc-in')||'null'); if(s) S={...D,...s}; const p=JSON.parse(localStorage.getItem('eisoc-p')||'null'); if(p) P={...P,...p};}catch(e){}

$('params').innerHTML = PD.map(p=>`<label>${p[1]}<input id="p_${p[0]}" type="number" step="any"></label>`).join('');
function fill(){
  for(const k in D){const el=$(k); if(el.type==='checkbox') el.checked=!!S[k]; else el.value=S[k];}
  for(const p of PD) $('p_'+p[0]).value=P[p[0]];
}
function read(){
  for(const k in D){const el=$(k); S[k]= el.type==='checkbox'?el.checked : (typeof D[k]==='number'?(parseFloat(el.value)||0):el.value);}
  for(const p of PD){const v=parseFloat($('p_'+p[0]).value); P[p[0]]=isNaN(v)?p[2]:v;}
  try{localStorage.setItem('eisoc-in',JSON.stringify(S));localStorage.setItem('eisoc-p',JSON.stringify(P));}catch(e){}
}

/* ---------- Impôt sur le revenu ---------- */
function irBrut(R,parts){
  const q=Math.max(0,R)/parts, br=[[P.b1,0],[P.b2,.11],[P.b3,.30],[P.b4,.41],[Infinity,.45]];
  let t=0,prev=0; for(const [lim,r] of br){ if(q>prev) t+=(Math.min(q,lim)-prev)*r; prev=lim; }
  return t*parts;
}
function ir(R,H){
  const base=H.couple?2:1; let a=irBrut(R,H.parts);
  if(H.parts>base) a=Math.max(a, irBrut(R,base)-P.qf*(H.parts-base)*2);
  const d=Math.max(0,(H.couple?P.dcc:P.dcs)-0.4525*a); return Math.max(0,a-d);
}
function tmiOf(R,H){const q=R/H.parts; return q>P.b4?.45:q>P.b3?.41:q>P.b2?.30:q>P.b1?.11:0;}
function cehr(rfr,H){const s=H.couple?500000:250000; return .03*clamp(rfr-s,0,s)+.04*Math.max(0,rfr-2*s);}
const abat10 = x => x<=0?0:Math.max(0,x-clamp(x*.1,P.abmin,P.abmax));

/* ---------- Cotisations médecin secteur 1 (EI) ---------- */
function cotMed(Rc,Ro){
  const R=Rc+Ro, PS=P.pass; if(R<=0) return {tot:0,ded:0,A:0,l:[]};
  const A=Math.max(0,R-clamp(R*P.ab26/100,.0176*PS,1.3*PS)), Ac=A*Rc/R, Ao=A-Ac;
  const t = A<.2*PS?0 : A<3*PS? P.mal/100*(A-.2*PS)/(2.8*PS) : .065;
  const mal = (t-Math.max(0,t-.001))*Ac + (t+P.maladd/100)*Ao;
  const taf = A<1.1*PS?0 : A<1.4*PS? P.af/100*(A-1.1*PS)/(.3*PS) : P.af/100;
  const af = taf*Ao + taf*Math.max(0,Ac-2.5*PS)*.25;
  const csg = P.csgt/100*A, curps=Math.min(.005*A,240), ij=.003*clamp(A,.4*PS,3*PS);
  const partB = A<1.4*PS?.0215 : A<2.5*PS?.0151 : .0112;
  const base = Math.max(573, P.bas1/100*Math.min(A,PS)+P.bas2/100*Math.min(A,5*PS)) - partB*Math.min(Ac,5*PS);
  const rcv = P.rcv/100*Math.min(A,3.5*PS), asv = P.asvf+P.asvp/100*Math.min(Ac,5*PS);
  const inv = A<=PS?626 : A<3*PS? 434+.004*A : 1010;
  const l=[['Maladie (après prise en charge CPAM)',mal],['Allocations familiales',af],['CSG-CRDS',csg],['CURPS, indemnités journalières, CFP',curps+ij+.0025*PS],['CARMF base (après participation)',base],['CARMF complémentaire',rcv],['CARMF ASV',asv],['CARMF invalidité-décès',inv]];
  const tot=l.reduce((s,x)=>s+x[1],0);
  return {tot, ded:tot-P.csgn/100*A, A, l};
}

/* ---------- Contexte commun ---------- */
function ctx(){
  const H={couple:S.sit==='couple',parts:Math.max(1,S.parts)};
  const tv=S.tvar/100, fr=S.fr;
  const tvaCol = fr?0:S.ca*tv, tvaDed = fr?0:S.ch*S.chr/100*tv;
  const chCost = fr? S.ch*(1+tv) : S.ch + S.ch*(1-S.chr/100)*tv;
  const Rc=S.bnc*S.conv/100, Rn=S.bnc-Rc;
  const m0=cotMed(Rc,Rn);
  const bnc0=S.bnc-m0.ded, B0=bnc0+S.autres, rfr0=B0;
  return {H,tvaCol,tvaDed,chCost,Rc,Rn,m0,B0,rfr0,ir0:ir(B0,H),ce0:cehr(rfr0,H)};
}
/* mode : null = barème réel ; nombre = TMI forfaitaire */
function taxes(C,addImp,div,mode,opt){
  // addImp : revenu imposable ajouté hors dividendes ; div : dividendes bruts soumis à l'impôt
  const res=[];
  for(const o of (opt==='auto'?['pfu','bar']:[opt])){
    let dIR, rfr;
    if(o==='pfu'){ const B1=C.B0+addImp; rfr=B1+div;
      dIR = mode==null? ir(B1,C.H)-C.ir0 : mode*addImp; dIR+=P.pfu/100*div; }
    else { const add=addImp+div*.6-div*P.csgd/100, B1=C.B0+add; rfr=B1+div*.4;
      dIR = mode==null? ir(B1,C.H)-C.ir0 : mode*add; }
    const dCe = mode==null? cehr(rfr,C.H)-C.ce0 : 0;
    res.push({o,dIR,dCe,rfr,tot:dIR+dCe});
  }
  return res.sort((a,b)=>a.tot-b.tot)[0];
}

function scEI(C,mode){
  const prof = S.ca - C.chCost - S.fei;
  const m1=cotMed(C.Rc,C.Rn+prof);
  const dCot=m1.tot-C.m0.tot, dDed=m1.ded-C.m0.ded;
  const addImp = prof - dDed;
  const t=taxes(C,addImp,0,mode,'pfu');
  const net = prof - dCot - t.tot;
  const l=[['Chiffre d’affaires HT',S.ca],['Charges (dont TVA non récupérable)',-C.chCost],['Surcoût comptable et CFE',-S.fei],['= Bénéfice de la nouvelle activité',prof,1]];
  m1.l.forEach((x,i)=>{const d=x[1]-C.m0.l[i][1]; if(Math.abs(d)>.5) l.push(['Cotisations : '+x[0].toLowerCase(),-d]);});
  l.push(['Impôt sur le revenu supplémentaire',-t.dIR]); if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',net,1]);
  return {k:'ei',name:'Rattachement à l’EI',net,kept:0,frais:C.chCost+S.fei,cot:dCot,is:0,imp:t.tot,l,rfr:t.rfr,
    sub:`Cotisations ${pc(prof>0?dCot/prof:0)} du bénéfice, TMI ${pc(tmiOf(C.B0+addImp,C.H))}`};
}

function sasuSal(s){
  const PS=P.pass, t1=Math.min(s,PS), t2=clamp(s-PS,0,7*PS), cet=s>PS?.0035*(t1+t2):0, ceg1=.0215*t1, ceg2=.027*t2;
  const emp = s*(P.emal+P.eaf+P.eat+P.evd+P.edivers)/100 + t1*(P.evp+P.eaa1)/100 + t2*P.eaa2/100 + ceg1*.6 + ceg2*.6 + cet*.6 + .00036*Math.min(s,4*PS);
  const csg = s*.9825*P.scsg/100;
  const sal = t1*(P.svp+P.saa1)/100 + s*P.svd/100 + t2*P.saa2/100 + ceg1*.4 + ceg2*.4 + cet*.4 + .00024*Math.min(s,4*PS) + csg;
  const net = s-sal, imp = net + s*.9825*P.csgn/100;
  return {emp,sal,net,imp,cost:s+emp};
}
function scSASU(C,mode,s,dist){
  const fs=S.fsoc+S.fcre/Math.max(1,S.amo);
  const w=sasuSal(s);
  const res = S.ca - C.chCost - fs - w.cost;
  const is = res>0? P.isr/100*Math.min(res,P.iss)+P.isn/100*Math.max(0,res-P.iss) : 0;
  const ben=res-is, div=Math.max(0,ben)*dist, kept=ben-div;
  const t=taxes(C,abat10(w.imp),div,mode,S.dopt);
  const ps=P.ps/100*div;
  const net = w.net + div - ps - t.tot;
  const l=[['Chiffre d’affaires HT',S.ca],['Charges (dont TVA non récupérable)',-C.chCost],['Frais de société (dont création amortie)',-fs],['Salaire brut de la présidente',-s],['Charges patronales',-w.emp],['= Résultat imposable',res,1],['Impôt sur les sociétés',-is],['= Bénéfice net',ben,1],['Dividendes versés',div],['Salaire net (après cotisations salariales et CSG)',w.net],['Prélèvements sociaux sur dividendes',-ps],[t.o==='pfu'?'Impôt sur le revenu (dont flat tax 12,8 %)':'Impôt sur le revenu (option barème)',-t.dIR]];
  if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',net,1]); if(Math.abs(kept)>.5) l.push(['Bénéfice laissé dans la société',kept]);
  return {k:'sasu',name:'SASU à l’IS',net,kept:Math.max(0,kept),frais:C.chCost+fs,cot:w.emp+w.sal,is,imp:t.tot+ps,l,s,w,div,o:t.o,rfr:t.rfr,
    sub:`Salaire brut ${fmt(s)}, dividendes ${fmt(div)} ${t.o==='pfu'?'à la flat tax':'au barème'}`};
}
function scEURL(C,mode,r,dist){
  const fs=S.fsoc+S.fcre/Math.max(1,S.amo), tx=S.ttns/100;
  const cotR=r*tx, res=S.ca-C.chCost-fs-r-cotR;
  const is = res>0? P.isr/100*Math.min(res,P.iss)+P.isn/100*Math.max(0,res-P.iss) : 0;
  const ben=res-is, div=Math.max(0,ben)*dist, kept=ben-div;
  const seuil=.1*S.cap, dPS=Math.min(div,seuil), dTNS=div-dPS;
  const cotD=dTNS*tx/(1+tx), ps=P.ps/100*dPS;
  const imp = abat10(r + .74*(r+cotR)*P.csgn/100);
  const t=taxes(C,imp,div,mode,S.dopt);
  const net = r + div - cotD - ps - t.tot;
  const l=[['Chiffre d’affaires HT',S.ca],['Charges (dont TVA non récupérable)',-C.chCost],['Frais de société (dont création amortie)',-fs],['Rémunération nette de la gérante',-r],['Cotisations TNS sur rémunération',-cotR],['= Résultat imposable',res,1],['Impôt sur les sociétés',-is],['= Bénéfice net',ben,1],['Dividendes versés',div],['Rémunération nette',r],['Cotisations TNS sur dividendes > 10 % du capital',-cotD],['Prélèvements sociaux sur dividendes',-ps],[t.o==='pfu'?'Impôt sur le revenu (dont flat tax 12,8 %)':'Impôt sur le revenu (option barème)',-t.dIR]];
  if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',net,1]); if(Math.abs(kept)>.5) l.push(['Bénéfice laissé dans la société',kept]);
  return {k:'eurl',name:'EURL à l’IS',net,kept:Math.max(0,kept),frais:C.chCost+fs,cot:cotR+cotD,is,imp:t.tot+ps,l,r,cost:r+cotR,o:t.o,rfr:t.rfr,
    sub:`Rémunération ${fmt(r)}, dividendes ${fmt(div)}`};
}
function curve(C,mode,f,maxCost){ // renvoie points {cost,net,x}
  const pts=[], n=60;
  for(let i=0;i<=n;i++){ pts.push(f(C,mode,maxCost*i/n)); }
  return pts;
}
function bestSASU(C,mode){
  const avail=Math.max(0,S.ca-C.chCost-S.fsoc-S.fcre/Math.max(1,S.amo));
  let b=null; const step=Math.max(250,avail/400);
  for(let s=0;s<=avail/1.3;s+=step){const r=scSASU(C,mode,s,1); if(!b||r.net>b.net+.01) b=r;}
  const z=scSASU(C,mode,0,1); return (!b||b.net-z.net<100)?z:b;
}
function bestEURL(C,mode){
  const avail=Math.max(0,S.ca-C.chCost-S.fsoc-S.fcre/Math.max(1,S.amo));
  let b=null; const step=Math.max(250,avail/400);
  for(let r=0;r<=avail/(1+S.ttns/100);r+=step){const x=scEURL(C,mode,r,1); if(!b||x.net>b.net+.01) b=x;}
  const z=scEURL(C,mode,0,1); return (!b||b.net-z.net<100)?z:b;
}
function all(C,mode){
  const d=S.dist/100;
  const sa = S.smode==='opt'? scSASU(C,mode,bestSASU(C,mode).s,d) : scSASU(C,mode,S.sal,d);
  const eu = S.emode==='opt'? scEURL(C,mode,bestEURL(C,mode).r,d) : scEURL(C,mode,S.rem,d);
  return [scEI(C,mode),sa,eu];
}

/* ---------- Rendu ---------- */
function render(){
  read();
  const C=ctx(), R=all(C,null);
  const best=R.reduce((a,b)=>b.net>a.net?b:a), ei=R[0];
  const others=best===ei?R.filter(r=>r!==best).sort((a,b)=>b.net-a.net):[ei];
  $('verdict').textContent = best.net>0
    ? `${best.name} : ${fmt(best.net)} nets par an, ${fmt(best.net-others[0].net)} de plus qu’avec ${ART[others[0].k]}`
    : 'Avec ces hypothèses, la nouvelle activité ne dégage pas de revenu net';
  $('cards').innerHTML = R.map(r=>`<div class="sc ${r===best?'best':''}"><div class="t">${r.name}${r===best?'<span class="tag">meilleur</span>':''}</div><div class="n">${fmt(r.net)}</div><small>net en poche par an, soit ${pc(S.ca?r.net/S.ca:0)} du CA HT</small><small>${r.sub}</small>${r.kept>0.5?`<small>+ ${fmt(r.kept)} laissés dans la société</small>`:''}</div>`).join('');
  const tot=Math.max(1,S.ca);
  $('bars').innerHTML = R.map(r=>{const parts=[['c1',r.frais],['c2',r.cot],['c3',r.is],['c4',r.imp],['c5',Math.max(0,r.net)],['c6',r.kept]];
    return `<div class="bar"><span>${r.name}</span><div class="stk" title="${r.name}">${parts.map(p=>p[1]>0?`<span class="${p[0]}" style="width:${p[1]/tot*100}%" title="${fmt(p[1])}"></span>`:'').join('')}</div></div>`;}).join('');
  const w=[];
  const rmax=Math.max(...R.map(r=>r.rfr||0));
  if(rmax>(C.H.couple?500000:250000)) w.push('Revenu fiscal de référence au-delà du seuil de la contribution différentielle sur les hauts revenus (taux minimum de 20 %) : un complément d’impôt peut être dû, non calculé ici.');
  if(!S.fr && S.ca<37500) w.push('Chiffre d’affaires sous le seuil usuel de la franchise en base de TVA pour les prestations de services (37 500 €) : dans une société, la franchise peut s’appliquer si elle n’y renonce pas. Dans l’EI, la franchise s’apprécie sur l’ensemble des recettes taxables.');
  if(S.dist<100) w.push('Une partie du bénéfice reste dans la société : elle sera imposée à la sortie (dividendes ou boni de liquidation).');
  $('warns').innerHTML = w.map(x=>`<div class="warn">${x}</div>`).join('');
  const tvaDue=C.tvaCol-C.tvaDed;
  $('tva').innerHTML = [[fmt(S.ca+C.tvaCol),'Facturé TTC aux clients'],[fmt(C.tvaCol),'TVA collectée'],[fmt(C.tvaDed),'TVA déductible sur les achats'],[fmt(tvaDue),'TVA à reverser au Trésor'],[fmt(Math.max(0,tvaDue)/12),'Soit par mois, à provisionner']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
  $('det').innerHTML = R.map(r=>`<details ${r===best?'open':''}><summary>${r.name} : ${fmt(r.net)}</summary><div class="scroll"><table class="det"><tbody>${r.l.map(x=>`<tr class="${x[2]?'tot':''}"><td>${x[0]}</td><td>${fmt(x[1])}</td></tr>`).join('')}</tbody></table></div></details>`).join('');
  const T=[0,.11,.30,.41,.45];
  const cols=['Rattachement à l’EI','SASU dividendes seuls, flat tax','SASU optimisée','EURL optimisée'];
  const keep=S.dopt;
  const rows=T.map(t=>{
    const e=scEI(C,t).net; S.dopt='pfu'; const s0=scSASU(C,t,0,1).net; S.dopt='auto'; const so=bestSASU(C,t).net, eo=bestEURL(C,t).net; S.dopt=keep;
    const v=[e,s0,so,eo], m=Math.max(...v);
    return `<tr><td>TMI ${Math.round(t*100)} %</td>${v.map(x=>`<td class="${x===m?'win':''}">${fmt(x)}</td>`).join('')}</tr>`;});
  $('tmi').innerHTML = `<thead><tr><th>Taux marginal</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
  draw(C,R);
}
let last=null;
function draw(C,R){
  if(C) last={C,R}; if(!last) return; ({C,R}=last);
  const svg=$('chart'), W=svg.clientWidth||600, Hh=320, m={l:64,r:16,t:16,b:40};
  const avail=Math.max(1000,S.ca-C.chCost-S.fsoc-S.fcre/Math.max(1,S.amo));
  const n=60, sa=[], eu=[];
  for(let i=0;i<=n;i++){ const c=avail*i/n;
    // SASU : salaire brut tel que coût ≈ c
    let s=c/1.45; for(let k=0;k<4;k++){const w=sasuSal(s); s=s*c/Math.max(1,w.cost);}
    const x=scSASU(C,null,c?s:0,1); sa.push([x.w.cost,x.net]);
    const r=c/(1+S.ttns/100), y=scEURL(C,null,r,1); eu.push([y.cost,y.net]); }
  const ys=[...sa,...eu].map(p=>p[1]).concat([R[0].net]);
  let y0=Math.min(...ys), y1=Math.max(...ys); if(y1-y0<1) y1=y0+1; const pad=(y1-y0)*.08; y0-=pad; y1+=pad;
  const X=v=>m.l+(W-m.l-m.r)*v/avail, Y=v=>m.t+(Hh-m.t-m.b)*(1-(v-y0)/(y1-y0));
  const path=pts=>pts.map((p,i)=>(i?'L':'M')+X(p[0]).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  const ticks=5, g=[];
  for(let i=0;i<=ticks;i++){const v=y0+(y1-y0)*i/ticks; g.push(`<line x1="${m.l}" x2="${W-m.r}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${m.l-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="var(--mut)">${Math.round(v/1000)} k€</text>`);}
  for(let i=0;i<=4;i++){const v=avail*i/4; g.push(`<text x="${X(v)}" y="${Hh-14}" text-anchor="${i==0?'start':i==4?'end':'middle'}" font-size="12" fill="var(--mut)">${Math.round(v/1000)} k€</text>`);}
  const bs=R[1], be=R[2];
  svg.setAttribute('viewBox',`0 0 ${W} ${Hh}`);
  svg.innerHTML = g.join('')+
   `<line x1="${m.l}" x2="${W-m.r}" y1="${Y(R[0].net)}" y2="${Y(R[0].net)}" stroke="var(--a3)" stroke-width="2.5" stroke-dasharray="6 5"/>`+
   `<path d="${path(eu)}" fill="none" stroke="var(--a2)" stroke-width="3"/>`+
   `<path d="${path(sa)}" fill="none" stroke="var(--acc)" stroke-width="3"/>`+
   `<circle cx="${X(Math.min(avail,bs.w.cost))}" cy="${Y(bs.net)}" r="6" fill="var(--acc)"/>`+
   `<circle cx="${X(Math.min(avail,be.cost))}" cy="${Y(be.net)}" r="6" fill="var(--a2)"/>`+
   `<text x="${W-m.r}" y="${Hh-28}" text-anchor="end" font-size="12" fill="var(--mut)">coût annuel de la rémunération pour la société</text>`;
}
const ro=new ResizeObserver(()=>draw()); ro.observe($('chart'));
$('f').addEventListener('input',render);
$('params').addEventListener('input',render);
$('f').addEventListener('submit',e=>e.preventDefault());
$('reset').addEventListener('click',()=>{S={...D};fill();render();});
$('preset').addEventListener('click',()=>{P=Object.fromEntries(PD.map(p=>[p[0],p[2]]));fill();render();});
fill(); render();
}
