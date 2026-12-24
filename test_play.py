from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('CHROME_PATH','/tmp/chromium'),args=['--no-sandbox'])
 for src in ['index.html','Reflex-Arena.html']:
  t=b.new_page(viewport={'width':1280,'height':720},offline=True,has_touch=True)
  err=[];t.on('pageerror',lambda e:err.append(str(e)))
  t.clock.install(time=1700000000000);t.goto(Path(src).resolve().as_uri());t.evaluate('document.fonts.ready');t.clock.pause_at(1700000010000)
  js=t.evaluate;tick=t.clock.fast_forward
  t.screenshot(path='/tmp/rmenu.png')
  t.click('#card');t.select_option('#pick','0');t.click('#apply');t.click('#duel')
  tick(3050)
  for j in range(2):
   for i in range(20):
    assert js('idx')==i
    tick(260)
    if not js('deck[idx].trap'):
     if j==0:t.keyboard.press(js('keys[deck[idx].lane]'))
     else:t.locator('.pad.on').tap()
    tick(740)
   assert js('phase')=='finish' and js('log.length')==20 and js('miss')==0
   if not j:t.click('#again');tick(3050)
  assert js('score===first.score')
  t.click('#review');t.screenshot(path='/tmp/rreview.png');t.click('#close');t.click('#back')
  t.set_viewport_size({'width':390,'height':844});t.tap('#start');tick(3050);t.keyboard.press('D');assert js('miss')==1
  tick(3000);t.locator('.trap').tap();assert js('log[3].kind')=='Trap';t.screenshot(path='/tmp/rphone.png');t.keyboard.press('Escape')
  assert js('phase')=='menu' and js('document.body.scrollWidth')==390 and not err,err
  print(src,'passed');t.close()
