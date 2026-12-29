'use strict';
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
 if(!v){add(out,'p','No matching venue. Try an acronym such as CVPR or a broader field.');return}
 const url=new URL(location.href);
 url.searchParams.set('venue',v.name);
 if(url.protocol.startsWith('http'))history.replaceState(null,'',url);
 const head=add(out,'div','','scoretop');
 add(head,'strong',v.name+' · Lens '+v.rank);
 add(head,'span',v.cal?(v.idx?'Journal #'+v.idx+' of 72':'Calibrated conference'):'Editorial tier');
 add(out,'p',(v.journal?'Journal':'Conference')+' · '+v.area);
 const tags=add(out,'div','','signals');
 for(const label of [v.icore&&'ICORE '+v.icore,v.ccf&&'CCF '+v.ccf,v.cs&&'CSRankings',v.jcr&&'JCR '+v.jcr[0][1],v.percent!=null&&'Percentile '+v.percent.toFixed(2)])
   if(label)add(tags,'span',label);
 if(!tags.childElementCount)add(tags,'small','No external listing in this snapshot.');
 if(!v.cal)add(out,'p',v.reason+'. '+(v.p?'Partial evidence is shown separately from the tier.':'No calibrated score is available.'));
 if(!v.p)return;
 const labels=[...(v.journal?['JCR percentile','JIF history']:['CSRankings','ICORE']),'CCF','Five-year h-index','Median citations','Lab participation','Repeat labs','Lab distribution'];
 const caps=[...(v.journal?[15,10]:[10,15]),10,20,20,15,5,5];
 const max=v.p.reduce((a,x,i)=>a+(x==null?0:caps[i]),0);
 const total=v.p.reduce((a,x)=>a+(x??0),0);
 const score=add(out,'div','','scoretop');
 add(score,'b',max===100?'Lens score':'Available subtotal');
 add(score,'strong',total.toFixed(2)+' / '+max);
 v.p.forEach((x,i)=>{
   const row=add(out,'div','', 'metric '+(i<3?'listings':i<5?'citations':'labs'));
   add(row,'span',labels[i]);
   const rail=add(row,'i','');
   if(x!=null)rail.style.setProperty('--pct',(x/caps[i]*100)+'%');
   add(row,'b',(x==null?'—':Number(x.toFixed(2)))+' / '+caps[i]);
 });
 if(max<100)add(out,'p','A dash marks missing evidence. '+(v.cal?'Possible range '+total.toFixed(2)+'–'+(total+100-max).toFixed(2)+' out of 100.':'The subtotal excludes missing components.'));
 if(v.den){
   const details=add(out,'details','');
   add(details,'summary','Frontier Labs · '+(100*v.hits/v.den).toFixed(2)+'%');
   add(details,'p',v.hits.toLocaleString('en-US')+' matching papers among '+v.den.toLocaleString('en-US')+' with usable affiliations. A paper can match multiple teams.');
   const labs=add(details,'div','','signals');
   for(const [lab,n] of Object.entries(v.labs).sort((a,b)=>b[1]-a[1]))add(labs,'span',lab+' · '+n);
 }else if(v.name==='JMLR')add(out,'p','JMLR has a separate sample of 200 articles and no venue-wide lab rate.');
}
function filter(preferred){
 const q=input.value.trim().toLowerCase();
 const list=venues.filter(v=>[v.name,v.title,v.area].some(x=>x?.toLowerCase().includes(q)));
 select.replaceChildren(...list.map(v=>new Option(v.name,v.name)));
 select.disabled=!list.length;
 const choice=list.find(v=>v.name===preferred)||list.find(v=>v.name.toLowerCase()===q);
 if(choice)select.value=choice.name;
 render();
}
input.oninput=()=>filter();
select.onchange=render;
for(const button of el('quick').children)button.onclick=()=>{input.value='';filter(button.textContent)};
const initial=new URLSearchParams(location.search).get('venue');
filter(venues.some(v=>v.name===initial)?initial:'ICLR');
