(() => {
 'use strict';
 // Keep filter changes bookmarkable without reporting them as GA page views.
 const replaceFilters=history.replaceState.bind(history);
 const id=s=>document.getElementById(s);
 const app=id('boardApp'),full=!!app.closest('.allBoard');
 const query=id('boardQuery'),field=id('boardArea'),sort=id('phoneSort'),tiers=new Set();
 const types=[...app.querySelectorAll('[data-group]')],tags=[...app.querySelectorAll('[data-tier]')];
 const init=new URLSearchParams(full?location.search:'');
 const tierNames='SABCN';
 let journal=init.get('type')==='journals',key='score',direction=-1;
 let list,columns;
 function make(tag,cls='',text=''){
   const e=document.createElement(tag);
   if(cls)e.className=cls;
   if(text)e.textContent=text;
   return e;
 }
 const rate=v=>v.den?v.hits/v.den:null;
 const clean=s=>s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,'');
 const searchText=new Map(lensCatalog.map(v=>[v,[v.name,v.title,v.area,...v.aliases].filter(Boolean).map(clean)]));
 const order=(v,grades)=>grades.includes(v)?grades.indexOf(v):null;
 function setup(){
   list=lensCatalog.filter(v=>v.journal===journal);
   const prev=field.value;
   field.replaceChildren(new Option('All fields',''),...[...new Set(list.map(v=>v.area))].sort().map(a=>new Option(a,a)));
   if(list.some(v=>v.area===prev))field.value=prev;
   columns=[
    ['rank','#',v=>v.position,1,'Rank'],
    ['name',journal?'Journal':'Conference',v=>v.name,1,'Name'],
    ['tier','Tier',v=>tierNames.indexOf(v.rank),1],
    ['score','Lens score',v=>v.score,-1],
    ['labs','Frontier Labs',rate,-1,'Lab share'],
    ['ccf','CCF',v=>order(v.ccf,['A','B','C']),1],
    ...(journal?[['jcr','JCR',v=>order(v.jcr?.[0]?.[1],['Q1','Q2','Q3','Q4']),1]]:[
       ['icore','ICORE',v=>order(v.icore,['A*','A','B','C']),1],
       ['cs','CSRankings',v=>Number(v.cs),-1]])
   ];
   const head=id('boardCols');
   head.replaceChildren();sort.replaceChildren();
   for(const [k,title,,dir,label] of columns){
     const th=make('th','col-'+k),b=make('button','',title);
     th.scope='col';b.setAttribute('aria-label','Sort by '+(label||title));
     b.onclick=()=>{direction=key===k?-direction:dir;key=k;draw()};
     th.append(b);head.append(th);
     for(const d of [dir,-dir])sort.add(new Option((label||title)+(d===1?' ↑':' ↓'),k+':'+d));
   }
   if(!columns.some(([k])=>k===key)){key='score';direction=-1}
 }
 function params(){
   const p=new URLSearchParams();
   if(journal)p.set('type','journals');
   if(tiers.size)p.set('tiers',[...tiers].join(''));
   if(field.value)p.set('field',field.value);
   if(query.value.trim())p.set('venueQuery',query.value.trim());
   if(key!=='score'||direction!==-1)p.set('sort',key+':'+direction);
   return p;
 }
 function row(v,state){
   const tr=make('tr');
   const cell=(k,txt)=>{
     const td=make('td','col-'+k,txt);tr.append(td);return td;
   };
   const rank=cell('rank',v.position==null?'—':String(v.position));
   if(v.position==null)rank.classList.add('unplaced');
   const link=make('a','venueLink');
   const dest=new URLSearchParams(state);dest.set('venue',v.name);
   link.href='ranking.html?'+dest+'#lookup';
   link.title=(v.title||v.aliases[0]||v.name)+' · View details';
   const label=make('span','entryLabel');
   label.append(make('b','',v.name),make('small','',v.area));
   link.append(LensIdentity.mark(v.name),label);
   const name=cell('name');name.append(link);
   cell('tier').append(LensIdentity.tier(v.rank));
   const score=cell('score');
   if(v.cal){
     const num=make('b','scoreNum',v.score.toFixed(2));
     const flag=v.name==='ECCV'?'Lower bound':v.name==='NeuS'?'Provisional':v.estimate?'Est.':'';
     if(flag)num.append(make('small','flag',flag));
     const bar=make('i','lensRail');bar.style.setProperty('--value',v.score+'%');
     score.append(num,bar);
   }else score.append(make('span','editorial','Editorial'));
   const labs=cell('labs');
   const pct=make('span','labPct',v.den?(100*rate(v)).toFixed(2)+'%':'—');
   if(v.den)pct.title=v.hits.toLocaleString('en-US')+' of '+v.den.toLocaleString('en-US')+' papers with usable affiliations';
   labs.append(pct);
   if(v.hits){
     const icons=make('span','boardLabs');
     for(const [name,n] of Object.entries(v.labs).filter(([,n])=>n>0).sort((a,b)=>b[1]-a[1]).slice(0,3)){
       const img=LensIdentity.labIcon(name);img.title=name+' · '+n;img.alt=name;icons.append(img);
     }
     labs.append(icons);
   }
   // Use the same badges as the venue detail page. The compact row wraps as a group.
   const badges=[...LensIdentity.credentials(v).children];
   const compact=make('span','slMarks compactRatings');
   const grade=(k,prefix)=>{
     const badge=badges.find(el=>el.textContent.startsWith(prefix));
     const td=cell(k,badge?'':'—');
     if(!badge){td.classList.add('absent');return}
     const mark=make('span','slMarks boardBadge');
     mark.append(badge);td.append(mark);
     compact.append(badge.cloneNode(true));
   };
   grade('ccf','CCF ');
   if(journal)grade('jcr','JCR ');
   else{grade('icore','ICORE ');grade('cs','CSRankings')}
   if(compact.childElementCount)name.append(compact);
   tr.onclick=e=>{
     if(e.target.closest('a')||getSelection()?.toString())return;
     if(e.ctrlKey||e.metaKey)window.open(link.href,'_blank','noopener');
     else link.click();
   };
   return tr;
 }
 function draw(){
   const state=params(),suffix=state.size?'?'+state:'';
   if(full&&location.protocol.startsWith('http'))replaceFilters(null,'',location.pathname+suffix+location.hash);
   const needle=query.value.trim(),q=clean(needle);
   const filtered=list.filter(v=>(!tiers.size||tiers.has(v.rank))&&(!field.value||field.value===v.area)&&(!needle||(q&&searchText.get(v).some(s=>s.includes(q)))));
   const get=columns.find(([k])=>k===key)[2];
   filtered.sort((a,b)=>{
     const x=get(a),y=get(b);
     if((x==null)!==(y==null))return x==null?1:-1;
     const cmp=x==null?0:typeof x==='string'?x.localeCompare(y,'en'):x-y;
     return direction*cmp||(a.position??999)-(b.position??999)||tierNames.indexOf(a.rank)-tierNames.indexOf(b.rank)||a.name.localeCompare(b.name,'en');
   });
   const shown=full?filtered:filtered.slice(0,8);
   const kind=journal?'journals':'conferences';
   types.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===kind)));
   tags.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tier?tiers.has(b.dataset.tier):!tiers.size)));
   for(const [i,th] of [...id('boardCols').children].entries()){
     if(columns[i][0]===key)th.setAttribute('aria-sort',direction===1?'ascending':'descending');
     else th.removeAttribute('aria-sort');
   }
   sort.value=key+':'+direction;
   id('resetRank').hidden=state.size===Number(journal);
   id('boardCount').textContent=(full?filtered.length+' of '+list.length:shown.length+' of '+filtered.length)+' '+kind+(full?'':' shown');
   id('boardRows').replaceChildren(...shown.map(v=>row(v,state)));
   id('noVenues').hidden=!!shown.length;
   id('boardNote').textContent=journal?'72 journals have scores. JMLR, TMLR, TAI and TORS have editorial tiers without a numerical rank.':'150 conference scores use supplementary samples (Est.). ECCV uses its lower bound. NeuS is provisional.';
   if(full)id('boardNote').textContent+=' Lab share counts papers with a tracked lab among those with usable affiliations. Logos show up to three leading teams. A dash indicates no listed value.';
   document.querySelectorAll('.allRankings').forEach(a=>a.href='rankings.html'+suffix);
 }
 for(const b of types)b.onclick=()=>{journal=b.dataset.group==='journals';setup();draw()};
 for(const b of tags)b.onclick=()=>{
   const k=b.dataset.tier;
   if(!k)tiers.clear();else if(tiers.has(k))tiers.delete(k);else tiers.add(k);
   if(tiers.size===5)tiers.clear();draw();
 };
 query.oninput=field.onchange=draw;
 function changeOrder(value){
   const [k,d]=value.split(':');
   if(columns.some(([col])=>k===col)&&['-1','1'].includes(d)){key=k;direction=Number(d)}
 }
 sort.onchange=()=>{changeOrder(sort.value);draw()};
 id('resetRank').onclick=()=>{tiers.clear();field.value=query.value='';key='score';direction=-1;draw();query.focus()};
 setup();
 for(const t of init.get('tiers')||'')if(tierNames.includes(t))tiers.add(t);
 query.value=init.get('venueQuery')||init.get('q')||'';
 if(list.some(v=>v.area===init.get('field')))field.value=init.get('field');
 changeOrder(init.get('sort')||'');
 draw();app.hidden=false;
})();
