"""Extract the AI-authored atlases. Cropping only: no generated pixels or drawing.

Every terrain, furniture, character and icon pixel comes from imagegen output.
The raw atlases are retained for future replacement and independent editing.
"""
from pathlib import Path
from PIL import Image
import shutil
import json
import os

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(os.environ.get('CODEX_GENERATED_IMAGES',str(Path.home()/'.codex'/'generated_images'/'01a2648f-c5cd-7301-8a0d-25414c4e01b6')))
SHEETS = {
 'tiles-edges': ('exec-e2c08108-7b51-4053-acd4-02653822a6e1.png', ['edge-snowleft','edge-snowright','edge-snowtop','edge-snowbottom','edge-grassleft','edge-grassright','edge-grasstop','edge-grassbottom','edge-snowpathv','edge-snowpathh','edge-grasspathv','edge-grasspathh','edge-forestleft','edge-forestright','edge-windingpath','edge-forestfloor']),
 'details': ('exec-283376e4-a6d3-4d3f-8316-a83ba0d9bf49.png', ['coffeetable','stool','painting','clock','flowers','luggage','keyrack','oillamp','breakfast','sconce','plantstand','umbrellas','diningchair','piano','sidetable','windowbench']),
 'npcs': ('exec-8134bd88-305b-4757-aed4-10fed1a05d55.png', ['clara','arthur','mabel','elias','ruth','theo','june','ben','agnes','leo','nora','amos','guest0','guest1','guest2','guest3']),
 'tiles': ('exec-a02993e6-42f2-45a6-9c5f-4a6355c91410.png', ['oak','walnut','stonefloor','carpet','sagewall','creamwall','stonewall','woodwall','grass','gravel','snow','water','forest','brick','deck','rail']),
 'furniture': ('exec-78df94e1-bc21-4c26-9063-25bd9defcccc.png', ['counter','fireplace','window','bookcase','sofa','armchair','bed','door','diningtable','stove','pantry','fern','rug','braidedrug','desk','stairs']),
 'outdoors': ('exec-141d48b6-5b74-4b52-8696-d50ac5c1fdea.png', ['maple','cedar','snowpine','birch','bush','berries','mushrooms','herbbed','bench','signal','bridge','boulder','arch','station','lodge','fence']),
 'items': ('exec-a19bab92-2051-4a1b-8549-e9696b21cbf5.png', ['tea','journal','key','letter','apple','soup','chair','lamp','photo','herbs','timber','dog','bear','leaf','suitcase','record']),
 'player': ('exec-0da8b685-1ebd-4a4f-bad6-e9258fdb61ef.png', [f'{direction}-{frame}' for direction in ['south','west','east','north'] for frame in range(4)])
}
PANELS = {'wood':'exec-5b192be7-4340-490f-a4b7-793c81693cd3.png','paper':'exec-064ea477-0948-44b3-b7ab-d58a54646b07.png'}
CONCEPTS = {'lobby':'exec-f50c691e-f839-421e-a1fa-4b0ea0e7ea99.png','mountains':'exec-d78c5b92-0f25-4790-a11d-21e5c3da62fb.png','railway':'exec-3088d98e-01f7-478c-9acf-1fa38efd993b.png','room':'exec-0fd8adb0-81d3-486b-9b5b-5ed5fcb5d48b.png','kitchen':'exec-3da7d4e2-7747-47ae-91a8-5d1fc53e3229.png','garden':'exec-00f1baf3-f91c-455d-b837-5f61a63a46be.png'}
manifest_path=ROOT/'assets'/'manifest.json'
manifest = [m for m in json.loads(manifest_path.read_text(encoding='utf8')) if '/literary-' in m['path']] if manifest_path.exists() else []
for group, (source, names) in SHEETS.items():
 out = ROOT/'assets'/group
 out.mkdir(parents=True, exist_ok=True)
 raw = ROOT/'art-source'
 raw.mkdir(exist_ok=True)
 local=raw/f'{group}.png'
 if not local.exists():shutil.copy2(SOURCE/source,local)
 im = Image.open(local)
 w,h = im.size
 for i,name in enumerate(names):
  col,row = i%4,i//4
  box = (round(col*w/4), round(row*h/4), round((col+1)*w/4), round((row+1)*h/4))
  tile=im.crop(box)
  if group not in ['tiles','tiles-edges','player']:
   bbox=tile.getbbox()
   if bbox: tile=tile.crop(bbox)
  tile.save(out/f'{name}.png', optimize=True)
  manifest.append({'path':f'assets/{group}/{name}.png','source':f'art-source/{group}.png','cell':i,'operation':'crop-only','size':list(tile.size)})
for name,source in PANELS.items():
 out=ROOT/'assets'/'ui'
 out.mkdir(parents=True,exist_ok=True)
 if not (out/f'{name}.png').exists():shutil.copy2(SOURCE/source, out/f'{name}.png')
ui_source = ROOT/'art-source'/'ui-kit.png'
if not ui_source.exists():shutil.copy2(SOURCE/'exec-d7d05220-2955-4a24-a924-4d920f4dd001.png',ui_source)
ui = Image.open(ui_source)
ui_out=ROOT/'assets'/'ui-kit'
ui_out.mkdir(parents=True,exist_ok=True)
# AI output uses unequal-height panel rows. Explicit extraction rectangles preserve the complete frames.
x_boxes=[(27,325),(333,631),(637,925),(933,1238)]
y_boxes=[(54,356),(442,591),(663,910),(966,1205)]
ui_names=['green','paper','selected','slot','button','sagebutton','toolbar','notice','darkslot','selectedslot','tab','darktab','event','status','header','sagecard']
for i,name in enumerate(ui_names):
 x1,x2=x_boxes[i%4];y1,y2=y_boxes[i//4]
 box=tuple(round(v*(ui.width if j%2==0 else ui.height)/1254) for j,v in enumerate((x1,y1,x2,y2)))
 tile=ui.crop(box)
 bbox=tile.getbbox()
 if bbox:tile=tile.crop(bbox)
 tile.save(ui_out/f'{name}.png', optimize=True)
 manifest.append({'path':f'assets/ui-kit/{name}.png','source':'art-source/ui-kit.png','cell':i,'operation':'crop-only','size':list(tile.size)})
for name,source in CONCEPTS.items():
 out=ROOT/'documentation'/'concepts'
 out.mkdir(parents=True,exist_ok=True)
 if not (out/f'{name}.png').exists():shutil.copy2(SOURCE/source, out/f'{name}.png')
(ROOT/'assets'/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf8')
print(f'Extracted {len(manifest)} independent AI-authored sprites/tiles, plus two UI materials. Concept images are NOT used by the game.')
