from pathlib import Path
from playwright.sync_api import sync_playwright
s=Path("index.html").read_text()
for f in ['app.js','comparison.js','charts.js']:
 s=s.replace(f'<script src="{f}"></script>','<script>'+Path(f).read_text()+'</script>')
file=Path('demo.html')
file.write_text(s)
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 for x in (390,1440):
  p=b.new_page(viewport={'width':x,'height':900})
  p.set_default_timeout(1800)
  p.on('pageerror',lambda e:print(e))
  p.goto(file.resolve().as_uri())
  p.screenshot(path=f'/tmp/{x}.png')
  print(x,p.evaluate('document.body.scrollWidth'),p.locator('.tower').evaluate_all('els=>els.map(e=>e.clientHeight)'))
  assert p.evaluate('document.body.scrollWidth<=innerWidth')
  h=p.locator('.tower').evaluate_all('els=>els.map(e=>e.clientHeight)')
  assert h[0]>h[1]>h[2]>0
  p.locator('input').fill('건국대')
  p.locator('#matches button').first.click()
  p.locator('#logo').click()
  p.locator('.copy button').click()
  p.locator('input[type=range]').press('ArrowRight')
  print(p.locator('#amount').inner_text())
  p.locator('#logo').click()
  p.locator('.quiz button').click()
  p.get_by_text('고려대',exact=True).click()
  assert '정답' in p.locator('main').inner_text()
  p.locator('#logo').click()
  p.locator('.tabs button').nth(1).click()
  assert p.locator('.choices button:visible').count()==3
