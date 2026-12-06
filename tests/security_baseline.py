import pathlib, re, subprocess, sys
root = pathlib.Path('.')
errors = []
def fail(path, rule):
    errors.append(f'{path}: {rule}')  # Never print secret values.
patterns = {
    'private key': r'-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----',
    'GitHub token': r'\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{30,255})\b',
    'AWS access key': r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b',
    'Google API key': r'\bAIza[A-Za-z0-9_-]{35}\b',
    'Stripe secret key': r'\b(?:sk|rk)_(?:live|test)_[A-Za-z0-9]{16,}\b',
}
files = subprocess.check_output(['git','ls-files','-z']).decode().split('\0')
for name in filter(None, files):
    p = root/name
    if name == 'tests/security_baseline.py': continue
    if p.name == '.env' or p.name.startswith('.env.') and p.name != '.env.example' or p.suffix.lower() in ('.pem','.p12','.pfx','.key','.sqlite','.db'):
        fail(name, 'potential secret or private database file')
    if p.suffix.lower() in ('.html','.js','.json','.yml','.yaml','.md','.txt','.csv','.py','.cjs'):
        try: s = p.read_text(encoding='utf-8')
        except UnicodeError: continue
        for label, pattern in patterns.items():
            if re.search(pattern,s): fail(name,label)
    if p.suffix == '.html':
        if 'http-equiv="Content-Security-Policy"' not in s: fail(name,'CSP missing')
        if re.search(r'<script(?![^>]*\bsrc\s*=)[^>]*>',s,re.I): fail(name,'inline script')
        if re.search(r'<[^>]+\son[a-z]+\s*=',s,re.I): fail(name,'inline handler')
        if re.search(r'<script[^>]*src\s*=\s*["\'](?:https?:|//)',s,re.I): fail(name,'external script not approved')
    if name.startswith('.github/workflows/') and p.suffix in ('.yaml','.yml'):
        for uses in re.findall(r'^\s*(?:-\s*)?uses:\s*([^\s#]+)',s,re.M):
            if not uses.startswith('./') and not re.search(r'@[a-f0-9]{40}$',uses): fail(name,'unpinned action')
        if re.search(r'^\s*pull_request_target\s*:',s,re.M): fail(name,'privileged PR trigger')
if errors:
    print('\n'.join(errors)); sys.exit(1)
print('PASS: current tracked text files checked for selected secret patterns; HTML script and CSP checks; workflow action pinning checks. Not a full history scan or penetration test.')
