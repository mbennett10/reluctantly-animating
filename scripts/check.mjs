import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
import {chromium} from 'playwright-core';
import axe from 'axe-core';

const origin = 'https://reluctantlyanimating.com/';
const live = process.argv.includes('--live');
const types = {'.jpg':'image/jpeg','.png':'image/png','.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.woff2':'font/woff2','.svg':'image/svg+xml'};
const server = createServer(async(req,res)=>{
  try {
    const path = new URL(req.url,origin).pathname;
    const file = 'dist' + (path === '/' ? '/index.html' : path);
    const body = await readFile(file);
    res.writeHead(200,{'Content-Type':types[extname(file)] || 'application/octet-stream'}).end(body);
  } catch { res.writeHead(404).end(); }
});
if (!live) await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const root = live ? origin : 'http://127.0.0.1:'+server.address().port+'/';
const browser = await chromium.launch({channel:'chrome'});
try {
  const page = await browser.newPage({reducedMotion:'reduce'});
  // Avoid recording test traffic or auditing third-party iframe content.
  await page.route('**/*',route=>route.request().url().startsWith(root)?route.continue():route.abort());
  await page.goto(root);
  const graph = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent())['@graph'];
  assert.deepEqual(graph.map(x=>x['@type']),['WebSite','Person','ProfilePage']);
  assert.equal(await page.locator('[property="og:image"]').getAttribute('content'),origin+'reluctantly-animating.jpg');
  assert.equal(await page.locator('[name="twitter:card"]').getAttribute('content'),'summary_large_image');
  const sitemap=await (await page.request.get(root+'sitemap.xml')).text();
  const sources = await page.locator('.slide img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));
  assert.equal(new Set(sources).size,5);
  for (const [i,path] of sources.entries()){
    const url = new URL(path,origin).href;
    assert.equal(graph[2].image[i].contentUrl,url);
    assert(sitemap.includes('<image:loc>'+url+'</image:loc>'));
  }
  for(const path of [...sources,'/apple-touch-icon.png','/reluctantly-animating.jpg']){
    const response=await page.request.get(new URL(path,root).href);
    assert(response.ok() && response.headers()['content-type'].startsWith('image/'),path);
  }
  await page.addScriptTag({content:axe.source});
  for(const width of [1440,768,390,320,844]){
    await page.setViewportSize({width,height:width===844 ? 390 : 900});
    await page.evaluate(()=>document.fonts.ready);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    for(const id of ['about','work']){
      await page.locator(`nav a[href="#${id}"]`).click();
      const header = await page.locator('header').boundingBox();
      const heading = await page.locator(`#${id} h2`).boundingBox();
      assert.equal(header.y,0);
      assert(heading.y>=header.height && heading.y<page.viewportSize().height);
    }
    await page.locator('.tile').first().click();
    const frame = page.locator('dialog .art-frame');
    assert(await frame.evaluate(el=>getComputedStyle(el,'::before').clipPath.startsWith('polygon')));
    const box = await frame.boundingBox();
    assert(box.y+box.height+12<=page.viewportSize().height);
    const close = page.getByRole('button',{name:'Close artwork'});
    const button = await close.boundingBox();
    assert(button.y>=0 && button.y+button.height<=box.y-10);
    const expectArtwork = async i => {
      assert.equal(await frame.locator('img').getAttribute('alt'),await page.locator('.tile img').nth(i).getAttribute('alt'));
      assert.equal(await page.locator('dialog .position').innerText(), `${i+1} / 4`);
    };
    await frame.locator('img').evaluate(img=>img.decode());
    if(!live) await page.screenshot({path:'/tmp/ra-dialog-'+width+'.png'});
    await page.locator('dialog .prev').click();
    await expectArtwork(3);
    await page.locator('dialog .next').click();
    await expectArtwork(0);
    await page.keyboard.press('ArrowRight');
    await expectArtwork(1);
    await page.keyboard.press('ArrowLeft');
    await expectArtwork(0);
    if(width===390){
      const touch=await page.context().newCDPSession(page);
      let swipeY=box.y+box.height/2;
      const swipe=async (delta) => {
        const point={x:width/2,y:swipeY};
        await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]});
        await touch.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...point,x:point.x+delta}]});
        await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
      };
      await swipe(-100);
      await expectArtwork(1);
      await swipe(100);
      await expectArtwork(0);
      await swipe(8);
      await expectArtwork(0);
      await close.click();
      await page.locator('.brand').click();
      const controls=await page.locator('.controls').boundingBox();
      swipeY=controls.y-110;
      await swipe(-100);
      assert.equal(await page.locator('#count').innerText(),'2 / 5');
      await swipe(100);
      assert.equal(await page.locator('#count').innerText(),'1 / 5');
      await swipe(8);
      assert.equal(await page.locator('#count').innerText(),'1 / 5');
      await expectArtwork(0);
      await touch.detach();
      await page.locator('.tile').first().click();
    }
    await close.click();
    assert(!await frame.isVisible());
    await page.locator('.tile').first().scrollIntoViewIfNeeded();
    await page.locator('.tile img').first().evaluate(img=>img.decode());
    if(!live) await page.screenshot({path:'/tmp/ra-'+width+'.png',fullPage:true});
    const back = page.getByRole('link',{name:'Back to top'});
    await back.click();
    assert.equal(await page.evaluate(()=>window.scrollY),0);
    assert.equal(await page.locator('#count').innerText(),'1 / 5');
    if(!live && width===320){
      await page.locator('.controls').screenshot({path:'/tmp/hero-count.png'});
      await page.locator('footer').screenshot({path:'/tmp/footer-link.png'});
    }
    const violations=await page.evaluate(async()=> (await window.axe.run(document,{iframes:false})).violations.map(v=>[v.id,v.nodes.map(n=>n.target)]));
    console.log(width,JSON.stringify(violations));
    if(violations.length) process.exitCode=1;
  }
  await page.getByRole('button',{name:'Next artwork'}).press('Enter');
  assert.equal(await page.locator('#count').innerText(),'2 / 5');
  await page.getByRole('button',{name:'Previous artwork'}).press('Enter');
  assert.equal(await page.locator('#count').innerText(),'1 / 5');
  for(const tile of await page.locator('.tile').all()){
    await tile.press('Enter');
    await page.locator('dialog[open] img').evaluate(img=>img.decode());
    assert.equal(await page.locator('dialog img').getAttribute('alt'),await tile.locator('img').getAttribute('alt'));
    await page.keyboard.press('Escape');
    assert(await tile.evaluate(el=>document.activeElement===el));
  }
  console.log('Metadata, images, carousel and keyboard checks complete.');
} finally { await browser.close(); server.close(); }
