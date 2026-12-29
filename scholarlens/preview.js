const choices = [...document.querySelectorAll('[data-view]')];
const frame = document.querySelector('#screen');
const openLink = document.querySelector('#open');
const tip=document.createElement('p');
tip.className='mobileTip';
tip.setAttribute('aria-live','polite');
document.querySelector('.choices').after(tip);
function explain(b){tip.replaceChildren(b.querySelector('span').cloneNode(true))}
explain(choices[0]);
function showView(view) {

  const selected = choices.find(b => b.dataset.view === view);
  if (!selected) return;
  choices.forEach(b => b.setAttribute('aria-pressed', String(b === selected)));
  explain(selected);
  frame.style.height = view==='papers' ? 'clamp(700px, calc(970px - 22vw), 855px)' : '';
  frame.title = selected.firstChild.textContent + ' · ScholarLens demo';
  openLink.href = 'demo.html?v=423#' + view;
  // Change the query as well so the sample starts afresh when switching views.
  frame.src = 'demo.html?v=423&view=' + view + '#' + view;
}
choices.forEach(b => b.addEventListener('click', () => showView(b.dataset.view)));
document.querySelectorAll('[data-show]').forEach(a=>a.addEventListener('click', () => showView(a.dataset.show)));
const copy = document.querySelector('#copy');
copy.addEventListener('click', async () => {
  const label = copy.querySelector('span');
  try {
    await navigator.clipboard.writeText('chrome://extensions');
    label.textContent = 'Copied';
  } catch {
    const rng = new Range();
    rng.selectNodeContents(copy.firstChild);
    getSelection().removeAllRanges();
    getSelection().addRange(rng);
    label.textContent = 'Selected';
  }
  setTimeout(() => label.textContent = 'Copy', 2500);
});

// Render the same signature as the extension with a fixed sample of 32 papers.
const g=id=>document.getElementById(id);
const svgNS="http://www.w3.org/2000/svg";
const papers=n=>n+(n===1?' paper':' papers');
const create=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
function vec(tag,attrs,parent){
 const e=document.createElementNS(svgNS,tag);
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 if(parent)parent.append(e);return e;
}
const tones = Object.freeze({
 'Machine Learning':'#2867df','Computer Vision':'#06977f','Natural Language Processing (NLP)':'#8753ce',
 'Artificial Intelligence (AI)':'#c76a10','Data Mining':'#c54e63','Information Retrieval':'#097fa4',
 'Robotics':'#b78919','Security & Privacy':'#a73751','Databases':'#267ea0','Software Engineering':'#6656b9',
 'Computer Graphics':'#a850a2','Speech & Audio':'#54821f','Human–Computer Interaction':'#b95179',
 'Computer Networks':'#3d6a9c','Algorithms & Complexity':'#526980','Bioinformatics':'#45976c',
 'Cloud & Distributed Systems':'#5a79c2','Computer Architecture':'#866039','Computing Education':'#44887d',
 'Cryptography':'#964978','Design Automation':'#ab5b3e','Economics & Computation':'#5d7829',
 'Embedded & Real-Time Systems':'#446481','General Computer Science':'#65778e','High-Performance Computing':'#494c9f',
 'Information Theory':'#6775ab','Intelligent Transportation':'#3f8762','Logic & Verification':'#795193',
 'Machine Learning Systems':'#284e9e','Medical Imaging':'#199caa','Mobile & Ubiquitous Computing':'#298a9d',
 'Multimedia':'#de6d40','Operating Systems & Storage':'#586889','Performance & Measurement':'#398885',
 'Programming Languages':'#bc527d','Quantum Computing':'#654f94','Recommender Systems':'#aa6923',
 'Visualization & XR':'#d25884','Web & Social Computing':'#176589'
});
const tone=f=>tones[f]||'#73859d';
const areaNames={'Natural Language Processing (NLP)':'NLP','Artificial Intelligence (AI)':'Artificial Intelligence'};
const abbrField=f=>({'Machine Learning':'ML','Computer Vision':'CV','Artificial Intelligence (AI)':'AI',
 'Human–Computer Interaction':'HCI','Information Retrieval':'IR','Natural Language Processing (NLP)':'NLP',
 'Machine Learning Systems':'ML Systems','Security & Privacy':'Security','High-Performance Computing':'HPC',
 'Embedded & Real-Time Systems':'Embedded systems','Cloud & Distributed Systems':'Cloud systems'}[f]||f);
const pct=n=>n>0&&n<.1?'<0.1%':n>99.9&&n<100?'>99.9%':Number(n.toFixed(1))+'%';
function fieldMix(items){
 const map=new Map();let total=0;
 for(const r of items)if(r.ranked&&r.area){
   if(!map.has(r.area))map.set(r.area,[]);
   map.get(r.area).push(r); total++;
 }
 const sorted=[...map].sort(([a,x],[b,y])=>y.length-x.length||a.localeCompare(b));
 return {total,sorted,parts:sorted.map(([field,list])=>({field,n:list.length,p:list.length/total,color:tone(field)}))};
}
function ribbon(el,parts){
 el.replaceChildren();
 for(const x of parts){
   const p=create('i');p.style.flex=String(x.n);p.style.background=x.color;
   p.title=x.field+' · '+papers(x.n)+' · '+pct(100*x.p);el.append(p);
 }
}
function wave(parts){
 const s=g('signatureWave');s.replaceChildren();
 let offset=0;
 for(const [i,x] of parts.slice(0,3).entries()){
   const h=x.p*88,lines=Math.max(2,Math.round(h/2.5));
   for(let k=0;k<lines;k++){
    const f=k/(lines-1),y=offset+f*h;
    const d='M 225 '+(116-i*22+f*30)+' C 463 '+(144-i*22+f*14)+',480 '+(-20+i*66+f*[42,15,28][i])+',650 '+([56,43,24][i]+f*[45,30,34][i])+' S 838 '+(15+y*.98)+',1024 '+(9+y);
    vec('path',{d,stroke:x.color,'stroke-opacity':.39+f*.49,'stroke-width':1.25},s);
   }
   offset+=h+6;
 }
}
function signature(mix,year,pool){
 const {parts,total}=mix;
 const top=parts[0],next=parts[1],third=parts[2],small=total<3;
 const mult=parts.length>3&&(top.p<.3||top.p+next.p<.55);
 let heading='Limited data';
 if(!small){
  if(mult)heading='Interdisciplinary';
  else if(top.p>.5)heading=areaNames[top.field]||top.field;
  else if(third&&top.p-third.p<=.1)heading=parts.slice(0,3).map(x=>abbrField(x.field)).join(' · ');
  else heading=parts.slice(0,2).map(x=>abbrField(x.field)).join(' + ');
 }
 const sig=g('sig');

 g('sigPeriod').textContent='Research Signature · '+(year||'All years');
 g('sigName').textContent=heading;
 g('sigScope').textContent=total+' of '+pool.length+' papers classified by venue';
 // Continuous tint strengths let a close runner-up stay visible near 50%.
 const paint=(x,q)=>'color-mix(in srgb, '+x.color+' '+q+'%, var(--bg))';
 const base=small?'var(--light)':paint(top,6+6*top.p);
 const blend=parts.slice(0,3).map(x=>paint(x,Math.min(mult?11:27,x.p*47)));
 if(blend.length===3)blend[2]='color-mix(in srgb, '+blend[2]+' '+Math.min(100,third.p*300)+'%, '+paint(top,mult?8:21)+')';
 const stops=blend.map((color,i)=>color+' '+[43,72,99][i]+'%');
 sig.style.background=small?base:'linear-gradient(110deg,'+[base,...stops].join(',')+')';
 wave(small?[]:parts);
 const legend=g('sigLegend');legend.replaceChildren();
 for(const x of parts.slice(0,3)){
  const badge=create('span'),dot=create('i');dot.style.background=x.color;
  badge.append(dot,abbrField(x.field)+' ',create('b',pct(100*x.p)));
  badge.title=x.field+' · '+papers(x.n);legend.append(badge);
 }
 if(parts.length>3)legend.append(create('span','+'+(parts.length-3)+' more'));
 ribbon(g('sigStrip'),parts);
}
const sample=[["CVPR", "2026"], ["EMNLP", "2026"], ["ECCV", "2026"], ["ECCV", "2026"], ["ICML", "2026"], ["ICML", "2026"], ["ICML", "2025"], ["CVPR", "2025"], ["CVPR", "2025"], ["CVPR", "2024"], ["ICML", "2024"], ["ACL", "2024"], ["ACL", "2024"], ["ICML", "2023"], ["CVPR", "2023"], ["CVPR", "2023"], ["CVPR", "2022"], ["ACL", "2022"], ["ICLR", "2022"], ["EMNLP", "2021"], ["EMNLP", "2021"],["IJCAI","2025"],["TMLR","2025"],["TPAMI","2024"],["COLM","2025"],["ACML","2024"],["","2023"],["AISTATS", "2024"], ["EACL", "2024"], ["WACV", "2025"], ["BMVC", "2023"], ["UAI", "2022"]].map(([name,year])=>({year,area:lensCatalog.find(v=>v.name===name)?.area,ranked:!!name}));
const periods=['','2024','2025','2026'];
function pickYear(year){
 for(const b of g('sigYears').children)b.setAttribute('aria-pressed',String(b.value===year));
 const pool=sample.filter(r=>!year||r.year===year);
 signature(fieldMix(pool),year,pool);
}
for(const year of periods){
 const b=create('button',year||'All years');
 b.value=year;b.onclick=()=>pickYear(year);g('sigYears').append(b);
}
pickYear('');

// Combined counts are deduplicated in the source snapshot.
const pool=lensCatalog.filter(v=>v.den>0);
const teams=[...new Set(pool.flatMap(v=>Object.keys(v.labs)))].sort();
document.querySelector('.paperExample').prepend(LensIdentity.mark('ICLR'));
const logoButtons=teams.map(team=>{
 g('team').add(new Option(team,team));
 const b=create('button');
 b.type='button';b.title=team;b.setAttribute('aria-label',team);
 b.append(LensIdentity.labIcon(team));
 b.onclick=()=>{g('team').value=g('team').value===team?'':team;page=0;drawLabs()};
 g('teamLogos').append(b);
 return b;
});
const number=n=>n.toLocaleString('en-US');
let page=0;
function drawLabs(){
 const team=g('team').value,by=g('sort').value;
 logoButtons.forEach(b=>b.setAttribute("aria-pressed",String(b.title===team)));
 const ranked=pool.map(v=>{
   const hits=team?(v.labs[team]||0):v.hits;
   return {name:v.name,hits,share:hits/v.den,den:v.den};
 }).filter(v=>v.hits).sort((a,b)=>b[by]-a[by]||b.hits-a.hits||a.name.localeCompare(b.name));
 const start=page*5;
 g('bars').replaceChildren();
 for(const v of ranked.slice(start,start+5)){
   const row=create('a');
   row.href='ranking.html?venue='+encodeURIComponent(v.name)+'#lookup';
   row.title='Inspect '+v.name+' in the venue catalog';
   row.append(create('strong',v.name),create('span',number(v.hits)+' / '+number(v.den)),create('span',(100*v.share).toFixed(2)+'%'));
   const rail=create('i');rail.style.setProperty('--pct',100*v[by]/ranked[0][by]+'%');
   row.append(rail);g('bars').append(row);
 }
 g('prev').disabled=page===0;
 g('next').disabled=start+5>=ranked.length;
 g('range').textContent=(start+1)+'–'+Math.min(start+5,ranked.length)+' of '+ranked.length+' with matches';
}
g('prev').onclick=()=>{page--;drawLabs()};
g('next').onclick=()=>{page++;drawLabs()};
g('team').onchange=g('sort').onchange=()=>{page=0;drawLabs()};
drawLabs();

// Use the unrounded component values from the same snapshot as the catalog.
const comparisons=document.querySelectorAll('#compareScores button');
const weights=document.querySelectorAll('#scoreCard .weight');
function compareConference(button){
 const venue=lensCatalog.find(v=>v.name===button.textContent);
 if(!venue?.cal || venue.p.some(v=>v==null))return;
 const sum=points=>points.reduce((a,b)=>a+b,0);
 const groups=[venue.p.slice(0,3),venue.p.slice(3,5),venue.p.slice(5)];
 comparisons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 g('scoreVenue').replaceChildren(LensIdentity.heading(venue,true));
 g('scorePoints').textContent=sum(venue.p).toFixed(2)+' / 100';
 weights.forEach((row,i)=>{
   const cap=(venue.journal?[35,40,25]:[30,40,30])[i],points=sum(groups[i]);
   if(i===0)row.querySelector('small').textContent=venue.journal?'JCR percentile, JIF history and CCF':'CSRankings, ICORE and CCF';
   row.querySelector('strong').textContent=points.toFixed(2)+' / '+cap;
   row.querySelector('i').style.setProperty('--pct',100*points/cap+'%');
 });
 g('scoreLink').href='ranking.html?venue='+encodeURIComponent(venue.name)+'#lookup';
 g('scoreLink').textContent='See '+venue.name+'’s eight scores →';
}
comparisons.forEach(button=>button.onclick=()=>compareConference(button));

compareConference(comparisons[0]);
