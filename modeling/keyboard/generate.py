"""Run with Blender 5.0 in background mode or the official bpy module."""
from pathlib import Path
from math import pi, sin, cos
import os
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
TARGET = HERE.parents[1] / 'public/models/keyboard.glb'
TARGET.parent.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = int(os.getenv("SAMPLES", "24"))
scene.cycles.use_denoising = True
scene.cycles.transmission_bounces = 12
scene.cycles.max_bounces = 16
scene.render.resolution_x, scene.render.resolution_y = 1600, 900
scene.render.resolution_percentage = int(os.getenv('SCALE', '100'))
scene.view_settings.view_transform = 'Standard'
bpy.context.preferences.filepaths.save_version = 0


def material(name, color, transmission=0, roughness=.4):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    inputs = m.node_tree.nodes.get('Principled BSDF').inputs
    inputs['Base Color'].default_value = (*color, 1)
    inputs['Transmission Weight'].default_value = transmission
    inputs['IOR'].default_value = 1.49
    inputs['Roughness'].default_value = roughness
    return m


glass = material('Optical glass', (1, 1, 1), 1, .026)
black = material('Ink', (.002, .002, .004), roughness=1)


def link(name, data=None, parent=None, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    obj.location = location
    obj.parent = parent
    return obj


root = link('Keyboard_Root')
shapes = {}


def solid(width, depth=.94, height=.60, radius=.114, bevel=.074, taper=.035):
    # A flat crown, a flared skirt and narrow fillets on both edges.
    if width in shapes:
        return shapes[width]
    verts, faces = [], []
    count = 32
    for side in (-1, 1):
        for j in range(6):
            a = (j if side == 1 else 5-j)*pi/10
            z = side*(height/2-bevel+bevel*sin(a))
            r = radius-bevel*(1-cos(a))
            inset = taper if side == 1 else 0
            start = len(verts)
            for q, (sx, sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
                for i in range(8):
                    t = (q+i/7)*pi/2
                    verts.append((sx*(width/2-radius-inset)+r*cos(t),
                                  sy*(depth/2-radius-inset)+r*sin(t), z))
            if start:
                for i in range(count):
                    u, v = start+i, start+(i+1)%count
                    faces.append((u-count, v-count, v, u))
    faces.extend([tuple(reversed(range(count))), tuple(range(start, start+count))])
    mesh = bpy.data.meshes.new(f'Crystal_{width}')
    mesh.from_pydata(verts, [], faces)
    mesh.materials.append(glass)
    mesh.polygons.foreach_set('use_smooth', [True]*len(faces))
    mesh.update()
    if taper:
        # Prevent the rounded bevel's normals from tilting the flat crown.
        # A zero vector preserves Blender's smooth shading on the other rings.
        mesh.normals_split_custom_set_from_vertices([
            (0, 0, 1) if z >= height/2-1e-6 else (0, 0, 0) for _, _, z in verts
        ])
    shapes[width] = mesh
    return mesh


link('Keyboard_Body', solid(10.94, 5.16, .31, .36, .105, taper=0), root)
icons = {
    'Shift': [[(-.035,-.11),(.035,-.11),(.035,.005),(.08,.005),(0,.11),
               (-.08,.005),(-.035,.005),(-.035,-.11)]],
    'Backspace': [[(-.19,0),(-.1,.108),(.18,.108),(.18,-.108),(-.1,-.108),(-.19,0)],
                  [(-.015,-.046),(.075,.046)],[(-.015,.046),(.075,-.046)]]
}


def legend(key, parent):
    if key == 'Space':
        return
    name = 'Legend_'+key
    if key in icons:
        curve = bpy.data.curves.new(name, 'CURVE')
        curve.dimensions = '3D'
        curve.bevel_depth = .008
        curve.bevel_resolution = 1
        for points in icons[key]:
            s = curve.splines.new('POLY')
            s.points.add(len(points)-1)
            for p, (x,y) in zip(s.points, points):
                p.co = (x,y,0,1)
    else:
        curve = bpy.data.curves.new(name, 'FONT')
        curve.body = key if len(key)==1 else '.' if key=='Period' else key.lower()
        curve.size = .33 if len(key)==1 else .27
        curve.offset = -.003 if len(key)==1 else 0
        curve.align_x = curve.align_y = 'CENTER'
        curve.resolution_u = 8
    obj = link(name, curve, parent, (0,0,.307))
    curve.materials.append(black)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.convert(target='MESH')
    if key not in icons:
        # Center the actual ink bounds rather than the font's line box.
        center = sum((Vector(v) for v in obj.bound_box), Vector())/8
        for v in obj.data.vertices:
            v.co -= center


rows = [list('QWERTYUIOP'), list('ASDFGHJKL'),
        ['Shift', *'ZXCVBNM', 'Backspace'], 'Ctrl Opt Cmd Space Period Enter'.split()]
units = dict(Shift=1.5, Backspace=1.5, Space=4.25, Enter=1.55, Ctrl=1.05, Opt=1.05, Cmd=1.05, Period=1.05)
for row, keys in enumerate(rows):
    x = -sum(units.get(k,1) for k in keys)/2
    for key in keys:
        w = units.get(key,1)
        cap = link('Key_'+key, solid(round(w-.065,3)), root, (x+w/2,1.18-row,.65))
        legend(key, cap)
        x += w

for obj in root.children:
    obj.visible_shadow = False
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=str(TARGET), use_selection=True, export_format='GLB',
                          export_yup=True, export_tangents=False, export_animations=False)
scene.world = bpy.data.worlds.new('Studio')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.77,.78,.85,1)
bpy.ops.mesh.primitive_plane_add(size=100, location=(0,0,-.17))
floor = bpy.context.object
floor.data.materials.append(material('Porcelain', (.89,.89,.94)))
for loc, size, energy in [((-5,-2,7),5,115),((5,2,6),4,95),((0,7,2),8,90)]:
    light = bpy.data.lights.new('Softbox', 'AREA')
    light.energy, light.shape, light.size, light.size_y = energy, 'RECTANGLE', size, 1.5
    panel = link('Softbox', light, location=loc)
    panel.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()
camera = link('Product', bpy.data.cameras.new('Product'))
scene.camera = camera
for view, loc in [('front',(0,-81,108)), ('side',(23,-17,8))]:
    camera.location = loc
    camera.rotation_euler = (Vector((0,0,.24))-camera.location).to_track_quat('-Z','Y').to_euler()
    camera.data.lens = 365 if view == 'front' else 81
    scene.render.filepath = '//'+view+'.png'
    if view == 'front':
        bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'keyboard.blend'))
    scene.render.filepath = str(HERE/(view+'.png'))
    bpy.ops.render.render(write_still=True)
