// Données relevées dans les notices de la Commission des sondages. Pour mettre à jour : modifier ces tableaux, les moyennes suivent.
const N='https://www.commission-des-sondages.fr/files/notices/2026/';
// Dernier sondage de chaque institut, hypothèse où Lisnard, Philippe, Attal et Retailleau sont tous candidats
const INST=[
  {n:'Harris Interactive',c:"M6, RTL, L'Express",d:'15-17 déc.',e:2059,u:N+'decembre/10442-pres-iv-toluna-harris-interactive-20-decembre.pdf'},
  {n:'Ifop',c:'LCI, Le Figaro, Sud Radio',d:'14-16 déc.',e:1605,u:N+'decembre/10434-pres-iv-ifop-16-decembre.pdf'},
  {n:'OpinionWay',c:'CNews',d:'14-15 déc.',e:1001,u:N+'decembre/10433-pres-iv-opinionway-cnews-15-decembre.pdf'},
  {n:'YouGov',c:'Le HuffPost',d:'9-15 déc.',e:1045,u:N+'decembre/10436-pres-iv-yougov-le-huffpost-17-decembre.pdf'},
  {n:'Elabe',c:'BFMTV, La Tribune Dimanche',d:'10-11 déc.',e:1420,u:N+'decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf'},
  {n:'Ipsos',c:'Cevipof, Le Monde, Fondation Jean-Jaurès, Institut Montaigne',d:'26 nov.-3 déc.',e:12490,u:N+'decembre/10415-pres-enquete-electorale-v4-ipsos-bva-6-decembre.pdf'},
  {n:'Odoxa',c:'Public Sénat, presse régionale, Le Nouvel Obs',d:'2-3 déc.',e:1202,u:N+'decembre/10419-pres-iv-odoxa-8-decembre.pdf'}
];
const _=null;
// Colonnes : Harris, Ifop, OpinionWay, YouGov, Elabe, Ipsos (null = candidat non testé)
const T1=[
  ['Marine Le Pen','RN',[31,31.5,32,32,30,29.5]],
  ['Jean-Luc Mélenchon','LFI',[19,19,19,13,17,17.5]],
  ['David Lisnard','Nouvelle Énergie',[17,17,18,14,14.5,13.5]],
  ['Raphaël Glucksmann','Place publique',[10,11.5,12,12,11.5,11]],
  ['Édouard Philippe','Horizons',[6,6,7,6,6.5,7.5]],
  ['Gabriel Attal','Renaissance',[5,3,2,3,3,3]],
  ['Bruno Retailleau','LR',[3,2.5,3,4,2.5,3]],
  ['Éric Zemmour','Reconquête',[3,2.5,2,4,3,3]],
  ['Dominique de Villepin','La France humaniste',[2,1.5,2,2,2,2.5]],
  ['Nicolas Dupont-Aignan','Debout la France',[1,1,1,2,3,2]],
  ['Fabien Roussel','PCF',[1,2,1,2,1.5,2]],
  ['Teddy Riner','sans étiquette',[1,1,1,1,1.5,1.5]],
  ['Nathalie Arthaud','LO',[1,.5,0,1,1,.5]],
  ['Marine Tondelier','Les Écologistes',[_,_,_,2,1.5,2.5]],
  ['Natacha Polony','Nous sommes la France',[_,1,_,1,1.5,1]]
];
// Même type d'hypothèse, mêmes cinq instituts (Harris, Ifop, OpinionWay, YouGov, Elabe), terrains du 10 au 19 novembre
const NOV=[[31,32,31,32,31],[18,17,16,17,17],[11,8,9,9,8],[11,8,10,9,10.5],[9,10,12,7,9.5]];
// Ifop, YouGov, Elabe, Odoxa : Philippe ou Lisnard sans l'autre, sans Attal ni Retailleau
const SC=[
  ['Marine Le Pen',[35.5,39,38.5,37],[33,35,33,31.5]],
  ['Jean-Luc Mélenchon',[21.5,16,19,21],[21.5,16,19,21]],
  ['Philippe ou Lisnard',[16.5,12,15.5,15.5],[23,20,21,20]],
  ['Raphaël Glucksmann',[15.5,15,15.5,13],[15,14,17,14]]
];
// Score de Marine Le Pen : Harris, Ifop, OpinionWay, YouGov, Elabe, Ipsos, Odoxa
const T2=[
  ['David Lisnard',[50,51,49,53,49.5,_,47]],
  ['Raphaël Glucksmann',[_,55,55,56,56,_,54]],
  ['Édouard Philippe',[_,57,_,58,56,_,53.5]],
  ['Jean-Luc Mélenchon',[66,66,68,67,67.5,_,64]]
];
const ok=a=>a.filter(x=>x!==null), moy=a=>ok(a).reduce((s,x)=>s+x,0)/ok(a).length;
const f=x=>x===null?'–':x.toLocaleString('fr-FR'), f1=x=>x.toLocaleString('fr-FR',{minimumFractionDigits:1,maximumFractionDigits:1});
const plage=a=>{const m=Math.min(...ok(a)),M=Math.max(...ok(a));return m===M?f(m):`${f(m)} à ${f(M)}`};
const put=(id,h)=>document.getElementById(id).innerHTML=h;
const th=a=>'<thead><tr>'+a.map(x=>`<th scope="col">${x}</th>`).join('')+'</tr></thead>';
const tr=(h,a)=>`<tr><th scope="row">${h}</th>${a.map(x=>`<td>${x}</td>`).join('')}</tr>`;

put('t1-graph',T1.slice(0,8).map(([n,p,v])=>{const m=Math.min(...v),M=Math.max(...v),k=100/35;
  return `<div class="l" title="${n} : moyenne ${f1(moy(v))} %, de ${plage(v)} % selon l'institut"><span class="nom">${n}<small>${p}</small></span><span class="piste" aria-hidden="true"><i class="pl" style="left:${m*k}%;width:${(M-m)*k}%"></i><i class="pt" style="left:${moy(v)*k}%"></i></span><span class="val"><b>${f1(moy(v))} %</b><small>${plage(v)}</small></span></div>`}).join(''));
put('t1-table',th(['Candidat',...INST.slice(0,6).map(i=>i.n),'Moyenne'])+'<tbody>'+T1.map(([n,,v])=>tr(n,[...v.map(f),v.includes(null)?'–':`<b>${f1(moy(v))}</b>`])).join('')+'</tbody>');
put('evo',th(['Candidat','Mi-novembre','Mi-décembre','Écart'])+'<tbody>'+NOV.map((a,i)=>{const b=moy(T1[i][2].slice(0,5)),e=Math.round((b-moy(a))*10)/10;return tr(T1[i][0],[f1(moy(a)),f1(b),`<b>${e>0?'+':e<0?'−':''}${f1(Math.abs(e))}</b>`])}).join('')+'</tbody>');
put('scen',th(['Candidat','Philippe sans Lisnard','Lisnard sans Philippe'])+'<tbody>'+SC.map(([n,a,b])=>tr(n,[a,b].map(v=>`<b>${f1(moy(v))}</b> <small>(${plage(v)})</small>`))).join('')+'</tbody>');
put('t2-graph',T2.map(([n,v])=>{const l=moy(v);return `<div class="duel"><div class="tete"><span>Marine Le Pen <b>${f1(l)} %</b></span><span><b>${f1(100-l)} %</b> ${n}</span></div><div class="barre" aria-hidden="true"><i style="width:${l}%"></i></div><small>Le Pen de ${plage(v)} % selon l'institut (${ok(v).length} sondages)</small></div>`}).join(''));
put('t2-table',th(['Le Pen face à',...INST.filter(i=>i.n!=='Ipsos').map(i=>i.n)])+'<tbody>'+T2.map(([n,v])=>tr(n,v.filter((x,i)=>i!==5).map(f))).join('')+'</tbody>');
put('src',th(['Institut','Commanditaire','Terrain','Inscrits interrogés','Notice'])+'<tbody>'+INST.map(i=>tr(i.n,[i.c,i.d,i.e.toLocaleString('fr-FR'),`<a href="${i.u}" rel="noopener" aria-label="Notice ${i.n} (PDF)">PDF</a>`])).join('')+'</tbody>');
