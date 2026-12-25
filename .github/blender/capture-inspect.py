"""Evaluate selected Open Motion Project BVH trials in headless Blender.
Only joint positions are extracted; no raw archive is distributed with the game.
"""
import bpy, sys, pathlib, zipfile, hashlib, json, re, math
source=pathlib.Path(sys.argv[sys.argv.index('--')+1]); out=pathlib.Path(sys.argv[sys.argv.index('--')+2]);out.mkdir(parents=True,exist_ok=True)
def digest(data):return hashlib.sha256(data).hexdigest()
with zipfile.ZipFile(source) as z:
    entries=[i for i in z.infolist() if pathlib.PurePosixPath(i.filename).suffix.lower()=='.bvh' and not i.filename.startswith('__MACOSX/')]
    print('BVH_ENTRIES',json.dumps([i.filename for i in entries]),flush=True)
    def pick(term):
        # ACCAD names clips with an alphanumeric trial prefix. Exclude transitions.
        choices=[]
        for i in entries:
            stem=pathlib.PurePosixPath(i.filename).stem.lower()
            words=re.sub('[^a-z0-9]+',' ',stem).strip().split()
            if words==[term] or (words and words[-1]==term and len(words)<=3 and all(re.fullmatch(r'[a-z]?\d+',s) for s in words[:-1])):choices.append(i)
        if len(choices)!=1:raise RuntimeError('Ambiguous/missing '+term+': '+str([i.filename for i in choices]))
        return choices[0]
    report={'archive_sha256':digest(source.read_bytes()),'source':'https://accad.osu.edu/sites/accad.osu.edu/files/Male1_bvh.zip','license':'CC-BY-3.0','clips':{}}
    for name in ['walk','run','stand']:
        entry=pick(name)
        if entry.file_size>8_000_000:raise ValueError('Clip exceeds budget')
        data=z.read(entry); path=out/(name+'.bvh'); path.write_bytes(data)
        print('SELECTED',name,entry.filename,digest(data),flush=True)
        bpy.ops.wm.read_factory_settings(use_empty=True)
        bpy.ops.import_anim.bvh(filepath=str(path),global_scale=1.0,frame_start=1,axis_forward='-Z',axis_up='Y',use_fps_scale=False,update_scene_fps=True,update_scene_duration=True)
        obj=bpy.context.object
        if not obj or obj.type!='ARMATURE':raise RuntimeError('Expected BVH armature')
        scene=bpy.context.scene
        action=obj.animation_data.action;start,end=map(int,action.frame_range)
        names=[b.name for b in obj.pose.bones]
        print('SKELETON',name,scene.render.fps,start,end,names,flush=True)
        if end-start>5000:raise ValueError('Clip duration exceeds budget')
        frames=[]
        for f in range(start,end+1):
            scene.frame_set(f);bpy.context.view_layer.update()
            a=[]
            for b in obj.pose.bones:
                p=obj.matrix_world@b.head
                a += [round(p.x,4),round(p.z,4),round(-p.y,4)]
            if any(not math.isfinite(v) for v in a):raise ValueError('Nonfinite pose')
            frames.append(a)
        report['clips'][name]={'file':entry.filename,'sha256':digest(data),'fps':scene.render.fps/scene.render.fps_base,'names':names,'frames':frames}
        path.unlink()
(out/'capture-positions.json').write_text(json.dumps(report,separators=(',',':')))
print('CAPTURE_READY')
