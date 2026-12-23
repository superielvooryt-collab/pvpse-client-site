from playwright.sync_api import sync_playwright
from pathlib import Path
base=Path('.').resolve().as_uri()+'/'
with sync_playwright() as p:
 b=p.chromium.launch(args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1440,'height':900})
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 for f in ['index','features','support','changelog','launcher','downloads','community','profiles','terrain']:
  page.goto(base+f+'.html')
  assert page.locator('a[href="community.html"]').count()>0, f
  assert page.locator('body').evaluate('(el)=>el.scrollWidth <= innerWidth+1'), (f,page.evaluate('Array.from(document.querySelectorAll(\"*\")).filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,20).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])'))
  page.select_option('#language','nl')
  assert page.locator('html').get_attribute('lang')=='nl'
  page.select_option('#language','fr')
  assert page.locator('html').get_attribute('lang')=='fr'
 page.goto(base+'features.html')
 page.fill('#module-search','scrollzoom')
 assert page.locator('[data-category]:visible').count()==1
 page.fill('#module-search','')
 assert page.locator('[data-category]:visible').count()>5
 page.goto(base+'index.html')
 page.click('[data-console-profile="turbo"]')
 assert page.locator('#console-render').inner_text()=='4'
 assert page.locator('#console-sim').inner_text()=='5'
 assert page.locator('[data-console-profile="turbo"]').get_attribute('aria-pressed')=='true'
 page.click('[data-console-profile="competitive"]')
 assert page.locator('#console-render').inner_text()=='6'
 page.select_option('#overdrive-preset','Turbo')
 assert page.locator('#overdrive-distance').inner_text()=='4'
 assert page.locator('#overdrive-simulation').inner_text()=='5'
 page.select_option('#language','en')
 page.fill('#bench-input','PVPSE frame benchmark (15s after 3s warmup)\nCurrent: 100.0 FPS, 60.0 1% low, p95 15.00ms, p99 20.00ms; view 10, cap 120, VSync false; 1920x1080\nTurbo: 120.0 FPS, 80.0 1% low, p95 11.00ms, p99 16.00ms; view 4, cap 120, VSync false; 1920x1080')
 page.click('#bench-read')
 assert page.locator('.bench-result').count()==2
 assert '+20.0%' in page.locator('.bench-delta').inner_text()
 page.select_option('#bench-sort','fps')
 assert page.locator('.bench-result h3').first.inner_text().startswith('Turbo')
 page.set_input_files('#bench-file',{'name':'report.txt','mimeType':'text/plain','buffer':b'PVPSE frame benchmark\nCurrent: 80.0 FPS, 50.0 1% low, p95 18.00ms, p99 24.00ms; view 10, cap 120, VSync false; 1920x1080'})
 page.wait_for_function('document.querySelectorAll(".bench-result").length===1')
 assert '80.0 FPS' in page.locator('.bench-result').inner_text()
 page.click('#bench-clear')
 assert page.locator('.bench-result').count()==0
 page.fill('#bench-input','not a benchmark')
 page.click('#bench-read')
 assert 'Invalid' in page.locator('#bench-status').inner_text()
 page.goto(base+'launcher.html')
 page.click('[data-demo-tab="performance"]')
 assert page.locator('#demo-performance').is_visible()
 page.select_option('#demo-profile','Visual')
 assert page.locator('#p-render').inner_text()=='16'
 assert page.locator('#p-sync').inner_text()=='OFF'
 page.click('[data-demo-tab="home"]')
 page.click('#demo-play')
 assert page.locator('#demo-account').is_visible()
 page.select_option('[data-platform-picker]','arm')
 assert page.locator('[data-platform="arm"]').is_visible() and not page.locator('[data-platform="intel"]').is_visible()
 page.goto(base+'downloads.html')
 page.select_option('[data-platform-picker]','linux')
 assert page.locator('[data-platform="linux"]').is_visible()
 assert '51367999009/artifacts/17677920610' in page.locator('[data-platform="arm"] a').get_attribute('href')
 page.click('.integrity summary')
 page.set_input_files('#jar-check',{'name':'incorrect.jar','mimeType':'application/java-archive','buffer':b'not PVPSE'})
 page.wait_for_function('document.querySelector("#jar-result").dataset.state === "error"')
 assert 'Mismatch' in page.locator('#jar-result').inner_text()
 page.goto(base+'terrain.html')
 page.click('#terrain-in')
 assert page.locator('#terrain-range').inner_text()=='85 m'
 page.click('#terrain-rotate')
 assert page.locator('#terrain-heading').inner_text()=='45°'
 page.select_option('#terrain-category','Portal')
 assert page.locator('#terrain-count').inner_text()=='1'
 before=page.locator('#ember-tip').inner_text()
 page.click('#ember-next')
 assert page.locator('#ember-tip').inner_text()!=before
 page.goto(base+'profiles.html')
 page.select_option('#language','en')
 page.select_option('#profile-preset','Visual')
 assert page.locator('#profile-chart .profile-chart-row').last.locator('strong').all_text_contents()==['OFF','OFF']
 page.select_option('#profile-preset','Turbo')
 page.select_option('#profile-ram','6')
 page.fill('#profile-name','Mac Turbo')
 page.click('#profile-generate')
 import json
 config=json.loads(page.locator('#profile-code').input_value())
 assert config=={'format':'pvpse-profile','version':1,'name':'Mac Turbo','prefs':{'profile':'Turbo','ram':6,'sound':False,'motion':True}}
 page.click('#profile-reset')
 page.fill('#profile-code',json.dumps(config))
 page.click('#profile-import')
 assert page.locator('#profile-preset').input_value()=='Turbo'
 assert page.locator('#profile-ram').input_value()=='6'
 config['prefs']['ram']=99
 page.fill('#profile-code',json.dumps(config))
 page.click('#profile-import')
 assert page.locator('#profile-ram').input_value()=='6'
 assert 'Invalid' in page.locator('#profile-result').inner_text()
 page.goto(base+'community.html')
 page.select_option('#language','en')
 page.click('[data-studio-preset="frost"]')
 assert page.locator('#studio-color').input_value()=='#78d9ff'
 page.click('#studio-export')
 code=page.locator('#studio-code').input_value()
 page.click('[data-studio-preset="minimal"]')
 assert not page.locator('[data-widget="armor"]').is_visible()
 page.fill('#studio-code',code)
 page.click('#studio-import')
 assert page.locator('[data-widget="armor"]').is_visible()
 page.fill('#studio-code','{"version":1}')
 page.click('#studio-import')
 assert 'Invalid' in page.locator('#studio-result').inner_text()
 widget=page.locator('[data-widget="fps"]')
 old=widget.evaluate('(e)=>e.style.left')
 widget.scroll_into_view_if_needed()
 r=widget.bounding_box()
 page.mouse.move(r['x']+r['width']/2,r['y']+r['height']/2);page.mouse.down();page.mouse.move(r['x']+r['width']/2+70,r['y']+r['height']/2+30,steps=8);page.mouse.up()
 assert widget.evaluate('(e)=>e.style.left')!=old
 page.focus('#studio-stage')
 page.keyboard.down('w')
 assert page.locator('[data-key="w"]').evaluate('(e)=>e.classList.contains("pressed")')
 page.keyboard.up('w')
 page.click('#studio-save')
 page.reload()
 assert page.locator('#studio-color').input_value()=='#78d9ff'
 page.set_viewport_size({'width':390,'height':844})
 for f in ['index','launcher','downloads','community','features','profiles','terrain']:
  page.goto(base+f+'.html')
  assert page.locator('body').evaluate('(el)=>el.scrollWidth <= innerWidth+1'), (f+' mobile overflow',page.evaluate('Array.from(document.querySelectorAll(\"*\")).filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,20).map(e=>[e.tagName,e.className,e.getBoundingClientRect().right])'))
 page.emulate_media(reduced_motion='reduce')
 page.wait_for_function('document.documentElement.classList.contains("motion-quiet")')
 assert page.locator('html').evaluate('(e)=>e.classList.contains("motion-quiet")')
 assert not errors,errors
 print('PASS: navigation, 3 languages, desktop/mobile layout, launcher interactions, downloads, HUD drag, keystrokes, presets, validation, local save, reduced motion; no JS exceptions')
 b.close()

