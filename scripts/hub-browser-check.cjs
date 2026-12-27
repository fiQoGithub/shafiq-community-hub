/* Run with Playwright installed and the static repository served at port 8765. */
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root=path.join(__dirname,'..');
function pages(dir=root) { return fs.readdirSync(dir,{withFileTypes:true}).flatMap(x=>x.name.startsWith('.')||x.name==='node_modules'?[]:x.isDirectory()?pages(path.join(dir,x.name)):x.name.endsWith('.html')&&x.name!=='gelang-patah.html'?[path.relative(root,path.join(dir,x.name)).replaceAll('\\','/')]:[]); }
(async()=>{
 const browser=await chromium.launch({headless:true});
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
  console.log('PASS: desktop, 390px and 320px common shell; directory and calculator smoke tests');
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
