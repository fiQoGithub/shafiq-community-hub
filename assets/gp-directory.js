(function(){
'use strict';
const docs=window.GP_FOOD_DATA||[];
const el=id=>document.getElementById(id);
const root=el('gp-query');
if(!root)return;
const categories=['All food','Nasi kerabu','Nasi lemak','Breakfast & kopi','Main meals','Noodles & soup','Seafood','Dinner & street food','Desserts & kuih','Markets & producers'];
const aliases={
'nasi kerabu':['blue rice','kelantan rice'],'nasi lemak':['coconut rice'],'kopi':['coffee','cafe','kafe','breakfast','sarapan'],'breakfast':['sarapan','pagi','kopi'],'seafood':['makanan laut','ikan','udang','shellout'],'dessert':['desserts','pencuci mulut','sweets'],'noodles':['mee','mi','laksa','bihun'],'soup':['sup','soto'],'main meals':['lunch','makan tengahari','makan utama','nasi campur'],'dinner':['makan malam','street food','makanan jalanan'],'market':['pasar','pasar malam','markets'],'fried rice':['nasi goreng'],'chicken rice':['nasi ayam'],'porridge':['bubur'],'ice cream':['ais krim']
};
const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9\s]/g,' ').replace(/\s+/g,' ').trim();
const stop=new Set('where can i we to eat find looking for near in around at want some the a an is hungry going go get please me us food makan nak mahu cari mana kat dekat di sekitar kedai yang ada dengan gelang patah gp'.split(' '));
let category='All food',limit=6;
const statusRank={'Visited by Shafiq':0,'Community tip':1,'Visit attempted':2,'Still identifying':3};
function matching(r,q){
 const query=norm(q);
 if(!query)return true;
 const text=norm([r.name,r.dish,r.category,r.area,...(r.keywords||[])].join(' '));
 const dishField=norm([r.name,r.dish,r.category,...(r.keywords||[])].join(' '));
 for(const phrase of ['nasi kerabu','nasi lemak','ikan bakar','nasi kandar','mee bandung','ayam penyet','ayam bakar']){if(query.includes(phrase)&&!dishField.includes(phrase))return false;}
 const tokens=s=>s.split(' ').filter(t=>t&&!stop.has(t));
 const expanded=[text];
 for(const [key,values] of Object.entries(aliases)){
 const words=[key,...values].map(norm);
 if(words.some(w=>(' '+text+' ').includes(' '+w+' ')))expanded.push(...words);
 }
 const all=expanded.join(' ');
 const terms=tokens(query);
 return terms.length===0||terms.every(t=>all.includes(t));
}
function node(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function link(url,label,cls){let a=node('a',cls,label);a.href=url;return a;}
function card(r){
 const article=node('article','gp-food-card');article.id='food-'+r.id;
 const top=node('div','gp-food-meta');top.append(node('span','gp-food-category',r.category));
 const badge=node('span','gp-badge '+(r.status==='Visited by Shafiq'?'gp-visited':r.status==='Community tip'?'gp-tip':'gp-unconfirmed'),r.status);
 top.append(badge);article.append(top,node('h3','gp-food-name',r.name));
 if(r.dish!==r.name)article.append(node('p','gp-food-dish',r.dish));
 const area=node('p','gp-food-area','📍 '+r.area);article.append(area);if(r.source)article.append(node('p','gp-source-date',r.source));
 if(r.kind==='lead'){
 article.append(node('p','gp-food-note',r.note));return article;
 }
 const actions=node('div','gp-food-actions');
 if(r.mapUrl)actions.append(link(r.mapUrl,r.mapLabel||'Map search · check pin','gp-map-action'));
 else actions.append(node('span','gp-map-pending','Exact map pin to confirm'));
 for(const x of r.extras||[])actions.append(link(x.url,x.label,'gp-secondary-action'));
 article.append(actions);
 const details=node('details','gp-card-detail');details.append(node('summary','','Details & checks'));
 const body=node('div','gp-detail-body');body.append(node('p','gp-food-note',r.note));
 const facts=node('dl','gp-facts');
 for(const [t,v] of [['Hours',r.hours],['Price',r.price],['Halal status','Check with the business']]){facts.append(node('dt','',t),node('dd','',v));}
 body.append(facts);details.append(body);article.append(details);return article;
}
function update(){
 let q=root.value;
 const matches=docs.filter(r=>(category==='All food'||r.category===category||(r.additionalCategories||[]).includes(category))&&matching(r,q))
 .sort((a,b)=>(statusRank[a.status]??3)-(statusRank[b.status]??3)||Number(!!b.mapUrl)-Number(!!a.mapUrl));
 const named=matches.filter(r=>r.kind==='named'),leads=matches.filter(r=>r.kind==='lead');
 el('gp-results').replaceChildren(...named.slice(0,limit).map(card));
 el('gp-leads').replaceChildren(...leads.map(card));
 el('gp-lead-number').textContent='('+leads.length+')';
 el('gp-empty').hidden=!!named.length;el('gp-leads-empty').hidden=!!leads.length;
 el('gp-more').hidden=named.length<=limit;el('gp-more').textContent='Show '+Math.min(12,named.length-limit)+' more places';
 const totalNames=docs.filter(r=>r.kind==='named').length,totalLeads=docs.length-totalNames;
 el('gp-count').textContent=(q.trim()||category!=='All food')?named.length+' named match'+(named.length===1?'':'es')+' · '+leads.length+' discovery lead'+(leads.length===1?'':'s'):'Showing '+Math.min(limit,named.length)+' of '+totalNames+' named leads · '+totalLeads+' still to identify';
 el('gp-clear').hidden=!q.trim()&&category==='All food';
 document.querySelectorAll('#gp-categories .gp-chip').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.category===category)));
 if((q.trim()||category!=='All food')&&leads.length)el('gp-lead-panel').open=true;
 else if(!q.trim()&&category==='All food')el('gp-lead-panel').open=false;
}
function reset(){category='All food';root.value='';limit=6;update();root.focus();}
for(const cat of categories){
 const btn=node('button','gp-chip',cat);btn.type='button';btn.dataset.category=cat;btn.setAttribute('aria-pressed',String(cat===category));
 btn.addEventListener('click',()=>{category=cat;limit=6;update();});el('gp-categories').append(btn);
}
root.addEventListener('input',()=>{limit=6;update();});
el('gp-search-form').addEventListener('submit',e=>{e.preventDefault();limit=6;update();el('directory-results').scrollIntoView({block:'start'});});
el('gp-clear').addEventListener('click',reset);el('gp-empty-reset').addEventListener('click',reset);
el('gp-more').addEventListener('click',()=>{limit+=12;update();});
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
if(Speech){
 el('gp-voice').hidden=false;el('gp-voice-controls').hidden=false;
 el('gp-voice').addEventListener('click',()=>{
 const hint=el('gp-voice-hint');
 try{
  const recognition=new Speech();recognition.lang=el('gp-voice-lang').value;recognition.interimResults=false;recognition.maxAlternatives=1;
  recognition.onstart=()=>{hint.textContent='Listening… say your food, shop or neighbourhood.';el('gp-voice').disabled=true;};
  recognition.onresult=e=>{root.value=e.results[0][0].transcript;category='All food';limit=6;update();el('directory-results').scrollIntoView({block:'start'});};
  recognition.onerror=()=>{hint.textContent='Voice search unavailable right now. Type your search instead.';};
  recognition.onend=()=>{el('gp-voice').disabled=false;if(hint.textContent.startsWith('Listening'))hint.textContent='Type or tap the microphone to search again.';};
  recognition.start();
 }catch{hint.textContent='Voice search unavailable. Type your search instead.';el('gp-voice').disabled=false;}
 });
}
function setupBusiness(){
 const box=el('gp-biz-query');if(!box)return;
 const cards=[...document.querySelectorAll('.gp-business-card')],chips=[...document.querySelectorAll('#gp-biz-categories .gp-chip')];
 let selected='All',limit=4;
 const knownWords=new Set('where can i find near in around at want to the a an is going get please looking for search me us nak mahu cari mana kat dekat di sekitar kedai yang ada dengan gelang patah gp'.split(' '));
 function updateBiz(){
  const words=norm(box.value).split(' ').filter(t=>t&&!knownWords.has(t));
  const matches=cards.filter(card=>(selected==='All'||card.dataset.businessCategory===selected)&&words.every(t=>norm(card.textContent+' '+card.dataset.keywords+' '+card.dataset.businessCategory).includes(t)));
  cards.forEach(card=>card.hidden=!matches.slice(0,limit).includes(card));
  chips.forEach(chip=>chip.setAttribute('aria-pressed',String(chip.dataset.value===selected)));
  el('gp-biz-count').textContent='Showing '+Math.min(limit,matches.length)+' of '+matches.length+' matching business'+(matches.length===1?'':'es');
  el('gp-biz-more').hidden=matches.length<=limit;
  el('gp-biz-empty').hidden=matches.length!==0;
  el('gp-biz-reset').hidden=!box.value.trim()&&selected==='All';
 }
 box.addEventListener('input',()=>{limit=4;updateBiz();});
 el('gp-biz-form').addEventListener('submit',e=>{e.preventDefault();limit=4;updateBiz();el('gp-biz-results').scrollIntoView({block:'start'});});
 chips.forEach(c=>c.addEventListener('click',()=>{selected=c.dataset.value;limit=4;updateBiz();}));
 el('gp-biz-more').addEventListener('click',()=>{limit+=4;updateBiz();});
 el('gp-biz-reset').addEventListener('click',()=>{selected='All';limit=4;box.value='';updateBiz();box.focus();});
 function activateBusinessAnchor(){const hash=location.hash.slice(1);if(hash==='kampung-barber'||hash==='gp-group-2'){selected=hash==='kampung-barber'?'Barber':'All';limit=cards.length;updateBiz();}else if(hash==='gp-group-1'){selected='Shopping';limit=cards.length;updateBiz();}}
 updateBiz();activateBusinessAnchor();window.addEventListener('hashchange',activateBusinessAnchor);
}
setupBusiness();
function revealHash(){
 if(!location.hash)return;
 let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
 const target=document.getElementById(id);if(!target)return;
 let parent=target;
 while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}
 requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
update();revealHash();window.addEventListener('hashchange',revealHash);
document.querySelectorAll('.gp-menu a').forEach(a=>a.addEventListener('click',()=>{a.closest('details').open=false;}));
})();
