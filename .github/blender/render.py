"""Original environment material recipe. Execute with headless Blender on Actions."""
import bpy
import math
import random
import sys
from pathlib import Path

out = Path(sys.argv[sys.argv.index("--") + 1]).resolve()
out.mkdir(parents=True, exist_ok=True)
random.seed(8726)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = 12
scene.cycles.use_denoising = False
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.world = bpy.data.worlds.new('Daylight')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.63,.73,.9,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .45
scene.view_settings.view_transform = 'Standard'
from mathutils import Vector

def material(name, col, rough=.85):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*col,1)
    m.use_nodes = True
    s = m.node_tree.nodes.get('Principled BSDF')
    s.inputs['Base Color'].default_value = (*col,1)
    s.inputs['Roughness'].default_value = rough
    return m

def mesh(name, vertices, faces, mats):
    data = bpy.data.meshes.new(name)
    data.from_pydata(vertices, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    for m in mats: data.materials.append(m)
    return obj

def area(name, location, target, power, size):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = power
    data.shape = 'DISK'
    data.size = size
    ob = bpy.data.objects.new(name, data)
    scene.collection.objects.link(ob)
    ob.location = location
    ob.rotation_euler = (Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
    return ob

def camera(name, location, target, ortho=None, lens=50):
    data = bpy.data.cameras.new(name)
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (Vector(target)-obj.location).to_track_quat('-Z','Y').to_euler()
    if ortho: data.type = 'ORTHO'; data.ortho_scale = ortho
    else: data.lens = lens
    scene.camera = obj
    return obj

def render(name, width, height):
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.filepath = str(out / (name + '.png'))
    bpy.ops.render.render(write_still=True)

# A turf tile has individual bent blades, multiple naturally muted greens and actual micro shadows.
grass_materials = [material('Turf %d'%i, (r,g,b)) for i,(r,g,b) in enumerate([
    (.034,.095,.018),(.045,.125,.023),(.076,.155,.027),(.055,.14,.027),
    (.092,.19,.039),(.106,.21,.046),(.037,.102,.016),(.066,.16,.031)])]
soil=material('Root zone',(.035,.059,.015))
ground=mesh('Root zone',[(-.72,-.72,0),(.72,-.72,0),(.72,.72,0),(-.72,.72,0)],[(0,1,2,3)],[soil])
verts=[]; faces=[]; ids=[]
# Approximately 55,000 overlapping blades over the 1.2 m area; render the central metre.
for i in range(55000):
    x,y = random.uniform(-.62,.62),random.uniform(-.62,.62)
    angle = random.random()*math.tau
    w,h = random.uniform(.0011,.0033),random.uniform(.015,.036)
    c,s = math.cos(angle),math.sin(angle)
    bend = random.uniform(.004,.023)
    j=len(verts)
    verts.extend([(x-c*w,y-s*w,0),(x+c*w,y+s*w,0),
                  (x-c*w*.68-s*bend*.35,y-s*w*.68+c*bend*.35,h*.57),
                  (x+c*w*.68-s*bend*.35,y+s*w*.68+c*bend*.35,h*.57),
                  (x-s*bend,y+c*bend,h)])
    faces.extend([(j,j+1,j+3,j+2),(j+2,j+3,j+4)])
    ids.extend([random.randrange(len(grass_materials))]*2)
turf=mesh('Individual grass blades',verts,faces,grass_materials)
turf.data.polygons.foreach_set('material_index',ids)
light=area('Diffuse sky',(1,-.6,2.5),(0,0,0),210,3.2)
eye=camera('Turf material baking',(0,0,2),(0,0,0),1.0)
render('turf',768,768)
# Close oblique view for inspecting the truth of the material before publishing.
eye.data.type='PERSP';eye.data.lens=45
eye.location=(.55,-.82,.37);eye.rotation_euler=(Vector((0,0,.014))-eye.location).to_track_quat('-Z','Y').to_euler()
scene.view_settings.view_transform='AgX'
scene.cycles.samples=24
render('turf-preview',1000,650)
bpy.data.objects.remove(turf,do_unlink=True)
bpy.data.objects.remove(ground,do_unlink=True)
bpy.data.objects.remove(light,do_unlink=True)
bpy.data.objects.remove(eye,do_unlink=True)

# Render an original woven textile material height tile. It carries no logos or garment art.
def wave(tree, vec, axis, scale):
    n=tree.nodes.new('ShaderNodeTexWave')
    n.wave_type='BANDS';n.bands_direction=axis;n.wave_profile='SIN'
    n.inputs['Scale'].default_value=scale
    n.inputs['Distortion'].default_value=.06
    tree.links.new(vec,n.inputs['Vector'])
    return n.outputs['Color']
cloth=material('Woven performance fabric',(.5,.5,.5))
tree=cloth.node_tree
coord=tree.nodes.new('ShaderNodeTexCoord')
x=wave(tree,coord.outputs['UV'],'X',27)
y=wave(tree,coord.outputs['UV'],'Y',27)
combine=tree.nodes.new('ShaderNodeMath');combine.operation='MULTIPLY'
tree.links.new(x,combine.inputs[0]);tree.links.new(y,combine.inputs[1])
em=tree.nodes.new('ShaderNodeEmission')
tree.links.new(combine.outputs[0],em.inputs['Color'])
em.inputs['Strength'].default_value=1
tree.links.new(em.outputs[0],tree.nodes.get('Material Output').inputs['Surface'])
bpy.ops.mesh.primitive_plane_add(size=1)
tile=bpy.context.object;tile.data.materials.append(cloth)
camera('Textile material baking',(0,0,2),(0,0,0),1.0)
scene.cycles.samples=4
scene.view_settings.view_transform='Standard'
render('weave',512,512)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'materials.blend'))
print('BLENDER_MATERIALS_READY',bpy.app.version_string)

# Original game athletes, evaluated from the live rig and posed by the game engine.
# The inspection scene makes model limitations visible at real-world scale.
import json
bpy.data.objects.remove(tile,do_unlink=True)
scene.cycles.samples=24
scene.view_settings.view_transform='AgX'
skin=material('Game vertex colors',(.5,.5,.5),.66)
tree=skin.node_tree
attr=tree.nodes.new('ShaderNodeVertexColor')
attr.layer_name='GameColor'
bsdf=tree.nodes.get('Principled BSDF')
tree.links.new(attr.outputs['Color'],bsdf.inputs['Base Color'])
noise=tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=260
bump=tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.13;bump.inputs['Distance'].default_value=.0018
tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);tree.links.new(bump.outputs[0],bsdf.inputs['Normal'])
for i,person in enumerate(json.loads((out/'pose.json').read_text())):
    faces=[person['indices'][j:j+3] for j in range(0,len(person['indices']),3)]
    ob=mesh('Game athlete %d'%i,person['vertices'],faces,[skin])
    colors=ob.data.color_attributes.new(name='GameColor',type='FLOAT_COLOR',domain='POINT')
    colors.data.foreach_set('color',[f for rgba in person['colors'] for f in rgba])
    for polygon in ob.data.polygons: polygon.use_smooth=True

field=material('Football turf',(.07,.17,.03))
tree=field.node_tree
coord=tree.nodes.new('ShaderNodeTexCoord')
mult=tree.nodes.new('ShaderNodeVectorMath');mult.operation='SCALE';mult.inputs[3].default_value=18
tree.links.new(coord.outputs['UV'],mult.inputs[0])
image=tree.nodes.new('ShaderNodeTexImage');image.image=bpy.data.images.load(str(out/'turf.png'))
image.image.pack()
tree.links.new(mult.outputs[0],image.inputs['Vector'])
tree.links.new(image.outputs['Color'],tree.nodes.get('Principled BSDF').inputs['Base Color'])
bpy.ops.mesh.primitive_plane_add(size=18)
bpy.context.object.data.materials.append(field)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=.11,location=(.1,-.29,.112))
ball=bpy.context.object
lightball=material('Ivory synthetic leather',(.78,.8,.78),.47)
darkball=material('Graphite panels',(.028,.032,.041),.5)
ball.data.materials.append(lightball);ball.data.materials.append(darkball)
for p in ball.data.polygons:
    p.material_index=1 if p.index%11<3 else 0
    p.use_smooth=True
area('Open sky key',(-3,-3,5),(0,0,1),1200,5)
area('Stadium rim light',(2.5,2.5,3.8),(0,0,1),550,3)
camera('Pitchside inspection',(3.2,-6.4,1.55),(-.1,0,.93),lens=55)
render('athletes-preview',1100,700)
bpy.ops.wm.save_as_mainfile(filepath=str(out/'athletes-review.blend'))
