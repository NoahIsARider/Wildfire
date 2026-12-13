from PIL import Image

import json
im=Image.open('assets/v3/ground-shores-v4/tide.png').getchannel('A')
edge=[next(x for x in range(im.width) if im.getpixel((x,y))>=128) for y in range(im.height)]
with open('src/tide.mjs','w') as f:
 f.write('// Sampled from the alpha boundary of the original tide sprite. World pixels.\n')
 f.write('export const tide={left:1240,top:-150,width:550,height:1400};\n')
 f.write('const edge='+json.dumps([min(edge[max(0,i-1):i+2]) for i in range(len(edge))])+';\n')
 f.write('export function shoreX(y){const i=Math.min(edge.length-1,Math.max(0,Math.floor((y*50-tide.top)/tide.height*edge.length)));return (tide.left+tide.width*edge[i]/905)/50;}\n')

