"""Format-only export of the AI-authored master; no drawing or alpha cleanup."""
from pathlib import Path
from hashlib import sha256
import json
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = root / 'art-source/branding/wildfire-icon-master.png'
original = source.read_bytes()
image = Image.open(source).convert('RGBA')
if image.width != image.height:
    raise ValueError('Application icon master must be square')
output = root / 'assets/app'
output.mkdir(parents=True, exist_ok=True)
sizes = [16, 20, 24, 32, 40, 48, 64, 128, 256]
image.save(output / 'wildfire.ico', format='ICO', sizes=[(s, s) for s in sizes])
actual = Image.open(output / 'wildfire.ico').ico.sizes()
if actual != {(s, s) for s in sizes}:
    raise ValueError(f'Incomplete Windows icon sizes: {actual}')
manifest_path = root / 'assets/manifest.json'
manifest = json.loads(manifest_path.read_text(encoding='utf-8'))
exported = []
for size in [64, 192, 256, 512]:
    path = f'assets/app/wildfire-{size}.png'
    image.resize((size, size), Image.Resampling.LANCZOS).save(root / path, optimize=True)
    entry = {'path': path, 'source': 'art-source/branding/wildfire-icon-master.png',
             'sourceSha256': sha256(original).hexdigest(), 'operation': 'format-export',
             'size': [size, size], 'direction': 'keeper-portrait-and-wildfire',
             'note': 'Standard icon size export only; illustration and alpha authored by AI.'}
    manifest = [m for m in manifest if m['path'] != path]
    manifest.append(entry)
    exported.append(entry)
manifest_path.write_text(json.dumps(manifest, indent=2), encoding='utf-8')
(root / 'art-source/branding/icon-export.json').write_text(json.dumps({
    'source': 'art-source/branding/wildfire-icon-master.png',
    'sourceSha256': sha256(original).hexdigest(), 'ico': 'assets/app/wildfire.ico',
    'windowsSizes': sizes, 'pngExports': exported,
    'operation': 'Format conversion and standard size resampling only; no procedural artwork.'
}, indent=2), encoding='utf-8')
if source.read_bytes() != original:
    raise ValueError('The original AI icon master must remain unchanged')
print(f'Exported Windows ICO with {len(sizes)} sizes and {len(exported)} PNG sizes.')
