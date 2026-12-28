/* Run with Playwright installed and the static repository served at port 8765. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.join(__dirname,'..');
function pages(dir=root) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.name.startsWith('.')||x.name==='node_modules'?[]:x.isDirectory()?pages(path.join(dir,x.name)):x.name.endsWith('.html')&&x.name!=='gelang-patah.html'?[path.relative(root,path.join(dir,x.name)).replaceAll('\\','/')]:[]); }
(async()=>{
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}: {})});
 const origin='http://127.0.0.1:8765/';
 try {
  for (const width of [1280,390,320]) {
   const context=await browser.newContext({viewport:{width,height:850},isMobile:width<500,hasTouch:width<500});
   for(const file of pages()) {
    const page=await context.newPage(), errors=[];
    page.on('pageerror', e=>errors.push(e.message));
    const response=await page.goto(origin+file,{waitUntil:'domcontentloaded'});
    assert.equal(response.status(),200,file);
    await page.locator('.hub-shell-header').waitFor();
    assert.equal(await page.locator('.hub-shell-header').count(),1,file);
    assert.equal(await page.locator('.hub-shell-footer').count(),1,file);
    const nav=await page.locator('.hub-shell-header').evaluate(el=>{const r=el.getBoundingClientRect();return {left:r.left,right:r.right,width:document.documentElement.clientWidth}});
    assert(nav.left>=-1 && nav.right<=nav.width+1,file+' header overflow '+JSON.stringify(nav));
    assert.deepEqual(errors,[],file+' JS errors');
    if(width===390&&file==='index.html'){
     await page.locator('.hub-more summary').click();
     assert(await page.locator('.hub-menu-links').isVisible());
     await page.locator('.hub-menu-links a[href="video-library.html"]').click();
     assert(page.url().endsWith('video-library.html'));
     await page.goto(origin+'index.html',{waitUntil:'domcontentloaded'});
     await page.locator('#gp-query').fill('nasi kerabu');
     await page.locator('#gp-search-form button[type="submit"]').click();
     assert((await page.locator('#gp-results').innerText()).includes('Usop Nasi Kerabu'));
     assert.equal(await page.locator('#gp-results .gp-food-card').count(),3);
     assert(await page.locator('#food-usop-nasi-kerabu a.gp-map-action').isVisible());
     assert(await page.locator('#food-usop-nasi-kerabu a').filter({hasText:'Watch the visit'}).isVisible());
     assert(await page.evaluate(()=>!!(document.getElementById('directory-results').compareDocumentPosition(document.getElementById('misi-makan-choice'))&Node.DOCUMENT_POSITION_FOLLOWING)));
     assert(await page.evaluate(()=>!!(document.getElementById('gp-search-form').compareDocumentPosition(document.getElementById('directory-results'))&Node.DOCUMENT_POSITION_FOLLOWING)));
     const save=page.locator('#food-usop-nasi-kerabu button[data-save-key]');await save.click();assert.equal(await save.getAttribute('aria-pressed'),'true');await save.click();assert.equal(await save.getAttribute('aria-pressed'),'false');
    }
    if(width===390&&(file==='index.html'||file==='gelang-patah-makan.html')){
     await page.goto(origin+file+'?utm_source=tiktok&utm_campaign=misi-makan#misi-makan-choice',{waitUntil:'domcontentloaded'});
     assert.equal(await page.locator('#gp-choice-form input[type=radio]').count(),3);
     await page.locator('#gp-choice-form input[value="Warung Pak Mus Kitchen"]').check();
     await page.locator('#gp-choice-dish').fill('nasi goreng');
     await page.locator('#gp-choice-form button[type=submit]').click();
     assert.equal(await page.locator('#gp-choice-output').inputValue(),'Misi Makan #1: Warung Pak Mus Kitchen — try nasi goreng.');
     await page.waitForFunction(()=>document.getElementById('gp-choice-status').textContent.includes('No vote has been submitted here'));
     const vendorSelector=file==='index.html'?'.gp-support-owner a[href*="type=business"]':'.gp-directory-links a[href*="type=business"]';
     const vendorHref=await page.locator(vendorSelector).getAttribute('href');
     assert.equal(new URL(vendorHref).searchParams.get('utm_source'),'tiktok');
     assert.equal(new URL(vendorHref).searchParams.get('utm_campaign'),'misi-makan');
     await page.goto(origin+file+'?utm_source=unapproved&utm_campaign=unapproved',{waitUntil:'domcontentloaded'});
     assert.equal(await page.evaluate(()=>window.HubCampaign.label),'SOURCE-DIRECT');
     assert(!((await page.evaluate(()=>window.HubCampaign.summary)).includes('unapproved')));
    }
    if(width===390&&file==='work-with-shafiq.html'){
     await page.goto(origin+file+'?utm_source=linkedin&utm_campaign=business-discovery#enquiry',{waitUntil:'domcontentloaded'});
     await page.waitForURL(/enquiry\.html/);
     assert.equal(new URL(page.url()).searchParams.get('type'),'business');
     assert.equal(new URL(page.url()).searchParams.get('utm_source'),'linkedin');
    }
    if(width===390&&file==='enquiry.html'){
     await page.goto(origin+file+'?type=business&utm_source=linkedin&utm_campaign=business-discovery',{waitUntil:'domcontentloaded'});
     assert.equal(await page.locator('#online-request').getAttribute('href'),'https://docs.google.com/forms/d/e/1FAIpQLSf4eNflkd7smzUkAboO-vVwEyNWW3pNK7eg8zMxCKWB8CAuVw/viewform');
     assert.match(await page.locator('#online-context').innerText(),/Business introduction/);
     await page.locator('#email-alternative summary').click();
     assert(await page.locator('#business').isVisible());
     for(const [id,value] of Object.entries({person:'Example owner',business:'Test business',offer:'Test offer',area:'Test area',contact:'test@example.invalid'}))await page.locator('#'+id).fill(value);
     await page.locator('#interest').selectOption({label:'Business collaboration'});
     await page.locator('#permission').check();
     await page.locator('#copy').click();
     const draft=await page.locator('#draft').inputValue();
     assert(draft.includes('Business enquiry [SOURCE-LINKEDIN]'));
     assert(draft.includes('Campaign: business-discovery'));
     assert(draft.includes('Reference: HUB-'));
     await page.goto(origin+file+'?type=feedback&method=email',{waitUntil:'domcontentloaded'});
     assert(await page.locator('#person').isDisabled());
     await page.locator('#message').fill('Fictional test feedback');
     await page.locator('#copy').click();
     assert((await page.locator('#draft').inputValue()).includes('Fictional test feedback'));
     assert(!(await page.locator('#draft').inputValue()).includes('Preferred contact:'));
     await page.goto(origin+'index.html?topic=cik-anuar&utm_source=tiktok#connect',{waitUntil:'domcontentloaded'});
     await page.waitForURL(/enquiry\.html/);
     assert.equal(new URL(page.url()).searchParams.get('service'),'massage');
     assert.match(await page.locator('#online-context').innerText(),/Mr Anwar/);
     assert.deepEqual(errors,[],file+' JS errors during enquiry flow');
    }
    if(width===390&&file==='second-link-community.html'){
     assert.equal(await page.locator('#monthly-time').innerText(),'66 h');
     assert.equal(await page.locator('#monthly-cost').innerText(),'RM 440.00');
     await page.locator('#daily-time').fill('2.5');
     await page.locator('#daily-cost').fill('12.5');
     await page.locator('#days').fill('20');
     await page.locator('#currency').selectOption('SGD');
     assert.equal(await page.locator('#monthly-time').innerText(),'50 h');
     assert.equal(await page.locator('#annual-cost').innerText(),'S$ 3,000.00');
     await page.locator('#daily-time').fill('25');
     assert(await page.locator('#error').isVisible());
     await page.locator('#example').click();
     assert.equal(await page.locator('#annual-time').innerText(),'792 h');
     const href=await page.getByRole('link',{name:'Optional anonymous survey'}).getAttribute('href');
     assert(href.startsWith('https://docs.google.com/forms/'));
    }
    const dims=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,viewport:document.documentElement.clientWidth}));
    // Historical content may have a wide table, so log full-page overflows for review.
    if(dims.scroll>dims.viewport+2) console.warn('PAGE WIDTH:',file,width,JSON.stringify(dims));
    await page.close();
   }
   await context.close();
  }
  console.log('PASS: desktop, 390px and 320px common shell; directory, viewer choice, attribution, online enquiry routing, legacy redirects, private email fallback and calculator smoke tests');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
