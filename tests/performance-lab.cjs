const {chromium}=require('playwright');
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({headless:true});
 try {
 const page=await browser.newPage({viewport:{width:1280,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.goto('http://127.0.0.1:8123/index.html',{waitUntil:'networkidle'});
 await page.locator('[data-console-profile="visual"]').click();
 assert.equal(await page.locator("#console-render").innerText(),"16");
 assert.equal(await page.locator("#ignite-console").getAttribute("data-active"),"visual");
 assert.match(await page.locator("#console-quality").innerText(),/Rich glow/);
 await page.locator('[data-console-profile="turbo"]').click();
 assert.equal(await page.locator("#console-render").innerText(),"4");
 await page.locator('#bench-input').fill('PVPSE frame benchmark (15s after 3s warmup)\nCurrent: 100.0 FPS, 50.0 1% low, p95 12.00ms, p99 20.00ms; view 10, cap 240, VSync false; 1920x1080\nTurbo: 150.0 FPS, 80.0 1% low, p95 9.00ms, p99 12.50ms; view 4, cap 240, VSync false; 1920x1080\nOther: 120.0 FPS, 65.0 1% low, p95 11.00ms, p99 15.00ms; view 8, cap 120, VSync false; 1920x1080');
 await page.locator('#bench-read').click();
 assert.equal(await page.locator('.bench-result').count(),3);
 assert.equal(await page.locator('.bench-bar-row').count(),6);
 assert.match(await page.locator('.bench-summary').innerText(),/Turbo.*80\.0 FPS/);
 assert.match(await page.locator('.bench-delta').innerText(),/\+50\.0% FPS.*\+60\.0% 1% low/);
 assert.equal(await page.locator('.bench-warning').count(),1);
 await page.locator('#bench-base').selectOption('1');
 assert.match(await page.locator('.bench-delta').innerText(),/-33\.3% FPS/);
 await page.locator('#bench-clear').click();
 assert.equal(await page.locator('.bench-result').count(),0);
 assert.equal(await page.locator('#bench-base').isDisabled(),true);
 await page.locator('#language').selectOption('nl');
 assert.match(await page.locator('.engine-banner h2').innerText(),/Minder rekenwerk/);
 await page.setViewportSize({width:390,height:844});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.goto('http://127.0.0.1:8123/downloads.html',{waitUntil:'networkidle'});
 assert.ok(await page.locator('a[href$="PVPSE-5.6.0.jar"]').count());
 assert.equal(await page.locator('[data-platform="win"] .platform-arch').innerText(),'x64 · EXE · 3.8.0');
 assert.equal(await page.locator('[data-platform="arm"] .platform-arch').innerText(),'Apple Silicon · ARM64 · 3.8.0');
 assert.equal(await page.locator('[data-platform="intel"] .platform-arch').innerText(),'Intel · x86_64 · 3.8.0');
 assert.equal(errors.length,0,errors.join('\n'));
 } finally {await browser.close();}
})().catch(err=>{console.error(err);process.exit(1);});
