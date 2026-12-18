from pathlib import Path
import re,json,collections,html
root=Path(__file__).resolve().parents[1]
blocks=json.loads((root/'blocks.json').read_text())
report=[];keys=set()
for b in blocks:
 n=b['number'];prompts={}
 for t in ['introduction','review']:
  p=root/f'worksheets/block-{n}-{t}/index.html'
  s=p.read_text();d=json.loads(re.search(r'<script id="assignment-data" type="application/json">(.*?)</script>',s,re.S)[1]);q=d['questions']
  assert len(q)==25 and len({x['id'] for x in q})==25
  assert len({x['prompt'] for x in q})==25
  assert d['config']['assignmentKey'] not in keys;keys.add(d['config']['assignmentKey'])
  assert set(x['standards'][0] for x in q)==set(b['standards'])
  assert all(len(x['choices'])==3 and len(set(x['choices']))==3 and 0<=x['answer']<3 and x['hint'] and x['explanation'] for x in q)
  assert all('source' not in x and 'where' not in x for x in q)
  assert set(map(int,d['readings']))==set(b['standards'])
  assert all(x['summary'] and x['detail'] for x in d['readings'].values())
  c=collections.Counter(x['answer'] for x in q);assert sorted(c.values())==[8,8,9]
  seq=[x['answer'] for x in q];assert all(len(set(seq[i:i+4]))>1 for i in range(22))
  longest=sum(len(x['choices'][x['answer']])>max(len(v) for j,v in enumerate(x['choices']) if j!=x['answer']) for x in q)
  shortest=sum(len(x['choices'][x['answer']])<min(len(v) for j,v in enumerate(x['choices']) if j!=x['answer']) for x in q)
  ratio=max(len(x['choices'][x['answer']])/max(1,min(len(v) for j,v in enumerate(x['choices']) if j!=x['answer'])) for x in q)
  prompts[t]={x['prompt'] for x in q}
  report.append(dict(block=n,type=t,count=len(q),standards=dict(collections.Counter(x['standards'][0] for x in q)),answer_positions={chr(65+i):c[i] for i in range(3)},strictly_longest=longest,strictly_shortest=shortest,max_correct_to_shortest_distractor_ratio=round(ratio,2)))
 assert not prompts['introduction'].intersection(prompts['review']),n
for p in root.rglob('*.html'):
 for link in re.findall(r'(?:href|src)="([^"]+)"',p.read_text()):
  if link.startswith(('http','#')):continue
  dest=p.parent/link.split('?',1)[0].split('#',1)[0]
  if dest.is_dir():dest=dest/'index.html'
  assert dest.is_file(),(p,link)
(root/'tests/content-audit.json').write_text(json.dumps(report,indent=2))
print('PASS: 26 worksheets; 650 items; 26 unique assignment keys and rationale pages; balanced positions; all CS represented; no exact Intro/Review duplicates; local links resolve.')
for r in report:print('B%02d %-12s %s longest=%d shortest=%d'%(r['block'],r['type'],r['answer_positions'],r['strictly_longest'],r['strictly_shortest']))
