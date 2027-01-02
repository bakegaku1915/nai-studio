#!/usr/bin/env python3
"""old/番号/ を作る。「バージョンを戻す」で開く、過去の版の写し。
git の履歴にある版と、いま作業中の版（index.html の VER）を書き出す。ガチャの部品は中身が同じものを old/g/ で使い回す。"""
import hashlib, os, re, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
git = lambda *a: subprocess.run(['git', '-C', R, *a], capture_output=True)
def sub(s, a, b, need=True):
    if need: assert a in s, a
    return s.replace(a, b)
def build(v, idx, gi, gt):
    h = hashlib.sha1(gi + b'\0' + gt).hexdigest()[:8]; d = f'{R}/old/g/{h}'
    if not os.path.isdir(d):
        os.makedirs(d); open(d + '/index.html', 'wb').write(gi); open(d + '/tagdict.js', 'wb').write(gt)
    s = idx.decode()
    s = re.sub(r'<script src="ver\.js"[^>]*></script>\n?', '', s)
    s = sub(s, '<meta charset="utf-8">\n', f'<meta charset="utf-8">\n<script src="../../ver.js" data-v="{v}" data-old="1"></script>\n')
    s = sub(s, "'gacha/index.html", f"'../g/{h}/index.html")
    s = sub(s, "register('sw.js')", "register('../../sw.js')")
    s = sub(s, 'manifest.webmanifest"', '../../manifest.webmanifest"')
    s = re.sub(r"""(["'])icon-192\.png""", r'\1../../icon-192.png', s)
    if v < 79:   # このころの版は、上限を決めていなくても古い画像を自動で消していた
        s = sub(s, 'async function prune(){', "async function prune(){if(!+LS.get('max',0))return;")
    os.makedirs(f'{R}/old/{v}', exist_ok=True); open(f'{R}/old/{v}/index.html', 'w').write(s)
seen = {}
for c in git('log', '--reverse', '--format=%H').stdout.decode().split():
    m = re.search(rb'nai-studio-v(\d+)', git('show', c + ':sw.js').stdout)
    if m: seen[int(m[1])] = c
rd = lambda p: open(f'{R}/{p}', 'rb').read()
now = int(re.search(rb"const VER='v(\d+)'", rd('index.html'))[1])
assert f'nai-studio-v{now}\''.encode() in rd('sw.js'), 'sw.js の版が違います'
assert f'data-v="{now}"'.encode() in rd('index.html'), 'index.html の data-v が違います'
assert int(re.search(rb'const VERS = \[\s*\[(\d+)', rd('ver.js'))[1]) == now, 'ver.js の VERS に今の版がありません'
for v, c in seen.items():
    if v != now and not os.path.isdir(f'{R}/old/{v}'): build(v, *[git('show', f'{c}:{p}').stdout for p in ('index.html', 'gacha/index.html', 'gacha/tagdict.js')])
build(now, rd('index.html'), rd('gacha/index.html'), rd('gacha/tagdict.js'))
print('版', sorted(int(x) for x in os.listdir(R + '/old') if x.isdigit()))
