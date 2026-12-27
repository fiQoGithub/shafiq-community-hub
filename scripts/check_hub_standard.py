"""Check the invariant public shell and local HTML navigation without dependencies."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import posixpath
import sys
ROOT = Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.path=path; self.ids=set(); self.links=[]; self.head=0; self.foot=0; self.standard=False; self.body=False
        self.feed(path.read_text(encoding='utf-8'))
    def handle_starttag(self, tag, attrs):
        a=dict(attrs); c=a.get('class','').split()
        if a.get('id'): self.ids.add(a['id'])
        if tag=='body': self.body='hub-standard' in c
        if tag=='header' and 'hub-shell-header' in c: self.head+=1
        if tag=='footer' and 'hub-shell-footer' in c: self.foot+=1
        if tag=='link' and 'assets/hub-standard.css' in a.get('href',''): self.standard=True
        for k in ('href','src'):
            if a.get(k): self.links.append(a[k])
pages={str(p.relative_to(ROOT)):Page(p) for p in ROOT.rglob('*.html') if not any(part.startswith('.') for part in p.relative_to(ROOT).parts)}
fail=[]
for name,page in pages.items():
    if name!='gelang-patah.html' and not(page.body and page.head==1 and page.foot==1 and page.standard):
        fail.append(f'{name}: shared shell missing or duplicated')
    for link in page.links:
        u=urlsplit(link)
        if u.scheme or u.netloc: continue
        if not u.path: target=name
        else:
            target=posixpath.normpath(posixpath.join(posixpath.dirname(name),unquote(u.path)))
            if target=='.': target='index.html'
            elif u.path.endswith('/'): target=posixpath.join(target,'index.html')
        if target.startswith('../'): continue
        if not (ROOT/target).exists(): fail.append(f'{name}: missing {link}')
        elif target in pages and u.fragment and unquote(u.fragment) not in pages[target].ids:
            fail.append(f'{name}: missing anchor {link}')
if fail:
    print('\n'.join(sorted(set(fail))))
    sys.exit(1)
print(f'PASS: {len(pages)} HTML files, common shell and local links.')
