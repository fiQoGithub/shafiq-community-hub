/* Community Hub analytics: only fixed campaign values; never form entries. */
(function(){
  'use strict';
  const root='/shafiq-community-hub/';
  const allowedPaths=new Set([root,root+'index.html',root+'gelang-patah.html',root+'property-matters.html',root+'professional-portfolio.html']);
  const allowedSources=new Set(['tiktok','whatsapp','facebook','instagram','referral']);
  const allowedMedia=new Set(['social','message']);
  const allowedEvents=new Set(['gelang_patah_interest_click','gelang_patah_itinerary_click','gelang_patah_email_draft','gelang_patah_copy_enquiry']);
  function cleanUrl(value){
    try{
      const u=new URL(value,location.origin);
      if(u.hostname!=='fiqogithub.github.io' || !allowedPaths.has(u.pathname)) return '';
      const q=new URLSearchParams();
      const source=(u.searchParams.get('utm_source')||'').toLowerCase();
      const medium=(u.searchParams.get('utm_medium')||'').toLowerCase();
      if(allowedSources.has(source))q.set('utm_source',source);
      if(allowedMedia.has(medium))q.set('utm_medium',medium);
      if(u.searchParams.get('utm_campaign')==='gelang-patah')q.set('utm_campaign','gelang-patah');
      return (u.pathname===root+'index.html'?root:u.pathname)+(q.size?'?'+q.toString():'');
    }catch(e){return '';}
  }
  window.communityAnalyticsBeforeSend=function(type,payload){
    if(type!=='event'||location.hostname!=='fiqogithub.github.io'||!allowedPaths.has(location.pathname))return false;
    if(payload.name&&!allowedEvents.has(payload.name))return false;
    const url=cleanUrl(payload.url||location.href);
    if(!url)return false;
    const clean={website:payload.website,hostname:'fiqogithub.github.io',url,title:document.title,language:payload.language,screen:payload.screen};
    try{if(payload.referrer){const ref=new URL(payload.referrer,location.origin);if(['http:','https:'].includes(ref.protocol))clean.referrer=ref.origin;}}catch(e){}
    if(payload.name)clean.name=payload.name;
    return clean;
  };
  window.communityTrack=function(name){
    if(!allowedEvents.has(name)||typeof window.umami?.track!=='function')return;
    try{Promise.resolve(window.umami.track(name)).catch(()=>{});}catch(e){}
  };
})();