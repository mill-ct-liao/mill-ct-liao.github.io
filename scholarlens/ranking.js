'use strict';
// Keep filter changes bookmarkable without reporting them as GA page views.
const replaceFilters=history.replaceState.bind(history);
const el=id=>document.getElementById(id);
const select=el('venue'),input=el('search'),out=el('result');
const venues=[...lensCatalog].sort((a,b)=>a.name.localeCompare(b.name));
function add(parent,tag,txt,cls){
 const node=document.createElement(tag);
 node.textContent=txt;
 if(cls)node.className=cls;
 parent.append(node);
 return node;
}
function render(){
 const v=venues.find(row=>row.name===select.value);
 out.replaceChildren();
 if(!v){add(out,'p','No matching venue. Check the filters or try a different name. Venues outside the catalog are Unranked.');return}
 for(const b of el('quick').children)b.setAttribute('aria-pressed',String(b.textContent===v.name));
 const url=new URL(location.href);
 // Support older shared links without passing the site-search parameter to GA.
 if(url.searchParams.has('q')){
   if(!url.searchParams.has('venueQuery'))url.searchParams.set('venueQuery',url.searchParams.get('q'));
   url.searchParams.delete('q');
 }
 url.searchParams.set('venue',v.name);
 if(url.protocol.startsWith('http'))replaceFilters(null,'',url);
 const back=new URLSearchParams(location.search);
 back.delete('venue');
 if(!back.has('type') && v.journal)back.set('type','journals');
 el('rankReturn').href='rankings.html'+(back.size?'?'+back:'');
 el('rankReturn').textContent=back.size?'← Back to rankings':'← All rankings';
 out.append(LensIdentity.heading(v));
 const tags=LensIdentity.credentials(v);
 if(tags.childElementCount)out.append(tags);
 if(v.title)add(out,'p',v.title);
 if(v.percent!=null)add(out,'p','JCR percentile · '+v.percent.toFixed(2));
 if(!v.cal)add(out,'p','Editorial placement. '+(v.p?'Partial evidence is shown separately from the tier.':'No calibrated score is available.'));
 if(!v.p)return;
 const labels=[...(v.journal?['JCR percentile','JIF history']:['CSRankings','ICORE']),'CCF','Five-year h-index','Median citations','Lab participation','Repeat labs','Lab distribution'];
 const caps=v.journal?[15,10,10,20,20,15,5,5]:[10,10,10,20,20,18,6,6];
 const max=v.p.reduce((a,x,i)=>a+(x==null?0:caps[i]),0);
 const total=v.p.reduce((a,x)=>a+(x??0),0);
 const score=add(out,'div','','scoretop scoreBanner');
 add(score,'b',max===100?'Lens score':'Available subtotal');
 add(score,'strong',(v.score??total).toFixed(2)+' / '+max);
 add(score,'small',v.cal?(v.idx?'Journal #'+v.idx+' of 72':'Conference #'+v.position+' of 179'+(v.estimate?' · Estimate':'')):'Editorial tier');
 v.p.forEach((x,i)=>{
   const row=add(out,'div','', 'metric '+(i<3?'listings':i<5?'citations':'labs'));
   add(row,'span',labels[i]);
   const rail=add(row,'i','');
   if(x!=null)rail.style.setProperty('--pct',(x/caps[i]*100)+'%');
   add(row,'b',(x==null?'—':Number(x.toFixed(2)))+' / '+caps[i]);
 });
 if(max<100)add(out,'p','A dash marks missing evidence. '+(v.cal?'Possible range '+total.toFixed(2)+'–'+(total+100-max).toFixed(2)+' out of 100.':'The subtotal excludes missing components.'));
 if(v.name==='ECCV')add(out,'p','Range 66.32–68.57. Both ends qualify for S. The lower bound is displayed.');
 if(v.name==='QIP')add(out,'p','QIP uses accepted talks as its sample.');
 if(v.name==='NeuS')add(out,'p','Only 2025 is available. The h5 and repeat components provisionally count as zero.');
 if(v.warn)add(out,'p','Limited evidence for '+v.warn+'.');
 if(!v.journal)add(out,'p','h5 · '+(v.h==null?'Unavailable':v.h+(v.pub?' (published)':' (sample estimate)'))+' · Citation coverage '+v.ck+' / '+v.ct);
 if(v.den){
   const details=add(out,'details','');
   add(details,'summary','Frontier Labs · '+(100*v.hits/v.den).toFixed(2)+'%');
   add(details,'p',v.hits.toLocaleString('en-US')+' matching papers among '+v.den.toLocaleString('en-US')+' with usable affiliations. A paper can match multiple teams.');
   if(v.hits){details.open=true;details.append(LensIdentity.labs(v.labs))}
 }else if(v.name==='JMLR')add(out,'p','JMLR has a separate sample of 200 articles and no venue-wide lab rate.');
}
function filter(preferred){
 const q=input.value.trim().toLowerCase();
 const list=venues.filter(v=>(!el("tierPick").value||v.rank===el("tierPick").value)&&(!el("kindPick").value||(v.journal?"journal":"conf")===el("kindPick").value)).filter(v=>[v.name,v.title,v.area,...v.aliases].some(x=>x?.toLowerCase().includes(q)));
 select.replaceChildren(...list.map(v=>new Option(v.name,v.name)));
 select.disabled=!list.length;
 const choice=list.find(v=>v.name===preferred)||list.find(v=>v.name.toLowerCase()===q);
 if(choice)select.value=choice.name;
 render();
}
el('tierPick').onchange=el('kindPick').onchange=()=>filter(select.value);
input.oninput=()=>filter();
select.onchange=render;
for(const button of el('quick').children)button.onclick=()=>{input.value=el('tierPick').value=el('kindPick').value='';filter(button.textContent)};
const initial=new URLSearchParams(location.search).get('venue');
if(venues.some(v=>v.name===initial)){
 const picker=add(el('lookup'),'details','','otherVenue');
 add(picker,'summary','Look up another venue');
 picker.append(el('venueControls'));
 el('venueDetailTitle').textContent='Venue details';
}
filter(venues.some(v=>v.name===initial)?initial:'ICLR');
