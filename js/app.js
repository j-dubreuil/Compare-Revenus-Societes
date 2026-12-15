{
const ART={ei:'le rattachement à l\u2019EI',eir:'l\u2019EI au réel',sasu:'la SASU',eurl:'l\u2019EURL',port:'le portage salarial',micro:'la micro-entreprise'};
const MOIS=['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const D = {camode:'ht',cattc:4000,prof:'medecin',pmode:'pct',ppct:8,pfix:150,pfr:0,ptp:45,pts:23,mtype:'bnc',mvl:false,mfr:300,mprix:'ht',mstart:'1',myear:2027,mgrow:15,sit:'seul',parts:1,bnc:120000,conv:100,autres:0,ca:80000,tvar:20,ch:12000,chr:100,fr:false,fei:800,fsoc:3000,fcre:1500,amo:5,smode:'opt',sal:30000,emode:'opt',rem:20000,dist:100,dopt:'auto',cap:1000,ttns:42};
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
['fb','Franchise TVA services : seuil de base (€)',37500],['fm','Franchise TVA services : seuil majoré (€)',41250],['mpl','Plafond micro, prestations de services (€)',83600],['mtB','Micro BNC Urssaf (%)',25.6],['mtS','Micro BIC prestations (%)',21.2],['mtC','Micro Cipav (%)',23.2],['vlB','Versement libératoire BNC (%)',2.2],['vlS','Versement libératoire BIC (%)',1.7],['vlr','Versement libératoire : revenu fiscal max par part (€)',29315],['abB','Abattement micro BNC (%)',34],['abS','Abattement micro BIC prestations (%)',50],
['svp','Vieillesse plaf. salariale (%)',6.9],['svd','Vieillesse déplaf. salariale (%)',0.4],['saa1','Agirc-Arrco T1 salarial (%)',3.15],['saa2','Agirc-Arrco T2 salarial (%)',8.64],['scsg','CSG-CRDS salaire (%)',9.7]
];
const $ = id => document.getElementById(id);
const fmt = n => (Math.round(n)||0).toLocaleString('fr-FR')+' €';
const pc = n => (Math.round(n*1000)/10).toLocaleString('fr-FR')+' %';
const clamp = (x,a,b) => Math.min(Math.max(x,a),b);
let S = {...D}, P = Object.fromEntries(PD.map(p=>[p[0],p[2]]));
let AT={};
try{AT=JSON.parse(localStorage.getItem('eisoc-at')||'{}')||{};}catch(e){}
const G=k=>k==='eir'?'ei':k, after=r=>AT[G(r.k)]!==false, shown=r=>after(r)?r.net:r.net+r.irt;
const atBox=r=>`<label class="chk at"><input type="checkbox" data-at="${G(r.k)}" ${after(r)?'checked':''}> Après impôt sur le revenu</label>`;
try{const s=JSON.parse(localStorage.getItem('eisoc-in')||'null'); if(s) S={...D,...s}; if(S.prof!=='presta') S.prof='medecin'; const p=JSON.parse(localStorage.getItem('eisoc-p')||'null'); if(p) P={...P,...p};}catch(e){}

$('params').innerHTML = PD.map(p=>`<label>${p[1]}<input id="p_${p[0]}" type="number" step="any"></label>`).join('');
function fill(){
  for(const k in D){const el=$(k); if(el.type==='checkbox') el.checked=!!S[k]; else el.value=S[k];}
  for(const p of PD) $('p_'+p[0]).value=P[p[0]];
}
function read(){
  for(const k in D){const el=$(k); S[k]= el.type==='checkbox'?el.checked : (typeof D[k]==='number'?(parseFloat(el.value)||0):el.value);}
  for(const p of PD){const v=parseFloat($('p_'+p[0]).value); P[p[0]]=isNaN(v)?p[2]:v;}
  if(S.camode==='ttc'){ S.ca=Math.round(S.cattc*12/(1+S.tvar/100)); $('ca').value=S.ca; }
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
  const med=S.prof==='medecin';
  const Rc=med?S.bnc*S.conv/100:0, Rn=med?S.bnc-Rc:0;
  const m0=cotMed(Rc,Rn);
  const bnc0=med?S.bnc-m0.ded:0, B0=bnc0+S.autres, rfr0=B0;
  return {med,H,tvaCol,tvaDed,chCost,Rc,Rn,m0,B0,rfr0,ir0:ir(B0,H),ce0:cehr(rfr0,H)};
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
  if(!C.med) return scEIR(C,mode);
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
  return {k:'ei',name:'Rattachement à l’EI',net,kept:0,frais:C.chCost+S.fei,cot:dCot,is:0,imp:t.tot,irt:t.tot,l,rfr:t.rfr,
    sub:`Cotisations ${pc(prof>0?dCot/prof:0)} du bénéfice, TMI ${pc(tmiOf(C.B0+addImp,C.H))}`};
}

function scEIR(C,mode){
  const prof=S.ca-C.chCost-S.fei, tx=S.ttns/100, cot=Math.max(0,prof)*tx/(1+tx);
  const imp=prof-cot+.74*Math.max(0,prof)*P.csgn/100;
  const t=taxes(C,imp,0,mode,'pfu'), net=prof-cot-t.tot;
  const l=[['Chiffre d\u2019affaires HT',S.ca],['Charges (dont TVA non récupérable)',-C.chCost],['Comptabilité et CFE',-S.fei],['= Bénéfice',prof,1],['Cotisations sociales TNS',-cot],['Impôt sur le revenu',-t.dIR]];
  if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',net,1]);
  return {k:'eir',name:'EI au réel',net,kept:0,frais:C.chCost+S.fei,cot,is:0,imp:t.tot,irt:t.tot,l,rfr:t.rfr,sub:`Cotisations ${pc(prof>0?cot/prof:0)} du bénéfice, TMI ${pc(tmiOf(C.B0+imp,C.H))}`};
}
function scPort(C,mode){
  const gest = S.pmode==='pct'? S.ca*S.ppct/100 : S.pfix*12;
  const budget = S.ca-gest-C.chCost-S.pfr;
  const brut = Math.max(0,budget)/(1+S.ptp/100), emp=brut*S.ptp/100, sal=brut*S.pts/100, net=brut-sal;
  const imp=abat10(net+brut*.9825*P.csgn/100);
  const t=taxes(C,imp,0,mode,'pfu'), np=net-t.tot;
  const l=[['Chiffre d\u2019affaires HT facturé par la société de portage',S.ca],['Frais de gestion',-gest],['Charges de l\u2019activité remboursées',-C.chCost],['Autres frais professionnels remboursés',-S.pfr],['Charges patronales',-emp],['= Salaire brut',brut,1],['Charges salariales et CSG',-sal],['= Salaire net',net,1],['Impôt sur le revenu',-t.dIR]];
  if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',np,1]);
  return {k:'port',name:'Portage salarial',net:np,kept:0,frais:C.chCost+S.pfr+gest,cot:emp+sal,is:0,imp:t.tot,irt:t.tot,l,rfr:t.rfr,brut,
    sub:`Frais de gestion ${fmt(gest)}, brut ${fmt(brut)}, net avant impôt ${fmt(net)}`};
}
function microRates(){
  const m=S.mtype;
  return {cot:(m==='bic'?P.mtS:m==='cipav'?P.mtC:P.mtB)/100, cfp:(m==='bic'?.3:.2)/100, vl:(m==='bic'?P.vlS:P.vlB)/100, ab:(m==='bic'?P.abS:P.abB)/100};
}
function scMicro(C,mode){
  const r=microRates(), tv=S.tvar/100, ttc=S.camode==='ttc', A=S.cattc*12, fr=ttc? A<=P.fb : S.ca<=P.fb, ca=ttc?(fr?A:A/(1+tv)):S.ca;
  const ch = fr? S.ch*(1+tv) : C.chCost;
  const cot=ca*(r.cot+r.cfp);
  const vlOk = C.rfr0/C.H.parts<=P.vlr;
  let t, vlAmt=0;
  if(S.mvl){ vlAmt=ca*r.vl; t={dIR:vlAmt,dCe:0,tot:vlAmt,rfr:C.rfr0+ca*(1-r.ab)}; }
  else t=taxes(C,Math.max(0,ca-Math.max(305,ca*r.ab)),0,mode,'pfu');
  const net=ca-ch-S.mfr-cot-t.tot;
  const l=[['Chiffre d\u2019affaires encaissé',ca],[fr?'Charges TTC (franchise : TVA non récupérable)':'Charges (dont TVA non récupérable)',-ch],['Frais : banque, CFE, assurance',-S.mfr],['Cotisations sociales et formation',-cot],[S.mvl?'Versement libératoire de l\u2019impôt':'Impôt sur le revenu (après abattement forfaitaire)',-t.dIR]];
  if(t.dCe) l.push(['Contribution hauts revenus',-t.dCe]);
  l.push(['= Net en poche',net,1]);
  const off=false, over=ca>P.mpl;
  return {ca,k:'micro',name:'Micro-entreprise',net,kept:0,frais:ch+S.mfr,cot,is:0,imp:t.tot,irt:t.tot,l,rfr:t.rfr,off,over,vlOk,fr,
    sub:`${fr?'En franchise de TVA':'TVA facturée toute l\u2019année'}, cotisations ${pc(r.cot+r.cfp)} du CA${over?', CA au-dessus du plafond micro':''}`};
}
function microCal(){
  const r=microRates(), tv=S.tvar/100, g=S.mgrow/100, m0=(parseInt(S.mstart)||1)-1, y0=Math.round(S.myear)||2027;
  const out=[]; let tva=false, prevAnn=0, overPrev=false;
  for(let k=0;k<3;k++){
    const y=y0+k, monthly=(S.camode==='ttc'?S.cattc*12:S.ca)/12*(1+g)**k, act=k?12:12-m0;
    if(k>0){ tva = prevAnn>P.fb; }
    const startStatus=tva; let cum=0, from=null, months=[], caHT=0, tvaF=0, tvaD=0;
    const seuilM = P.fm*act/12;
    for(let m=0;m<12;m++){
      if(k===0 && m<m0){ months.push(0); continue; }
      cum+=monthly;
      if(!tva && cum>seuilM){ tva=true; from=m; }
      if(tva){ const ht = (S.camode==='ttc'||S.mprix==='ttc')? monthly/(1+tv) : monthly; caHT+=ht; tvaF+=ht*tv; tvaD+=S.ch/12*S.chr/100*tv; months.push(2); }
      else { caHT+=monthly; months.push(1); }
    }
    const ann = cum*12/act;
    const over = ann>P.mpl;
    let st;
    if(startStatus) st='TVA facturée toute l\u2019année (seuil de base dépassé l\u2019année précédente)';
    else if(from!==null) st=`Franchise jusqu\u2019au dépassement du seuil majoré en ${MOIS[from]} : TVA dès ce jour-là`;
    else if(ann>P.fb) st='Franchise toute l\u2019année ; seuil de base dépassé : TVA au 1er janvier suivant';
    else st='Franchise toute l\u2019année';
    const cot=caHT*(r.cot+r.cfp);
    out.push({y,months,ca:cum,caHT,tvaF,tvaD,cot,st,over:over&&overPrev,overNow:over});
    prevAnn=ann; overPrev=over;
  }
  return out;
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
  return {k:'sasu',name:'SASU à l’IS',net,kept:Math.max(0,kept),frais:C.chCost+fs,cot:w.emp+w.sal,is,imp:t.tot+ps,irt:t.tot,l,s,w,div,o:t.o,rfr:t.rfr,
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
  return {k:'eurl',name:'EURL à l’IS',net,kept:Math.max(0,kept),frais:C.chCost+fs,cot:cotR+cotD,is,imp:t.tot+ps,irt:t.tot,l,r,cost:r+cotR,o:t.o,rfr:t.rfr,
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
  if(!C.med) return [scPort(C,mode),scMicro(C,mode)];
  const d=S.dist/100;
  const sa = S.smode==='opt'? scSASU(C,mode,bestSASU(C,mode).s,d) : scSASU(C,mode,S.sal,d);
  const eu = S.emode==='opt'? scEURL(C,mode,bestEURL(C,mode).r,d) : scEURL(C,mode,S.rem,d);
  return [scEI(C,mode),sa,eu];
}

/* ---------- Rendu ---------- */
function render(){
  read();
  const C=ctx(), R=all(C,null);
  const on=R.filter(r=>!r.off);
  document.querySelectorAll('.med').forEach(e=>e.hidden=!C.med);
  document.querySelectorAll('.presta').forEach(e=>e.hidden=C.med);
  document.querySelectorAll('.pan').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pan===S.prof)));
  document.querySelectorAll('#tabs a[data-pan]').forEach(a=>a.hidden=a.dataset.pan!==S.prof);
  $('actL').textContent = C.med?'Nouvelle activité':'Votre activité';
  const ttc=S.camode==='ttc';
  $('cattcL').hidden=!ttc; $('cattcL').classList.toggle('hl',ttc); $('caL').classList.toggle('hl',!ttc);
  $('ca').readOnly=ttc; $('caL').firstChild.textContent = ttc?'Chiffre d\u2019affaires HT annuel correspondant (calculé)':'Chiffre d\u2019affaires HT (€/an)';
  $('mprix').disabled=ttc;
  $('feiL').textContent = C.med?'EI : surcoût comptable et CFE (€/an)':'EI au réel : comptable et CFE (€/an)';
  $('sub').textContent = C.med
    ? 'Médecin secteur 1 déjà en EI qui crée une activité complémentaire soumise à TVA : rattachement à l\u2019EI, SASU ou EURL. Barèmes 2026, année pleine.'
    : 'Prestataire de services : revenu net en portage salarial ou en micro-entreprise, avec le calendrier de passage à la TVA. Barèmes 2026, année pleine.';
  const best=on.reduce((a,b)=>b.net>a.net?b:a), ei=R[0];
  const others=best===ei?on.filter(r=>r!==best).sort((a,b)=>b.net-a.net):[ei];
  $('verdict').textContent = best.net>0
    ? `${best.name} : ${fmt(best.net)} nets par an, ${fmt(best.net-others[0].net)} de plus qu’avec ${ART[others[0].k]}`
    : 'Avec ces hypothèses, la nouvelle activité ne dégage pas de revenu net';
  const TAB={ei:'ei',eir:'ei',sasu:'societes',eurl:'societes',port:'portage',micro:'micro'};
  $('cards').innerHTML = R.map(r=>`<div class="sc ${r===best?'best':''} ${r.off?'off':''}"><div class="t">${r.name}${r===best?'<span class="tag">meilleur</span>':''}${r.off?'<span class="tag grey">non cumulable avec l\u2019EI</span>':''}</div><div class="n">${fmt(shown(r))}</div><small>net par an ${after(r)?'après':'avant'} impôt sur le revenu, soit ${pc(S.ca?shown(r)/S.ca:0)} du CA HT</small>${r.k==='port'||r.k==='micro'?`<small class="mo">soit <b>${fmt(shown(r)/12)}</b> par mois</small>`:''}<small>${r.sub}</small>${r.kept>0.5?`<small>+ ${fmt(r.kept)} laissés dans la société</small>`:''}${atBox(r)}<a class="go" href="#${TAB[r.k]}">Voir le détail →</a></div>`).join('');
  const tot=Math.max(1,S.ca);
  $('bars').innerHTML = R.map(r=>{const parts=[['c1',r.frais],['c2',r.cot],['c3',r.is],['c4',r.imp],['c5',Math.max(0,r.net)],['c6',r.kept]];
    return `<div class="bar"><span>${r.name}</span><div class="stk" title="${r.name}">${parts.map(p=>p[1]>0?`<span class="${p[0]}" style="width:${p[1]/tot*100}%" title="${fmt(p[1])}"></span>`:'').join('')}</div></div>`;}).join('');
  const w=[];
  const rmax=Math.max(...R.map(r=>r.rfr||0));
  if(rmax>(C.H.couple?500000:250000)) w.push('Revenu fiscal de référence au-delà du seuil de la contribution différentielle sur les hauts revenus (taux minimum de 20 %) : un complément d’impôt peut être dû, non calculé ici.');
  if(!S.fr && S.ca<37500) w.push('Chiffre d’affaires sous le seuil usuel de la franchise en base de TVA pour les prestations de services (37 500 €) : dans une société, la franchise peut s’appliquer si elle n’y renonce pas. Dans l’EI, la franchise s’apprécie sur l’ensemble des recettes taxables.');
  const po=C.med?scPort(C,null):R[0], mi=C.med?scMicro(C,null):R[1];
  $('mbox').innerHTML = `<div><b>${fmt(shown(po)/12)}</b>net par mois en portage salarial, ${after(po)?'après':'avant'} impôt (${fmt(po.brut/12)} brut)</div><div><b>${fmt(shown(mi)/12)}</b>net par mois en micro-entreprise, ${after(mi)?'après':'avant'} impôt${mi.off?' (non cumulable avec l\u2019EI)':''} · ${mi.fr?'franchise de TVA : '+fmt(mi.ca)+' HT par an':'TVA facturée : '+fmt(mi.ca)+' HT par an'}</div>`;
  const wp=[], wm=[];
  if(po.brut<.75*P.pass*1.05) wp.push(`Portage salarial : le salaire brut (${fmt(po.brut)}) est sous le minimum conventionnel pour un temps plein, environ ${fmt(.75*P.pass*1.05)} par an (75 % du plafond de la Sécurité sociale plus 5 % d\u2019apport d\u2019affaires).`);
  if(!mi.off && mi.over) wm.push(`Micro-entreprise : le chiffre d\u2019affaires dépasse le plafond du régime (${fmt(P.mpl)}). Après deux années de dépassement, l\u2019entreprise passe au régime réel.`);
  if(!mi.off && S.mvl && !mi.vlOk) wm.push('Micro-entreprise : le revenu fiscal de référence par part semble dépasser la limite du versement libératoire, qui ne serait alors pas accessible.');
  if(S.dist<100) w.push('Une partie du bénéfice reste dans la société : elle sera imposée à la sortie (dividendes ou boni de liquidation).');
  const wh=a=>a.map(x=>`<div class="warn">${x}</div>`).join('');
  const wOff=[]; if(mi.off) wOff.push('Profil médecin déjà en EI : une seule entreprise individuelle est possible par personne, la micro-entreprise n\u2019est donc pas accessible. Les chiffres sont donnés à titre de comparaison.');
  $('warns').innerHTML = C.med? wh(w) : wh(w.filter(x=>x.includes('contribution différentielle')).concat(wp,wm)); $('warnPort').innerHTML=wh(wp); $('warnMicro').innerHTML=wh(wOff.concat(wm));
  $('eiNote').textContent = C.med ? 'La nouvelle activité s\u2019ajoute à l\u2019EI médicale : cotisations URSSAF et CARMF recalculées sur le revenu total, sans prise en charge de l\u2019Assurance maladie sur ce revenu non conventionné.' : 'EI au réel : cotisations estimées avec le taux TNS saisi dans l\u2019onglet SASU et EURL.';
  const tvaDue=C.tvaCol-C.tvaDed;
  $('tva').innerHTML = [[fmt(S.ca+C.tvaCol),'Facturé TTC aux clients'],[fmt(C.tvaCol),'TVA collectée'],[fmt(C.tvaDed),'TVA déductible sur les achats'],[fmt(tvaDue),'TVA à reverser au Trésor'],[fmt(Math.max(0,tvaDue)/12),'Soit par mois, à provisionner']].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('');
  const DID={ei:'det-ei',eir:'det-ei',sasu:'det-sasu',eurl:'det-eurl',port:'det-port',micro:'det-micro'};
  for(const r of R){
    const rows=r.l.map(x=>x[0]==='= Net en poche'?['= Net après impôt sur le revenu',x[1],1]:x), i=rows.findIndex(x=>/^(Impôt sur le revenu|Versement libératoire)/.test(x[0]));
    if(i>=0) rows.splice(i,0,['= Net avant impôt sur le revenu',r.net+r.irt,1]);
    const mo=r.k==='port'||r.k==='micro';
    $(DID[r.k]).innerHTML = `<div class="dt"><h3><span>${r.name}</span><span>${fmt(shown(r))} nets par an ${after(r)?'après':'avant'} impôt</span></h3>${mo?`<div class="mbig"><b>${fmt(shown(r)/12)}</b> nets par mois ${after(r)?'après':'avant'} impôt sur le revenu</div>`:''}<p class="note" style="margin:0 0 8px">${r.sub}</p>${atBox(r)}<div class="scroll"><table class="det">${mo?'<thead><tr><th></th><th>Par an</th><th>Par mois</th></tr></thead>':''}<tbody>${rows.map(x=>`<tr class="${x[2]?'tot':''}"><td>${x[0]}</td><td>${fmt(x[1])}</td>${mo?`<td>${fmt(x[1]/12)}</td>`:''}</tr>`).join('')}</tbody></table></div></div>`;
  }
  const T=[0,.11,.30,.41,.45];
  const cols=C.med?['Rattachement à l’EI','SASU dividendes seuls, flat tax','SASU optimisée','EURL optimisée']:['Portage salarial','Micro-entreprise'];
  const keep=S.dopt;
  const rows=T.map(t=>{
    let v;
    if(C.med){ const e=scEI(C,t).net; S.dopt='pfu'; const s0=scSASU(C,t,0,1).net; S.dopt='auto'; const so=bestSASU(C,t).net, eo=bestEURL(C,t).net; S.dopt=keep; v=[e,s0,so,eo]; }
    else v=[scPort(C,t).net, scMicro(C,t).net];
    const m=Math.max(...v);
    return `<tr><td>TMI ${Math.round(t*100)} %</td>${v.map(x=>`<td class="${x===m?'win':''}">${fmt(x)}</td>`).join('')}</tr>`;});
  $('tmi').innerHTML = `<thead><tr><th>Taux marginal</th>${cols.map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>`;
  const cal=microCal();
  $('cal').innerHTML = cal.map(c=>`<div class="cy"><b>${c.y}</b><div class="cm">${c.months.map((s,i)=>`<span class="m${s}" title="${MOIS[i]} ${c.y}">${MOIS[i].slice(0,1).toUpperCase()}</span>`).join('')}</div></div>`).join('');
  $('calT').innerHTML = `<thead><tr><th>Année</th><th>Statut TVA</th><th>CA encaissé HT</th><th>TVA facturée</th><th>TVA à reverser</th><th>Cotisations micro</th></tr></thead><tbody>${cal.map(c=>`<tr><td>${c.y}</td><td style="white-space:normal;text-align:left">${c.st}${c.over?' · plafond micro dépassé deux ans de suite : régime réel l\u2019année suivante':c.overNow?' · au-dessus du plafond micro':''}</td><td>${fmt(c.caHT)}</td><td>${fmt(c.tvaF)}</td><td>${fmt(c.tvaF-c.tvaD)}</td><td>${fmt(c.cot)}</td></tr>`).join('')}</tbody>`;
  draw(C,R);
}
let last=null;
function draw(C,R){
  if(C) last={C,R}; if(!last) return; ({C,R}=last); if(!C.med) return;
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
document.querySelectorAll('form.f').forEach(f=>{f.addEventListener('input',render);f.addEventListener('submit',e=>e.preventDefault());});
$('params').addEventListener('input',render);
const TABS=['synthese','ei','societes','portage','micro','hypotheses'];
function route(){
  const ok=k=>{const a=document.querySelector(`#tabs a[href="#${k}"]`); return a && a.dataset.pan? a.dataset.pan===S.prof : true;};
  const h=location.hash.slice(1), t=TABS.includes(h)&&ok(h)?h:'synthese';
  for(const k of TABS) $('p-'+k).hidden = k!==t;
  document.querySelectorAll('#tabs a').forEach(a=>{ if(a.getAttribute('href')==='#'+t) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current'); });
  if(TABS.includes(h)) window.scrollTo({top:Math.min(window.scrollY,document.querySelector('header').offsetHeight)});
  if(t==='societes') draw();
}
addEventListener('hashchange',route); route();
document.querySelectorAll('.pan').forEach(b=>b.addEventListener('click',()=>{ S.prof=b.dataset.pan; $('prof').value=S.prof; render(); if(location.hash && location.hash!=='#synthese' && location.hash!=='#hypotheses') location.hash='synthese'; else route(); }));
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.at; if(!k) return; AT[k]=e.target.checked; try{localStorage.setItem('eisoc-at',JSON.stringify(AT));}catch(x){} render();});
$('reset').addEventListener('click',()=>{S={...D};AT={};try{localStorage.removeItem('eisoc-at');}catch(e){}fill();render();});
$('preset').addEventListener('click',()=>{P=Object.fromEntries(PD.map(p=>[p[0],p[2]]));fill();render();});
fill(); render();
}
