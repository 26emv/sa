"""Reduce the exact reviewed CC0-derived player assets for crowded real-time matches.
This introduces no new source geometry. Copy the nearest original joint/colour data
to each retained vertex and retain the source provenance. Inspect the result in Cycles.
"""
import bpy, bmesh, hashlib, json, sys, math
from pathlib import Path
from mathutils import Vector, kdtree
repo=Path(sys.argv[sys.argv.index('--')+1]);out=Path(sys.argv[sys.argv.index('--')+2])
manifest=json.loads((repo/'assets.json').read_text())['files']
def load(name):
    p=repo/'dist/assets'/name
    assert hashlib.sha256(p.read_bytes()).hexdigest()==manifest[name]['sha256']
    assert manifest[name]['license']=='CC0-1.0'
    return json.loads(p.read_text().split('export default ')[1])
head=load('player-head.js');body=load('player-body.js')
bpy.ops.wm.read_factory_settings(use_empty=True)
def create(name,data,ratio,head=False):
    scale=1 if head else .0001
    positions=[Vector(tuple(data['p'][i+j]*scale for j in range(3))) for i in range(0,len(data['p']),3)]
    faces=[data['f'][i:i+3] for i in range(0,len(data['f']),3)]
    kd=kdtree.KDTree(len(positions))
    for i,p in enumerate(positions):kd.insert(p,i)
    kd.balance()
    m=bpy.data.meshes.new(name);m.from_pydata(positions,[],faces);m.update()
    o=bpy.data.objects.new(name,m);bpy.context.collection.objects.link(o);bpy.context.view_layer.objects.active=o
    if ratio<1:
        dec=o.modifiers.new('Screen-distance real-time mesh budget','DECIMATE')
        dec.ratio=ratio;bpy.ops.object.modifier_apply(modifier=dec.name)
    bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(o.data);bm.free()
    dest={'p':[],'f':[],'tone':[]} if head else {'p':[],'f':[],'c':[],'b':[],'w':[]}
    for v in o.data.vertices:
        _,i,_=kd.find(v.co)
        dest['p'].extend(round(x*10000) for x in v.co)
        for key in ('tone',) if head else ('c','b','w'):dest[key].append(data[key][i])
    for f in o.data.polygons:
        dest['f'].extend(f.vertices);f.use_smooth=True
    return o,dest
# Keep meaningful silhouettes at broadcast distances; only the nearby players
# use the full source meshes. The last variant is for the nearest terrace.
levels={}
for name,hr,br in [('match',.086,.125),('crowd',.007,.015)]:
    h,hd=create(name+' head',head,hr,True)
    b,bd=create(name+' body',body,br)
    levels[name]={'h':hd,'b':bd}
    print('LOD_READY',name,len(hd['tone']),len(bd['c']))
    assert 40<=len(hd['tone'])<1500 and 100<=len(bd['c'])<2400
    for ob,data,ishead in [(h,hd,True),(b,bd,False)]:
        offset=-.70 if name=='match' else .70
        pa=[(.40,.19,.11,1),(.095,.28,.52,1),(.095,.28,.52,1),(.75,.78,.79,1),(.74,.75,.70,1),(.095,.28,.52,1),(.08,.11,.14,1),(.025,.027,.031,1)]
        colors=ob.data.color_attributes.new(name='ReviewColor',type='FLOAT_COLOR',domain='POINT')
        for i,v in enumerate(ob.data.vertices):
            x,y,z=v.co;v.co=(offset+x,-z,y)
            colors.data[i].color=((.36,.20,.12,1) if y<1.775 else (.035,.025,.021,1)) if ishead else pa[data['c'][i]]
        ob.data.update()
dest=out/'player-lod.js';dest.write_text('/* Blender-decimated reviewed CC0 player meshes; see head-notice.txt. */\nexport default '+json.dumps(levels,separators=(',',':'))+'\n')
assert dest.stat().st_size<184000,dest.stat().st_size
print('LOD_BYTES',dest.stat().st_size)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=32;scene.cycles.use_denoising=False
scene.view_settings.view_transform='AgX';scene.world=bpy.data.worlds.new('Sky');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.25,.32,.42,1);scene.world.node_tree.nodes['Background'].inputs[1].default_value=.55
mat=bpy.data.materials.new('Review palette');mat.use_nodes=True
tree=mat.node_tree;node=tree.nodes.new('ShaderNodeVertexColor');node.layer_name='ReviewColor';tree.links.new(node.outputs[0],tree.nodes['Principled BSDF'].inputs['Base Color'])
for ob in list(scene.objects):ob.data.materials.append(mat)
bpy.ops.mesh.primitive_plane_add(size=20);ground=bpy.data.materials.new('Neutral grass');ground.diffuse_color=(.075,.14,.045,1);bpy.context.object.data.materials.append(ground)
for name,loc,power,size in [('Key',(-3,-4,5),1200,4),('Fill',(2,-2,3),560,3),('Rim',(1,3,5),750,3)]:
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size;o=bpy.data.objects.new(name,d);scene.collection.objects.link(o)
 o.location=loc;o.rotation_euler=(Vector((0,0,.8))-o.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Distance mesh review');o=bpy.data.objects.new('Distance mesh review',cam);scene.collection.objects.link(o);o.location=(0,-5,1.8);o.rotation_euler=(Vector((0,0,.9))-o.location).to_track_quat('-Z','Y').to_euler();cam.lens=54;scene.camera=o
scene.render.resolution_x=1000;scene.render.resolution_y=750;scene.render.resolution_percentage=100;scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'lod-preview.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'lod-preview.blend'))
