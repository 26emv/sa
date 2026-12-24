"""Render evaluated actual game geometry, not a separately fabricated preview."""
import bpy,json,sys,math
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1])
turf=Path(sys.argv[sys.argv.index('--')+2])
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene;scene.render.engine='CYCLES';scene.cycles.samples=40;scene.cycles.use_denoising=False
scene.view_settings.view_transform='AgX';scene.world=bpy.data.worlds.new('Sky');scene.world.use_nodes=True
scene.world.node_tree.nodes['Background'].inputs[0].default_value=(.32,.43,.61,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value=.55
mat=bpy.data.materials.new('Cloth and skin');mat.use_nodes=True
tree=mat.node_tree;attr=tree.nodes.new('ShaderNodeVertexColor');attr.layer_name='GameColor'
tree.links.new(attr.outputs[0],tree.nodes.get('Principled BSDF').inputs['Base Color'])
tree.nodes.get('Principled BSDF').inputs['Roughness'].default_value=.76
for i,p in enumerate(json.loads((out/'poses.json').read_text())):
 m=bpy.data.meshes.new('Game athlete')
 m.from_pydata(p['vertices'],[],[p['indices'][j:j+3] for j in range(0,len(p['indices']),3)]);m.update()
 o=bpy.data.objects.new('Game athlete '+str(i),m);scene.collection.objects.link(o);m.materials.append(mat)
 a=m.color_attributes.new(name='GameColor',type='FLOAT_COLOR',domain='POINT')
 a.data.foreach_set('color',[x for rgba in p['colors'] for x in rgba])
 for f in m.polygons:f.use_smooth=True
field=bpy.data.materials.new('Original turf');field.use_nodes=True
tree=field.node_tree;tex=tree.nodes.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(str(turf));tex.image.pack()
coords=tree.nodes.new('ShaderNodeTexCoord');scale=tree.nodes.new('ShaderNodeVectorMath');scale.operation='SCALE';scale.inputs[3].default_value=18
tree.links.new(coords.outputs['UV'],scale.inputs[0]);tree.links.new(scale.outputs[0],tex.inputs[0]);tree.links.new(tex.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=18);bpy.context.object.data.materials.append(field)
for name,loc,power,size in [('Key',(-3,-5,6),1550,5),('Fill',(3,-1,4),720,3),('Rim',(1,4,3),1150,4)]:
 d=bpy.data.lights.new(name,'AREA');d.energy=power;d.shape='DISK';d.size=size
 o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector((0,0,1))-o.location).to_track_quat('-Z','Y').to_euler()
cam=bpy.data.cameras.new('Actual game geometry inspection')
o=bpy.data.objects.new('Actual game geometry inspection',cam);scene.collection.objects.link(o)
o.location=(.1,-7.1,2.25);o.rotation_euler=(Vector((0,0,.91))-o.location).to_track_quat('-Z','Y').to_euler();cam.lens=62;scene.camera=o
scene.render.resolution_x=1200;scene.render.resolution_y=760;scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG';scene.render.filepath=str(out/'motion.png')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'motion.blend'))
