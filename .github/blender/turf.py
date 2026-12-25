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
scene.cycles.samples = 20
scene.cycles.use_denoising = False
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.world = bpy.data.worlds.new('Daylight')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.81,.90,1.0,1)
scene.world.node_tree.nodes['Background'].inputs[1].default_value = .68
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


# Periodic mown turf: blades crossing the border are replicated into adjacent cells.
# Uniform sky illumination avoids baking a gradient into each repeating square.
grass_materials = [material('Fresh grass %d'%i, (r,g,b)) for i,(r,g,b) in enumerate([
 (.036,.094,.020),(.047,.128,.029),(.079,.158,.035),(.054,.132,.027),
 (.089,.189,.049),(.113,.205,.052),(.035,.106,.017),(.064,.153,.036),
 (.110,.139,.047),(.035,.086,.018)])]
soil=material('Root zone',(.031,.052,.012))
ground=mesh('Root zone',[(-.7,-.7,0),(.7,-.7,0),(.7,.7,0),(-.7,.7,0)],[(0,1,2,3)],[soil])
verts=[]; faces=[]; ids=[]
for i in range(82000):
    x,y=random.uniform(-.5,.5),random.uniform(-.5,.5)
    angle=random.random()*math.tau; w,h=random.uniform(.00085,.0022),random.uniform(.014,.032)
    c,s=math.cos(angle),math.sin(angle); bend=random.uniform(.006,.019); mid=random.randrange(len(grass_materials))
    for dx in ([0,1] if x<-.38 else [0,-1] if x>.38 else [0]):
        for dy in ([0,1] if y<-.38 else [0,-1] if y>.38 else [0]):
            a,b=x+dx,y+dy; j=len(verts)
            verts.extend([(a-c*w,b-s*w,0),(a+c*w,b+s*w,0),
                (a-c*w*.68-s*bend*.35,b-s*w*.68+c*bend*.35,h*.57),
                (a+c*w*.68-s*bend*.35,b+s*w*.68+c*bend*.35,h*.57),
                (a-s*bend,b+c*bend,h)])
            faces.extend([(j,j+1,j+3,j+2),(j+2,j+3,j+4)])
            ids.extend([mid,mid])
turf=mesh('Periodic mown grass',verts,faces,grass_materials)
turf.data.polygons.foreach_set('material_index',ids)
eye=camera('Orthographic turf bake',(0,0,2),(0,0,0),1.0)
render('turf-next',1024,1024)
eye.data.type='PERSP';eye.data.lens=52
eye.location=(.46,-.61,.23);eye.rotation_euler=(Vector((0,0,.025))-eye.location).to_track_quat('-Z','Y').to_euler()
area('Low stadium sun',(-1.2,-1.7,2.6),(0,0,0),165,1.4)
scene.view_settings.view_transform='AgX'
render('turf-next-preview',960,600)
print('BLENDER_TURF_READY',bpy.app.version_string)
