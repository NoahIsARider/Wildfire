"""Crop the independently AI-authored literary assets; never draw or repaint pixels."""
from pathlib import Path
from PIL import Image
import json, shutil, os
ROOT=Path(__file__).resolve().parents[1]
SOURCE=Path(os.environ.get('CODEX_GENERATED_IMAGES',str(Path.home()/'.codex'/'generated_images'/'01a2648f-c5cd-7301-8a0d-25414c4e01b6')))
SHEETS={
 'literary-buildings-a':('exec-e265468e-80fa-4b65-8ca9-9810d159b9a3.png',4,['vienna','maine','writers','cider','bells','west','eden','ranch','harbor','estate','motor','desert','concrete','openroad','university','wilderness']),
 'literary-buildings-b':('exec-2fc06ac8-a7e5-4d3b-bcb8-3e8a1f2429fc.png',4,['milltown','paris','country','manor','sanatorium','venice','island','caribbean','festival','manhattan','newfoundland','wyoming','ashenroad','prague','lisbon','suffolk']),
 'literary-terrain':('exec-6fcd4016-abdb-4ba8-9833-c21f3505404e.png',4,['sand','asphalt','wetstone','terracotta','meadow','lavendersnow','flint','prairie','cobble','dusklawn','shellsand','frostgrass','slate','cafefloor','wildflowers','clay']),
 'literary-keepsakes-a':('exec-edb04484-c74c-4db5-a4ad-cf327ff29f37.png',4,['vienna','maine','writers','cider','bells','west','eden','ranch','harbor','estate','motor','desert','concrete','openroad','university','wilderness']),
 'literary-keepsakes-b':('exec-3f976221-8a91-427a-bb79-1c5dec173ccd.png',4,['milltown','paris','country','manor','sanatorium','venice','island','caribbean','festival','manhattan','newfoundland','wyoming','ashenroad','prague','lisbon','suffolk']),
 'literary-npcs':('exec-1e5c6c29-a313-4e49-a8d6-921b740c1d3a.png',8,[f'person-{i:02}' for i in range(32)])
}
manifest=json.loads((ROOT/'assets'/'manifest.json').read_text(encoding='utf8'))
manifest=[m for m in manifest if not m['path'].split('/')[1].startswith('literary-')]
for group,(filename,rows,names) in SHEETS.items():
 out=ROOT/'assets'/group;out.mkdir(parents=True,exist_ok=True)
 local=ROOT/'art-source'/f'{group}.png'
 if not local.exists():shutil.copy2(SOURCE/filename,local)
 im=Image.open(local)
 for i,name in enumerate(names):
  x,y=i%4,i//4
  tile=im.crop((round(x*im.width/4),round(y*im.height/rows),round((x+1)*im.width/4),round((y+1)*im.height/rows)))
  if group!='literary-terrain':
   bounds=tile.getbbox()
   if bounds:tile=tile.crop(bounds)
  tile.save(out/f'{name}.png',optimize=True)
  manifest.append({'path':f'assets/{group}/{name}.png','source':f'art-source/{group}.png','cell':i,'operation':'crop-only','size':list(tile.size)})
(ROOT/'assets'/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(f'{len(manifest)} independent raster assets ready; literary atlases preserved.')
