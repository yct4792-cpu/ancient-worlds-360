#!/usr/bin/env python3
"""Build Ancient Worlds 360: one HTML file (dist/) and an installable phone app (docs/).
  npm i three@0.169.0 esbuild@0.24.0 world-atlas@2 topojson-client@3     (once; point NODE_MODULES at it)
  python3 -I tools/build.py            (uses data/thumbs.json)
  python3 -I tools/build.py --thumbs   (re-render pictures and icon; needs @sparticuz/chromium and puppeteer-core)"""
import base64, hashlib, io, json, os, shutil, subprocess, sys, tempfile
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
NM = os.environ.get('NODE_MODULES', os.path.join(ROOT, 'node_modules'))
ENV = {**os.environ, 'NODE_PATH': NM, 'NODE_MODULES': NM}
rd = lambda p: open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)

def bundle(entry):
    out = os.path.join(tempfile.mkdtemp(), 'b.js')
    subprocess.run([os.path.join(NM, '.bin', 'esbuild'), './' + entry, '--bundle', '--format=iife', '--minify', '--charset=utf8', f'--outfile={out}', '--log-level=warning'], check=True, env=ENV)
    return out

IDS = ['egypt', 'meso', 'greece', 'rome', 'china', 'indus', 'maya', 'inca']
if '--thumbs' in sys.argv or not os.path.exists('data/thumbs.json'):
    tmp = tempfile.mkdtemp()
    spec = [{'id': i, 'w': 720, 'h': 480} for i in IDS] + [{'id': 'egypt', 'name': 'icon', 'w': 512, 'h': 512, 'o': {'x': 0.2, 'z': 9, 'yaw': 0.0, 'fov': 52}}]
    subprocess.run(['node', 'tools/shot.mjs', bundle('tools/thumbs-entry.js'), tmp, json.dumps(spec)], check=True, env=ENV)
    enc = lambda im, q: 'data:image/jpeg;base64,' + base64.b64encode((lambda b: (im.save(b, 'JPEG', quality=q, optimize=True), b.getvalue())[1])(io.BytesIO())).decode()
    wr('data/thumbs.json', json.dumps({i: enc(Image.open(f'{tmp}/{i}.jpg').convert('RGB').resize((600, 400), Image.LANCZOS), 74) for i in IDS}))
    Image.open(f'{tmp}/icon.jpg').convert('RGB').save('data/icon-raw.png')

# land outline for the map, equirectangular: x = (lon+125)*4, y = (66-lat)*4
land = subprocess.run(['node', '-e', "const t=require('topojson-client'),w=require('world-atlas/land-110m.json');process.stdout.write(JSON.stringify(t.feature(w,w.objects.land)))"], check=True, env=ENV, capture_output=True, text=True).stdout
gj = json.loads(land)
paths = []
for f in gj.get('features', [gj]):
    g = f['geometry']
    for poly in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']):
        ring = [list(p) for p in poly[0]]
        if max(p[1] for p in ring) < -55: continue
        for k in range(1, len(ring)):  # keep rings that cross the date line in one piece
            while ring[k][0] - ring[k - 1][0] > 180: ring[k][0] -= 360
            while ring[k - 1][0] - ring[k][0] > 180: ring[k][0] += 360
        turn = 360 * round(sum(p[0] for p in ring) / len(ring) / 360)
        for p in ring: p[0] -= turn
        pts = [f'{(x + 125) * 4:.0f},{(66 - y) * 4:.0f}' for x, y in ring]
        paths.append('M' + 'L'.join(pts) + 'Z')

raw = Image.open('data/icon-raw.png').convert('RGB')
def icon(size, scale=1):
    im = raw.resize((512, 512), Image.LANCZOS)
    if scale < 1:
        bg = Image.new('RGB', (512, 512), (154, 74, 28)); s = int(512 * scale)
        bg.paste(im.resize((s, s), Image.LANCZOS), ((512 - s) // 2, (512 - s) // 2)); im = bg
    return im.resize((size, size), Image.LANCZOS)

os.makedirs('docs', exist_ok=True); os.makedirs('dist', exist_ok=True)
icon(192).save('docs/icon-192.png', optimize=True); icon(512).save('docs/icon-512.png', optimize=True)
icon(512, .84).save('docs/icon-mask-512.png', optimize=True); icon(180).save('docs/apple-touch-icon.png', optimize=True)

thumbs = json.loads(rd('data/thumbs.json'))
buf = io.BytesIO(); icon(96).save(buf, 'PNG')
thumbs['logo'] = 'data:image/png;base64,' + base64.b64encode(buf.getvalue()).decode()
data = 'window.THUMBS=%s;window.LAND=%s;' % (json.dumps(thumbs), json.dumps(''.join(paths)))
# the lifelike people, made by tools/people/build_people.py: one small file each, loaded when a street needs it
people = sorted(f for f in os.listdir('data/people') if f.endswith('.js'))
for d in ('dist/people', 'docs/people'):
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for f in people: shutil.copy(f'data/people/{f}', f'{d}/{f}')
data += 'window.PEOPLE_V=%s;' % json.dumps(hashlib.md5(b''.join(open('data/people/' + f, 'rb').read() for f in people)).hexdigest()[:8])
app = rd(bundle('src/app.js')).replace('</script', '<\\/script')
# the few ancient signs the page shows, as a tiny built-in font (Noto Sans, SIL Open Font Licence)
fonts = ''.join("@font-face{font-family:'Ancient';src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}" % (base64.b64encode(open(f, 'rb').read()).decode(), r) for f, r in [('data/egy.woff2', 'U+13000-1342F'), ('data/cune.woff2', 'U+12000-123FF')])
html = rd('src/index.html')
for key, val in {'/*CSS*/': fonts + rd('src/style.css'), '/*DATA*/': data.replace('</', '<\\/'), '/*APP*/': app}.items():
    assert html.count(key) == 1, key
    html = html.replace(key, val)
wr('dist/ancient-worlds-360.html', html)

# installable app: manifest, service worker and the tags that point at them
THEME = '#9a4a1c'
head = f'''<meta name="theme-color" content="{THEME}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="古文明360">
'''
reg = '''<script>
if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/i.test(location.hostname)) {
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
</script>
'''
page = html.replace('</title>\n', '</title>\n' + head, 1)
i = page.rfind('</body>'); page = page[:i] + reg + page[i:]
wr('docs/index.html', page)
json.dump({'name': '古文明360 · Ancient Worlds 360', 'short_name': '古文明360', 'lang': 'zh-CN', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#ffffff', 'theme_color': THEME,
           'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png'}, {'src': 'icon-mask-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'maskable'}]},
          open('docs/manifest.webmanifest', 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
core = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png']
stamp = hashlib.md5(page.encode()).hexdigest()[:8]
wr('docs/sw.js', f'''// offline cache: answer from the cache first, refresh it from the network behind
const C = 'ancient-worlds-360-{stamp}';
const CORE = {json.dumps(core)};
self.addEventListener('install', e => {{ e.waitUntil(caches.open(C).then(c => c.addAll(CORE.map(u => new Request(u, {{cache: 'reload'}})))).then(() => self.skipWaiting())); }});
self.addEventListener('activate', e => {{ e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ancient-worlds-360-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); }});
self.addEventListener('fetch', e => {{
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(c => c.match(e.request, {{ignoreSearch: true}}).then(hit => {{
    const net = fetch(e.request).then(r => {{ if (r && r.ok) c.put(e.request, r.clone()); return r; }}).catch(() => hit);
    return hit || net;
  }})));
}});
''')
print('html MB', round(os.path.getsize('dist/ancient-worlds-360.html') / 1e6, 2))
