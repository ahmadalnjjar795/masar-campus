#!/usr/bin/env python3
"""Create a portable one-file demo and a small hosted build from the same source."""
from pathlib import Path
import base64,gzip,json,re,shutil,subprocess,tempfile
root=Path(__file__).resolve().parents[1]
src=root/'src'; dist=root/'dist'; host=dist/'hosted'; host.mkdir(parents=True,exist_ok=True)
(host/'media').mkdir(exist_ok=True)
for path in (root/'public').iterdir():shutil.copyfile(path,host/path.name)
def text(name):return (src/name).read_text(encoding='utf-8')
def optimize(data,width):
    with tempfile.TemporaryDirectory() as d:
        a=Path(d)/'image';b=Path(d)/'image.webp';a.write_bytes(data)
        cmd=shutil.which('magick') or shutil.which('convert')
        if not cmd: raise RuntimeError('ImageMagick (magick or convert) is required to build.')
        subprocess.run([cmd,str(a),'-auto-orient','-resize',str(width)+'x>', '-strip','-quality','82',str(b)],check=True)
        return b.read_bytes()
def variant(value,name,width):
    media,data=value.split(',',1);raw=base64.b64decode(data)
    ext,typ=('webp','image/webp') if width else ('mp4','video/mp4')
    if width:raw=optimize(raw,width)
    path=f'media/{name}.{ext}';(host/path).write_bytes(raw)
    return 'data:'+typ+';base64,'+base64.b64encode(raw).decode(),path
css=text('portal.css')+'\n'+text('lab.css')
(host/'portal.css').write_text(css)
shell=text('shell.html')
# No install or cache registration for the portable file. An opted-in host adds the manifest and service worker.
bootstrap='''<script>
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();window.m5Install=event;window.dispatchEvent(new Event('m5-install-offered'));});
if(window.isSecureContext&&'serviceWorker' in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
</script>'''
fixtures=text('student-fixtures.js')
photos={}
for i,m in enumerate(re.finditer(r'data:image/jpeg;base64,[a-zA-Z0-9+/=]+',fixtures)):
    value=m.group();photos[value]=variant(value,f'course-{i+1}',1000)
asset_live=json.loads(text('lesson-media.json'));asset_inline=json.loads(text('lesson-media.json'))
for i,row in asset_live['video'].items():
    for k,w in [('src',0),('poster',900)]:
        inline,url=variant(row[k],i+('-poster' if w else ''),w)
        asset_inline['video'][i][k]=inline;row[k]=url
models='\n'.join(re.sub(r'^import[^\n]+\n','',text(f),flags=re.M).replace('export ','') for f in ('lab-data.mjs','lab-rules.mjs'))
for mode in (0,1):
    fixture=re.sub(r'data:image/jpeg;base64,[a-zA-Z0-9+/=]+',lambda m:photos[m.group()][mode],fixtures)
    js='\n'.join([text('runtime.js'),text('i18n.js'),fixture,'const masarAsset = '+json.dumps(asset_live if mode else asset_inline,ensure_ascii=False,separators=(',',':'))+';',models,text('lab-ui.mjs'),text('portal-ui.js')])
    if not mode:
        page=shell.replace('<!-- MASAR_STYLE -->','<style>\n'+css+'</style>').replace('<!-- MASAR_SCRIPT -->','<script type="module">\n'+js+'</script>')
        (dist/'masar-campus-v5.html').write_text(page)
    else:
        (host/'portal.mjs').write_text(js)
        page=shell.replace('dir="rtl">','dir="rtl" data-masar-host="1">',1).replace('<!-- MASAR_STYLE -->','<link rel="stylesheet" href="/portal.css"><link rel="manifest" href="/manifest.webmanifest">'+bootstrap).replace('<!-- MASAR_SCRIPT -->','<script type="module" src="/portal.mjs"></script>')
        (host/'index.html').write_text(page)
for name in ('portal.mjs','portal.css'):
    (host/f'{name}.gz').write_bytes(gzip.compress((host/name).read_bytes(),mtime=0))
print('Built standalone and hosted versions.')
