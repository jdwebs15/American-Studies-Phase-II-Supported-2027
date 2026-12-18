from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import threading,functools,json
root=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
http=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(root)))
threading.Thread(target=http.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{http.server_port}'
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox'])
 context=browser.new_context(viewport={'width':1366,'height':768},accept_downloads=True)
 # no live student submissions; stub API and collect payloads
 payloads=[]
 def route(r):
  if r.request.method=='POST':payloads.append(r.request.post_data);r.fulfill(status=200,body='{}')
  else:r.fulfill(status=200,body='{}')
 context.route('https://script.google.com/**',route)
 page=context.new_page();errs=[];page.on('pageerror',lambda e:errs.append(str(e)))
 page.goto(base+'/')
 assert page.locator('.block').count()==13 and page.locator('.rationale').count()==26
 assert page.locator('.primary').count()==26
 for n in range(1,14):
  for t in ('introduction','review'):
   page.goto(f'{base}/rationales/block-{n}-{t}.html')
   assert page.locator('h1').count()==1 and page.get_by_text('Learning expectations retained').count()==1
   page.goto(f'{base}/worksheets/block-{n}-{t}/')
   assert page.locator('#identity').is_visible()
   assert page.locator('#period option').count()==9
 print('PASS all 26 worksheet and rationale pages load',flush=True)
 for t in ('introduction','review'):
  page.goto(f'{base}/worksheets/block-1-{t}/')
  page.locator('#studentName').fill('Test Learner')
  page.locator('#period').select_option('3')
  page.locator('#email').fill('test@example.invalid')
  page.locator('button[type=submit]').click()
  assert page.locator('#readingText').is_visible()
  assert page.locator('.choice').count()==3
  first=page.locator('#prompt').inner_text()
  page.evaluate('''() => {const q=Q.find(q=>q.id===currentId);document.querySelector('[data-option="'+((q.answer+1)%3)+'"]').click()}''')
  assert page.locator('.choice:disabled').count()==3
  assert 'Not yet' in page.locator('#feedback').inner_text()
  assert not page.locator('#ticket').is_visible()
  page.reload()
  page.locator('button[type=submit]').click()
  assert page.locator('#prompt').inner_text()!=first
  assert 'First answers correct 0 / 1' in page.locator('#stats').inner_text()
  for i in range(24):
   page.evaluate('''() => {const q=Q.find(q=>q.id===currentId);document.querySelector('[data-option="'+q.answer+'"]').click();document.getElementById('next').click()}''')
  assert 'Correction round 1' in page.locator('#runStatus').inner_text()
  assert page.locator('#prompt').inner_text()==first
  page.evaluate('''() => {const q=Q.find(q=>q.id===currentId);document.querySelector('[data-option="'+q.answer+'"]').click();document.getElementById('next').click()}''')
  assert page.locator('#ticket').is_visible()
  ticket=page.locator('#ticket').inner_text()
  assert 'Test Learner' in ticket and '24 / 25' in ticket and '26' in ticket
  assert 'Assignment started' in ticket and 'Run completed' in ticket and 'Median first-response time' in ticket
  assert page.locator('.timing-table tbody tr').count()==25
  page.locator('#submitRecord').click()
  page.wait_for_timeout(300)
  assert payloads
  assert page.evaluate('''() => {const p=payload();return p.firstAttemptScore===24 && p.masteryScore===25 && p.attemptCount===26 && Object.keys(p.firstResponseTimestamps).length===25 && Object.keys(p.firstResponseSeconds).length===25 && p.completionResult==='completed'}''')
  with page.expect_download() as event:page.locator('#download').click()
  dl=event.value;assert dl.suggested_filename.endswith('-progress.json')
  page.reload();page.locator('button[type=submit]').click();assert page.locator('#ticket').is_visible()
  print(f'PASS {t}: wrong choice locks inputs, refresh retains first score, deferred retry, ticket, timing, local restoration, download and mock payload',flush=True)
 page.set_viewport_size({'width':390,'height':844});page.goto(base+'/')
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.goto(base+'/worksheets/block-1-review/');assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 page.locator('button[type=submit]').click();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
 assert not errs,errs
 print('PASS narrow viewport overflow and browser error checks; outbound reporting mocked, real audio not validated',flush=True)
 browser.close()
http.shutdown()
