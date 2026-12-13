"""Crop original AI pixels; never paint, resample, recolor, or change alpha.

The final eligible job owns each output. Complete alpha subjects are located
before extracting animation frames; a nominal grid must never truncate feet.
"""
from pathlib import Path
from PIL import Image
from hashlib import sha256
import json, shutil

ROOT=Path(__file__).resolve().parents[1]
VERSION=3
jobs_path=ROOT/'art-source/v3/jobs.json'
jobs=json.loads(jobs_path.read_text(encoding='utf8'))
manifest_path=ROOT/'assets/manifest.json'
old=json.loads(manifest_path.read_text(encoding='utf8'))
previous={m['path']:m for m in old}
manifest=[m for m in old if not m['path'].startswith('assets/v3/')]
eligible=[j for j in jobs if j.get('status') in ['generated','integrated','verified']]
def names_for(job):
    return job.get('outputs') or [f"{job['group']}/{n}" for n in job['names']]
owners={name:j['id'] for j in eligible for name in names_for(j)}
outputs=[]
registration=[]
warnings=[]
completed=set()

def components(image):
    """Segmentation affects a temporary mask only, never exported source pixels."""
    width,height=image.size
    mask=bytearray(image.getchannel('A').point(lambda a:255 if a>128 else 0).tobytes())
    result=[]
    for seed in range(len(mask)):
        if not mask[seed]: continue
        mask[seed]=0; pending=[seed];area=0
        left=right=seed%width;top=bottom=seed//width
        while pending:
            p=pending.pop();x=p%width;y=p//width;area+=1
            left=min(left,x);right=max(right,x);top=min(top,y);bottom=max(bottom,y)
            for q in ((p-1 if x else -1),(p+1 if x+1<width else -1),p-width,p+width):
                if 0<=q<len(mask) and mask[q]:mask[q]=0;pending.append(q)
        if area>=24:result.append({'box':(left,top,right+1,bottom+1),'area':area})
    return result

def intersects(a,b):
    return a[0]<b[2] and a[2]>b[0] and a[1]<b[3] and a[3]>b[1]

def static_rectangles(image,names,cols,rows,job_id):
    subjects={};width,height=image.size
    for part in components(image):
        l,t,r,b=part['box']
        index=min(rows-1,int((t+b)/2/height*rows))*cols+min(cols-1,int((l+r)/2/width*cols))
        if index<len(names) and (index not in subjects or part['area']>subjects[index]['area']):subjects[index]=part
    if len(subjects)!=len(names):raise ValueError(f'Incomplete static subject segmentation: {job_id}')
    return {i:(max(0,p['box'][0]-2),max(0,p['box'][1]-2),min(width,p['box'][2]+2),min(height,p['box'][3]+2)) for i,p in subjects.items()}

def actor_rectangles(image,names,cols,rows,job_id):
    width,height=image.size
    subjects={}
    for part in components(image):
        l,t,r,b=part['box'];cx=(l+r)/2;cy=(t+b)/2
        index=min(rows-1,int(cy/height*rows))*cols+min(cols-1,int(cx/width*cols))
        if index<len(names) and (index not in subjects or part['area']>subjects[index]['area']):subjects[index]=part
    if len(subjects)!=len(names):raise ValueError(f'Incomplete complete-subject segmentation: {job_id}')
    groups={}
    for index,name in enumerate(names):groups.setdefault(name.rsplit('/',1)[0],[]).append(index)
    rectangles={}
    for group,indices in groups.items():
        boxes=[subjects[i]['box'] for i in indices]
        frame_width=max(b[2]-b[0] for b in boxes)+4
        frame_height=max(b[3]-b[1] for b in boxes)+4
        for index in indices:
            l,t,r,b=subjects[index]['box']
            left=round((l+r-frame_width)/2);top=b+2-frame_height
            foreign=[p['box'] for j,p in subjects.items() if j!=index]
            candidates=[]
            for shift_y in range(-frame_height,frame_height+1):
                y=top+shift_y;x=min(max(0,left),width-frame_width)
                rect=(x,y,x+frame_width,y+frame_height)
                if y<0 or rect[3]>height or not (x<=l and y<=t and rect[2]>=r and rect[3]>=b):continue
                if any(intersects(rect,other) for other in foreign):continue
                candidates.append((abs(shift_y),rect))
            if not candidates:
                rect=(l,t,r,b)
                if any(intersects(rect,other) for other in foreign):raise ValueError(f'Cannot isolate complete subject without painting: {job_id} {names[index]}')
                warnings.append({'job':job_id,'output':names[index],'decision':'registration-required','reason':'Safe tight crop uses shared virtual registration; full canvas crop would include another subject'})
            else:rect=min(candidates,key=lambda c:c[0])[1]
            rectangles[index]=(rect,{'subjectBounds':list(subjects[index]['box']),'registrationGroup':group,'registrationSize':[frame_width,frame_height],'pivot':[round((l+r)/2-rect[0],2),b-rect[1]],'registrationRequired':rect[2]-rect[0]!=frame_width or rect[3]-rect[1]!=frame_height,'registrationMethod':'whole-subject-alpha-components'})
    return rectangles

for job in eligible:
    names=names_for(job)
    owned=[(i,name) for i,name in enumerate(names) if owners.get(name)==job['id']]
    if not owned:continue
    raw=ROOT/'art-source/v3'/f"{job['id']}.png"
    if not raw.exists():shutil.copy2(Path(job['source']),raw)
    digest=sha256(raw.read_bytes()).hexdigest()
    cached=[previous.get(f'assets/v3/{name}.png') for _,name in owned]
    static_job=job['id'] in ['furniture','details','ui']
    if all(e and e.get('job')==job['id'] and e.get('extractionVersion')==VERSION and e.get('sourceSha256')==digest and (not static_job or e.get('extractionMethod')=='whole-subject-alpha-components') and (ROOT/e['path']).exists() for e in cached):
        manifest.extend(cached);outputs.extend(cached)
        registration.extend({k:e[k] for k in ['path','source','sourceRect','subjectBounds','registrationGroup','registrationSize','pivot','registrationMethod'] if k in e} for e in cached if 'registrationGroup' in e)
        for entry in cached:
            if 'registrationSize' in entry and entry['size']!=entry['registrationSize']:
                warnings.append({'job':job['id'],'output':entry['path'],'decision':'registration-required','reason':'Safe tight crop requires shared virtual registration'})
        completed.add(job['id']);continue
    im=Image.open(raw).convert('RGBA')
    if job.get('transparent') and im.getchannel('A').getextrema()[0]>16:
        warnings.append({'job':job['id'],'decision':'rejected','reason':'No transparent background; cropping cannot remove alpha backdrop'})
        continue
    cols,rows=job.get('cols',4),job.get('rows',4)
    if len(names)>cols*rows:raise ValueError(f"Too many outputs: {job['id']}")
    animated=all(n.startswith('actors/') for n in names)
    try:actor_boxes=actor_rectangles(im,names,cols,rows,job['id']) if animated else {}
    except ValueError as error:
        warnings.append({'job':job['id'],'decision':'rejected','reason':str(error)})
        continue
    static_boxes=static_rectangles(im,names,cols,rows,job['id']) if job['id'] in ['furniture','details','ui'] else {}
    for i,name in owned:
        metadata={}
        if animated:
            rect,metadata=actor_boxes[i]
        elif static_boxes:
            rect=static_boxes[i]
            metadata={'extractionMethod':'whole-subject-alpha-components'}
        else:
            x,y=i%cols,i//cols
            grid=(round(x*im.width/cols),round(y*im.height/rows),round((x+1)*im.width/cols),round((y+1)*im.height/rows))
            cell=im.crop(grid)
            bounds=cell.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
            if not bounds:raise ValueError(f"Empty cell: {job['id']} {i} {name}")
            rect=grid if job.get('filled',False) else (grid[0]+bounds[0],grid[1]+bounds[1],grid[0]+bounds[2],grid[1]+bounds[3])
        out=ROOT/'assets/v3'/f'{name}.png';out.parent.mkdir(parents=True,exist_ok=True)
        im.crop(rect).save(out,optimize=True)
        entry={'path':f'assets/v3/{name}.png','source':f"art-source/v3/{job['id']}.png",'cell':i,'operation':'crop-only','size':[rect[2]-rect[0],rect[3]-rect[1]],'direction':'approved-ink-pixel-v3','job':job['id'],'extractionVersion':VERSION,'sourceSha256':digest,'sourceRect':list(rect),**metadata}
        manifest.append(entry);outputs.append(entry)
        if animated:registration.append({k:entry[k] for k in ['path','source','sourceRect','subjectBounds','registrationGroup','registrationSize','pivot','registrationMethod']})
    completed.add(job['id'])

manifest=list({m['path']:m for m in manifest}.values())
outputs=list({m['path']:m for m in outputs}.values())
manifest_path.write_text(json.dumps(manifest,indent=2),encoding='utf8')
# Merge only extraction state into a fresh read: art generation may add jobs.
fresh=json.loads(jobs_path.read_text(encoding='utf8'))
rejected={w['job']:w['reason'] for w in warnings if w['decision']=='rejected'}
for job in fresh:
    if job['id'] in completed:
        job['cropped']=True;job['extractionStatus']='cropped';job.pop('extractionReason',None)
    elif job['id'] in rejected:
        job['cropped']=False;job['extractionStatus']='rejected';job['extractionReason']=rejected[job['id']]
jobs_path.write_text(json.dumps(fresh,indent=2),encoding='utf8')
(ROOT/'art-source/v3/crop-registration.json').write_text(json.dumps({'version':VERSION,'frames':registration,'rejections':warnings},indent=2),encoding='utf8')
paths=[e['path'] for e in outputs]
actors=sorted({p.split('/')[3] for p in paths if p.startswith('assets/v3/actors/')})
catalog='// Generated by scripts/prepare-v3.py. Never paint game artwork in code.\n'
catalog+='export const artFiles=new Set('+json.dumps(paths)+');\n'
catalog+='export const actorSheets=new Set('+json.dumps(actors)+');\n'
layouts={e['path']:{'width':e['size'][0],'height':e['size'][1],'pivot':e['pivot'],'registration':e['registrationSize'],'registrationPivot':[e['registrationSize'][0]/2,e['registrationSize'][1]-2]} for e in outputs if 'registrationGroup' in e}
catalog+='export const artFrameLayout='+json.dumps(layouts)+';\n'
(ROOT/'src/art-catalog.mjs').write_text(catalog,encoding='utf8')
print(f'Extracted {len(outputs)} original-pixel crops across {len(actors)} animated actors; manifest total {len(manifest)}.')
for warning in warnings:print(warning['decision'].upper()+' '+warning['job']+': '+warning['reason'])
