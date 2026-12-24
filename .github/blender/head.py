"""Adapt the reviewed CC0 MakeHuman head. Use no program code from MakeHuman."""
import bpy
import bmesh
from mathutils import Vector
from pathlib import Path
import hashlib
import json
import sys
import math
folder = Path(sys.argv[sys.argv.index('--')+1])
source=folder/'base.obj'
assert hashlib.sha256(source.read_bytes()).hexdigest()=='8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c'
points=[]; groups={}; group=''
for line in source.read_text().splitlines():
    if line.startswith('v '): points.append(tuple(map(float,line.split()[1:4])))
    elif line.startswith('g '): group=line.split()[1]
    elif line.startswith('f '): groups.setdefault(group,[]).append(tuple(int(v.split('/')[0])-1 for v in line.split()[1:]))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
def build(name,fs,subdivide=0,decimate=1):
    chosen=sorted({i for f in fs for i in f})
    remap={old:new for new,old in enumerate(chosen)}
    vertices=[points[i] for i in chosen]
    data=bpy.data.meshes.new(name)
    data.from_pydata(vertices,[],[[remap[i] for i in f] for f in fs]);data.update()
    obj=bpy.data.objects.new(name,data);scene.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    if subdivide:
        sub=obj.modifiers.new('Smooth anatomical topology','SUBSURF');sub.levels=subdivide
        bpy.ops.object.modifier_apply(modifier=sub.name)
    if decimate<1:
        mod=obj.modifiers.new('Real-time mesh budget','DECIMATE');mod.ratio=decimate
        bpy.ops.object.modifier_apply(modifier=mod.name)
    bm=bmesh.new();bm.from_mesh(obj.data)
    bmesh.ops.triangulate(bm,faces=list(bm.faces))
    bm.to_mesh(obj.data);bm.free()
    for p in obj.data.polygons:p.use_smooth=True
    return obj
selected=[f for f in groups['body'] if all(points[i][1]>5.95 and abs(points[i][0])<1.05 for i in f)]
assert 3500<len(selected)<5000
head=build('Anatomically shaped fictional head',selected,1,.48)
eyes=[build(side+' eye',groups['helper-'+side+'-eye'],2,.7) for side in ('l','r')]
lash=[build(side+' lashes',groups['helper-'+side+'-eyelashes-'+str(i)]) for side in ('l','r') for i in (1,2)]
result={'p':[],'f':[],'tone':[]}
def number(x):return round(float(x),5)
for group,objects in enumerate([[head],eyes,lash]):
    for ob in objects:
        offset=len(result['p'])//3
        data=ob.data
        for v in data.vertices:
            x,y,z=v.co
            xx,yy,zz=x*.104,1.585+(y-5.95)*.102,(z-.56)*.105
            result['p'].extend(map(number,(xx,yy,zz)))
            if group==0:
                # Lip and cheek regions on the generic anatomical surface.
                tone=0
                if abs(x)<.35 and 6.42<y<6.70 and z>1.39: tone=1
                if abs(x)>.32 and abs(x)<.61 and 7.38<y<7.54 and z>1.23: tone=2
            elif group==1:
                cx=.3078 if x>0 else -.3078
                dy=y-7.2841;dx=x-cx
                tone=5 if z>1.335 and dx*dx+dy*dy<.037**2 else 4 if z>1.30 and dx*dx+dy*dy<.076**2 else 3
            else:tone=2
            result['tone'].append(tone)
            v.co=(xx,-zz,yy)
        data.update()
        for f in data.polygons:result['f'].extend(offset+i for i in f.vertices)
assert 2000<len(result['tone'])<15000
# Small standalone JS asset. No runtime dependency or external downloads.
(folder/'player-head.js').write_text('/* Blender-adapted CC0 MakeHuman base topology; see head-notice.txt. */\nexport default '+json.dumps(result,separators=(',',':'))+'\n')
# Review the actual exported head in a Cycles render.
colors=[(.39,.19,.10,1),(.34,.09,.07,1),(.045,.023,.015,1),(.73,.72,.66,1),(.09,.065,.032,1),(.009,.007,.006,1)]
for i,c in enumerate(colors):
    mat=bpy.data.materials.new('Skin palette '+str(i));mat.use_nodes=True
    mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=c
    mat.node_tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.59 if i<3 else .38
    for ob in [head,*eyes,*lash]:ob.data.materials.append(mat)
off=0
for ob in [head,*eyes,*lash]:
    for f in ob.data.polygons:
        tones=[result['tone'][off+j] for j in f.vertices]
        f.material_index=max(set(tones),key=tones.count)
    off+=len(ob.data.vertices)
scene.render.engine='CYCLES';scene.cycles.samples=48;scene.cycles.use_denoising=False
scene.world=bpy.data.worlds.new('Soft gray studio');scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.13,.16,.21,1)
scene.world.node_tree.nodes.get('Background').inputs[1].default_value=.6
def light(name,loc,power,size):
    d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o)
    o.location=loc;o.rotation_euler=(Vector((0,0,1.72))-o.location).to_track_quat('-Z','Y').to_euler()
light('Key',(.27,-.52,2.03),22,.55);light('Fill',(-.43,-.22,1.82),12,.5);light('Rim',(0,.35,1.97),16,.35)
cam=bpy.data.cameras.new('Facial anatomy review');obj=bpy.data.objects.new('Facial anatomy review',cam)
scene.collection.objects.link(obj);obj.location=(.26,-.66,1.78)
obj.rotation_euler=(Vector((0,0,1.716))-obj.location).to_track_quat('-Z','Y').to_euler();cam.lens=72;scene.camera=obj
scene.render.resolution_x=800;scene.render.resolution_y=800;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(folder/'head-preview.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(folder/'head-review.blend'))
print('HEAD_READY',len(result['tone']),len(result['f'])//3)
