/* Allowlisted channel labels, no tracking, storage, cookies or external calls. */
(function(){
'use strict';
const params=new URLSearchParams(location.search);
const sources=['tiktok','linkedin','whatsapp','facebook','instagram','referral'];
const campaigns=['gelang-patah','misi-makan','second-link','business-discovery'];
const source=sources.includes(params.get('utm_source'))?params.get('utm_source'):'';
const campaign=campaigns.includes(params.get('utm_campaign'))?params.get('utm_campaign'):'';
const label=source?'SOURCE-'+source.toUpperCase():'SOURCE-DIRECT';
const summary='Channel label: '+label+(campaign?' | Campaign: '+campaign:'')+' (URL label only; untagged/unknown = DIRECT)';
window.HubCampaign=Object.freeze({label,summary});
/* Carry only allowlisted attribution into internal enquiry/feedback destinations. */
for(const a of document.querySelectorAll('a[href]')){
 const u=new URL(a.getAttribute('href'),location.href);
 if(u.origin!==location.origin || !/\/(enquiry\.html|work-with-shafiq\.html|gelang-patah-makan\.html|index\.html|second-link-community\.html)$/.test(u.pathname))continue;
 if(source&&!u.searchParams.has('utm_source'))u.searchParams.set('utm_source',source);
 if(campaign&&!u.searchParams.has('utm_campaign'))u.searchParams.set('utm_campaign',campaign);
 if(source||campaign)a.href=u.href;
}
const form=document.getElementById('gp-choice-form');
if(!form)return;
const output=document.getElementById('gp-choice-output'),status=document.getElementById('gp-choice-status'),dish=document.getElementById('gp-choice-dish');
form.addEventListener('submit',async e=>{
 e.preventDefault();
 if(!form.reportValidity())return;
 const chosen=form.querySelector('input[name="makan-choice"]:checked');
 if(!chosen)return;
 const value='Misi Makan #1: '+chosen.value+(dish.value.trim()?' — try '+dish.value.trim()+'.':'.');
 output.value=value;output.hidden=false;
 try{
  if(!navigator.clipboard?.writeText)throw Error('Clipboard unavailable');
  await navigator.clipboard.writeText(value);
  status.textContent='Comment copied. Open TikTok and paste it in the comments to take part. No vote has been submitted here.';
 }catch{
  output.focus();output.select();
  status.textContent='Copy the prepared text below and paste it into TikTok comments. No vote has been submitted here.';
 }
});
})();
