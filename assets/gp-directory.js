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
let category='All food',limit=6,selectedPlace=null;
const params=new URLSearchParams(location.search||'');
const statusRank={'Visited by Shafiq':0,'Community tip':1,'Visit attempted':2,'Still identifying':3};
const mapRank=r=>r.mapUrl?(r.mapLabel?.includes('search')?1:0):2;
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

const savedStorageKey='explore-gelang-patah-saved-v1';
const savedPlaces=new Map();let canPersist=true;
try{
 const raw=JSON.parse(window.localStorage.getItem(savedStorageKey)||'[]');
 if(Array.isArray(raw))for(const item of raw.slice(0,250)){if(item&&/^(food|business):[a-z0-9-]{1,150}$/.test(item.key)&&typeof item.name==='string')savedPlaces.set(item.key,item.name.slice(0,160));}
}catch{canPersist=false;}
const canonical=()=>new URL('./',location.href);
function placeLink(key){
 const url=canonical();const [type,id]=key.split(':');
 if(type==='food'){url.searchParams.set('place',id);url.hash='food-'+id;}
 else{url.searchParams.set('business',id);url.hash='business-directory';}
 return url.href;
}
function searchLink(){
 if(selectedPlace)return placeLink('food:'+selectedPlace);
 const url=canonical();if(root.value.trim())url.searchParams.set('q',root.value.trim().slice(0,160));
 if(category!=='All food')url.searchParams.set('category',category);
 url.hash='directory-results';return url.href;
}
function announce(msg){const status=el('gp-action-status');if(status)status.textContent=msg;}
function persistSaved(){
 try{window.localStorage.setItem(savedStorageKey,JSON.stringify([...savedPlaces].map(([key,name])=>({key,name}))));canPersist=true;}
 catch{canPersist=false;}
}
function refreshSavedButtons(){
 for(const btn of document.querySelectorAll('[data-save-key]')){
  const isSaved=savedPlaces.has(btn.dataset.saveKey);
  btn.setAttribute('aria-pressed',String(isSaved));btn.textContent=isSaved?'✓ Saved':'Save';
  btn.setAttribute('aria-label',(isSaved?'Remove saved place: ':'Save place: ')+btn.dataset.saveName);
 }
}
function renderSaved(){
 const list=el('gp-saved-list');if(!list)return;
 const count=savedPlaces.size;el('gp-saved-count').textContent='('+count+')';el('gp-saved-nav-count').textContent='('+count+')';
 el('gp-saved-empty').hidden=count>0;el('gp-saved-clear').hidden=count===0;
 const rows=[];
 for(const [key,name] of savedPlaces){
  const li=node('li','');li.append(link(placeLink(key),name,'gp-saved-link'));
  const remove=node('button','gp-text-btn','Remove');remove.type='button';remove.setAttribute('aria-label','Remove '+name);remove.addEventListener('click',()=>{savedPlaces.delete(key);persistSaved();renderSaved();announce('Removed '+name+' from saved places.');});li.append(remove);rows.push(li);
 }
 list.replaceChildren(...rows);refreshSavedButtons();
}
function toggleSaved(key,name){
 const adding=!savedPlaces.has(key);
 if(adding){if(savedPlaces.size>=250){announce('Your saved list is full. Remove a place before adding another.');return;}savedPlaces.set(key,name);}
 else savedPlaces.delete(key);
 persistSaved();renderSaved();announce(adding?('Saved '+name+(canPersist?' on this browser.':' for this visit only; browser storage is unavailable.')):'Removed '+name+' from saved places.');
}
async function clipboardCopy(value){
 try{if(!navigator.clipboard||!navigator.clipboard.writeText)return false;await navigator.clipboard.writeText(value);return true;}catch{return false;}
}
function revealShareFallback(url){
 const field=el('gp-share-url'),panel=el('gp-share-fallback');if(!field||!panel)return;
 panel.hidden=false;field.value=url;panel.scrollIntoView({block:'center'});field.focus();field.select();announce('Copy the selected link to share it.');
}
async function shareLink(title,url,btn){
 if(typeof navigator.share==='function'){
  try{await navigator.share({title:title+' | Explore Gelang Patah',url});announce('Share opened.');return;}
  catch(e){if(e&&e.name==='AbortError'){announce('Sharing cancelled.');return;}}
 }
 if(await clipboardCopy(url)){announce('Link copied. Paste it wherever you want to share.');if(btn){const label=btn.textContent;btn.textContent='✓ Copied';window.setTimeout(()=>{btn.textContent=label;},1800);}return;}
 revealShareFallback(url);
}
function placeTools(key,name){
 const tools=node('div','gp-card-tools');
 const save=node('button','gp-text-btn',savedPlaces.has(key)?'✓ Saved':'Save');save.type='button';save.dataset.saveKey=key;save.dataset.saveName=name;save.setAttribute('aria-pressed',String(savedPlaces.has(key)));save.setAttribute('aria-label',(savedPlaces.has(key)?'Remove saved place: ':'Save place: ')+name);save.addEventListener('click',()=>toggleSaved(key,name));
 const share=node('button','gp-text-btn','Share');share.type='button';share.setAttribute('aria-label','Share place: '+name);share.addEventListener('click',()=>shareLink(name,placeLink(key),share));tools.append(save,share);return tools;
}
function setupVisitorTools(){
 el('gp-saved-clear').addEventListener('click',()=>{if(!window.confirm('Clear all saved places on this browser?'))return;savedPlaces.clear();persistSaved();renderSaved();announce('Saved places cleared.');});
 el('gp-share-close').addEventListener('click',()=>{el('gp-share-fallback').hidden=true;});
 el('gp-share-search').addEventListener('click',()=>shareLink('Gelang Patah food search',searchLink(),el('gp-share-search')));
 const form=el('gp-feedback-form');if(!form)return;
 const status=el('gp-feedback-status'),fallback=el('gp-feedback-fallback');
 function draft(){
  const type=el('gp-feedback-type').value,place=el('gp-feedback-place').value.trim(),message=el('gp-feedback-text').value.trim();
  if(!message){status.textContent='Please enter a message first.';el('gp-feedback-text').focus();return null;}
  return {subject:'Explore Gelang Patah feedback ['+(window.HubCampaign?.label||'SOURCE-DIRECT')+']: '+type,body:['Hi Shafiq,','',type,place?'Place: '+place:'',message,'','Sent from the Explore Gelang Patah guide.',window.HubCampaign?.summary||'Channel label: SOURCE-DIRECT (untagged/unknown)'].filter((x,i)=>x||i===1||i===5).join('\n')};
 }
 form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const d=draft();if(!d)return;status.textContent='Your email draft should open. Review and send it yourself. Nothing has been sent by this website.';window.location.href='mailto:mohamed.shafiq@gmail.com?subject='+encodeURIComponent(d.subject)+'&body='+encodeURIComponent(d.body);});
 el('gp-feedback-copy').addEventListener('click',async()=>{if(!form.reportValidity())return;const d=draft();if(!d)return;const value='To: mohamed.shafiq@gmail.com\nSubject: '+d.subject+'\n\n'+d.body;
 if(await clipboardCopy(value)){status.textContent='Feedback draft copied. Paste it into your email app and send it yourself.';fallback.hidden=true;}
 else{fallback.value=value;fallback.hidden=false;fallback.focus();fallback.select();status.textContent='Select and copy this draft, then send it in your email app.';}
 });
}
function card(r){
 const article=node('article','gp-food-card');article.id='food-'+r.id;
 const top=node('div','gp-food-meta');top.append(node('span','gp-food-category',r.category));
 const badge=node('span','gp-badge '+(r.status==='Visited by Shafiq'?'gp-visited':r.status==='Community tip'?'gp-tip':'gp-unconfirmed'),r.status);
 top.append(badge);article.append(top,node('h3','gp-food-name',r.name));
 if(r.dish!==r.name)article.append(node('p','gp-food-dish',r.dish));
 const area=node('p','gp-food-area','📍 '+r.area);article.append(area);
 if(r.kind==='lead'){
 article.append(node('p','gp-food-note',r.note));return article;
 }
 const actions=node('div','gp-food-actions');
 if(r.mapUrl)actions.append(link(r.mapUrl,r.mapLabel?.includes('search')?'Find on map · check pin':'Open map','gp-map-action'));
 else actions.append(node('span','gp-map-pending','Exact map pin to confirm'));
 const extras=r.extras||[];const video=extras.find(x=>x.label.includes('TikTok visit'));if(video)actions.append(link(video.url,'Watch the visit','gp-secondary-action'));
 article.append(actions);
 const hours=r.hours&&!['Confirm before visiting','Unknown','Confirm events and availability'].includes(r.hours);const price=r.price&&r.price!=='Not confirmed';if(hours||price){const quick=node('div','gp-quick-facts');if(hours)quick.append(node('p','','Hours: '+r.hours));if(price)quick.append(node('p','','Price: '+r.price));article.append(quick);}
 const details=node('details','gp-card-detail');details.append(node('summary','','More details & source'));
 const body=node('div','gp-detail-body');body.append(node('p','gp-food-note',r.note));if(r.source)body.append(node('p','gp-source-date',r.source));for(const x of extras.filter(x=>x!==video))body.append(link(x.url,x.label==='Video-linked listing preview'?'View full listing':x.label,'gp-secondary-action'));
 const facts=node('dl','gp-facts');
 for(const [t,v] of [['Hours',r.hours],['Price',r.price],['Halal status','Check with the business']]){facts.append(node('dt','',t),node('dd','',v));}
 body.append(facts);details.append(body);article.append(details,placeTools('food:'+r.id,r.name));return article;
}
function update(){
 let q=root.value;
 const matches=docs.filter(r=>selectedPlace?r.id===selectedPlace:(category==='All food'||r.category===category||(r.additionalCategories||[]).includes(category))&&matching(r,q))
 .sort((a,b)=>Number(!a.mapUrl)-Number(!b.mapUrl)||(statusRank[a.status]??3)-(statusRank[b.status]??3)||mapRank(a)-mapRank(b));
 const named=matches.filter(r=>r.kind==='named'),leads=matches.filter(r=>r.kind==='lead');
 el('gp-results').replaceChildren(...named.slice(0,limit).map(card));
 el('gp-leads').replaceChildren(...leads.map(card));
 el('gp-lead-number').textContent='('+leads.length+')';
 el('gp-empty').hidden=!!named.length;el('gp-leads-empty').hidden=!!leads.length;
 el('gp-more').hidden=named.length<=limit;el('gp-more').textContent='Show '+Math.min(12,named.length-limit)+' more places';
 const totalNames=docs.filter(r=>r.kind==='named').length,totalLeads=docs.length-totalNames;
 el('gp-count').textContent=(q.trim()||category!=='All food')?named.length+' place'+(named.length===1?'':'s')+' found'+(leads.length?' · '+leads.length+' tips to confirm':''):'Showing '+Math.min(limit,named.length)+' of '+totalNames+' listed places';
 el('gp-clear').hidden=!q.trim()&&category==='All food';el('gp-share-search').hidden=el('gp-clear').hidden;
 document.querySelectorAll('#gp-categories .gp-chip').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.category===category)));
 if((q.trim()||category!=='All food')&&leads.length)el('gp-lead-panel').open=true;
 else if(!q.trim()&&category==='All food')el('gp-lead-panel').open=false;
}
function reset(){category='All food';selectedPlace=null;root.value='';limit=6;update();root.focus();}
for(const cat of categories){
 const btn=node('button','gp-chip',cat);btn.type='button';btn.dataset.category=cat;btn.setAttribute('aria-pressed',String(cat===category));
 btn.addEventListener('click',()=>{category=cat;selectedPlace=null;limit=6;update();});el('gp-categories').append(btn);
}
root.addEventListener('input',()=>{selectedPlace=null;category='All food';limit=6;update();});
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
  recognition.onresult=e=>{root.value=e.results[0][0].transcript;category='All food';selectedPlace=null;limit=6;update();el('directory-results').scrollIntoView({block:'start'});};
  recognition.onerror=()=>{hint.textContent='Voice search unavailable right now. Type your search instead.';};
  recognition.onend=()=>{el('gp-voice').disabled=false;if(hint.textContent.startsWith('Listening'))hint.textContent='Type or tap the microphone to search again.';};
  recognition.start();
 }catch{hint.textContent='Voice search unavailable. Type your search instead.';el('gp-voice').disabled=false;}
 });
}
function setupBusiness(){
 const box=el('gp-biz-query');if(!box)return;
 const cards=[...document.querySelectorAll('.gp-business-card')],chips=[...document.querySelectorAll('#gp-biz-categories .gp-chip')];
 let selected='All',limit=4,selectedBusiness=null;
 for(const card of cards){const heading=card.querySelector('.gp-food-name');const name=heading?.textContent?.trim()||'Local business';const id=norm(name).replace(/\s+/g,'-');card.dataset.businessId=id;const map=card.querySelector('a[href*="google.com/maps"]');if(map)map.classList.add('gp-map-action');card.append(placeTools('business:'+id,name));}
 const found=cards.find(c=>c.dataset.businessId===params.get('business'));if(found){selectedBusiness=found.dataset.businessId;box.value=found.querySelector('.gp-food-name').textContent.trim();}
 const knownWords=new Set('where can i find near in around at want to the a an is going get please looking for search me us nak mahu cari mana kat dekat di sekitar kedai yang ada dengan gelang patah gp'.split(' '));
 function updateBiz(){
  const words=norm(box.value).split(' ').filter(t=>t&&!knownWords.has(t));
  const matches=cards.filter(card=>selectedBusiness?card.dataset.businessId===selectedBusiness:(selected==='All'||card.dataset.businessCategory===selected)&&words.every(t=>norm(card.textContent+' '+card.dataset.keywords+' '+card.dataset.businessCategory).includes(t)));
  cards.forEach(card=>card.hidden=!matches.slice(0,limit).includes(card));
  chips.forEach(chip=>chip.setAttribute('aria-pressed',String(chip.dataset.value===selected)));
  el('gp-biz-count').textContent='Showing '+Math.min(limit,matches.length)+' of '+matches.length+' matching business'+(matches.length===1?'':'es');
  el('gp-biz-more').hidden=matches.length<=limit;
  el('gp-biz-empty').hidden=matches.length!==0;
  el('gp-biz-reset').hidden=!box.value.trim()&&selected==='All';
 }
 box.addEventListener('input',()=>{selectedBusiness=null;limit=4;updateBiz();});
 el('gp-biz-form').addEventListener('submit',e=>{e.preventDefault();limit=4;updateBiz();el('gp-biz-results').scrollIntoView({block:'start'});});
 chips.forEach(c=>c.addEventListener('click',()=>{selected=c.dataset.value;selectedBusiness=null;limit=4;updateBiz();}));
 el('gp-biz-more').addEventListener('click',()=>{limit+=4;updateBiz();});
 el('gp-biz-reset').addEventListener('click',()=>{selected='All';selectedBusiness=null;limit=4;box.value='';updateBiz();box.focus();});
 function activateBusinessAnchor(){const hash=location.hash.slice(1);if(hash==='kampung-barber'||hash==='gp-group-2'){selected=hash==='kampung-barber'?'Barber':'All';limit=cards.length;updateBiz();}else if(hash==='gp-group-1'){selected='Shopping';limit=cards.length;updateBiz();}}
 updateBiz();activateBusinessAnchor();window.addEventListener('hashchange',activateBusinessAnchor);
}
setupBusiness();setupVisitorTools();
function revealHash(){
 if(!location.hash)return;
 let id;try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
 const target=document.getElementById(id);if(!target)return;
 let parent=target;
 while(parent){if(parent.tagName==='DETAILS')parent.open=true;parent=parent.parentElement;}
 requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
}
const initialPlace=docs.find(r=>r.kind==='named'&&r.id===params.get('place'));
if(initialPlace){selectedPlace=initialPlace.id;root.value=initialPlace.name;}
else{root.value=(params.get('q')||'').slice(0,160);const initialCategory=params.get('category');if(categories.includes(initialCategory))category=initialCategory;}
update();renderSaved();revealHash();window.addEventListener('hashchange',revealHash);
document.querySelectorAll('.gp-menu a').forEach(a=>a.addEventListener('click',()=>{a.closest('details').open=false;}));
})();
