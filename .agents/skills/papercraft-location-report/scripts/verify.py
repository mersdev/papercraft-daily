from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,json
d=Path(sys.argv[1]).resolve()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/tmp/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 for width,height in [(1365,900),(390,844)]:
  p=b.new_page(viewport={'width':width,'height':height}); errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto('file://'+str(d/'report.html'),wait_until='domcontentloaded');p.wait_for_timeout(4500)
  print(width,'errors',errors,'markers',p.locator('.mapnum').count(),'tiles-loaded',p.locator('.leaflet-tile-loaded').count(),'font',p.evaluate("document.fonts.check('16px NotoSC')"),'overflow',p.evaluate('document.documentElement.scrollWidth>innerWidth'),flush=True)
  assert not errors and p.locator('.mapnum').count()>0 and p.evaluate('document.documentElement.scrollWidth<=innerWidth')
  p.screenshot(path=str(d/f'v2-{width}-top.png'))
  p.locator('#streetList button').last.click();p.wait_for_timeout(200);assert p.locator('#detail h2').is_visible()
  p.locator('#category').select_option('beauty');p.locator('#budget').select_option('5000');p.wait_for_timeout(250);print('filtered',p.locator('#count').inner_text(),flush=True)
  p.locator('#budget').select_option('Infinity');p.locator('#mode').select_option('beauty');p.locator('#rentInput').fill('10000');p.locator('#price').fill('100');p.locator('#cost').fill('50');p.locator('#days').fill('26');assert p.locator('#rentOnly').inner_text()=='8单/天'
  p.locator('#calculator').scroll_into_view_if_needed();p.screenshot(path=str(d/f'v2-{width}-calc.png'))
  p.locator('#checks input').first.check();assert p.locator('#checkCount').inner_text().startswith('1 /');p.reload(wait_until='domcontentloaded');assert p.locator('#checks input').first.is_checked();p.close()
 b.close()
