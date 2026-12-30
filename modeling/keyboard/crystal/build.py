"""Run in a separate Blender 5.0.1 process. Keep the source keyboard intact."""
from math import sin, cos, pi, radians
from pathlib import Path
import os
import bpy
from mathutils import Vector

HERE = Path(__file__).resolve().parent
WEB = HERE.parents[2] / 'public/models'
draft = os.getenv('DRAFT') == '1'
bpy.ops.wm.open_mainfile(filepath=str(HERE.parent / 'keyboard.blend'), load_ui=False, use_scripts=False)
scene = bpy.context.scene
root = bpy.data.objects['Keyboard_Root']
camera = scene.camera
glass = bpy.data.objects['Key_Q'].data.materials[0]
glass.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .038
profiles = {}


def crystal(width, depth, height, corner, bevel, taper):
    """Rounded perimeter rings with a broad shoulder and a narrower foot."""
    if width in profiles:
        return profiles[width]
    vertices, faces = [], []
    steps = 10
    count = 4 * steps
    for side in (-1, 1):
        fillet = bevel if side > 0 else bevel * .76
        for j in range(8):
            angle = (j if side > 0 else 7-j) * pi / 14
            z = side * (height/2 - fillet * (1-sin(angle)))
            radius = corner - fillet * (1-cos(angle))
            inset = taper if side > 0 else 0
            start = len(vertices)
            for q, (sx, sy) in enumerate(((1,1),(-1,1),(-1,-1),(1,-1))):
                for i in range(steps):
                    t = (q + i/(steps-1)) * pi/2
                    vertices.append((sx*(width/2-corner-inset) + radius*cos(t),
                                     sy*(depth/2-corner-inset) + radius*sin(t), z))
            if start:
                for i in range(count):
                    a, b = start+i, start+(i+1)%count
                    faces.append((a-count, b-count, b, a))
    faces.extend([tuple(reversed(range(count))), tuple(range(start, start+count))])
    mesh = bpy.data.meshes.new(f'Polished_{width:.3f}')
    mesh.from_pydata(vertices, [], faces)
    mesh.materials.append(glass)
    mesh.polygons.foreach_set('use_smooth', [True]*len(faces))
    mesh.update()
    mesh.normals_split_custom_set_from_vertices([
        (0,0,1 if z > 0 else -1) if abs(z) > height/2-1e-6 else (0,0,0)
        for _, _, z in vertices
    ])
    profiles[width] = mesh
    return mesh


bpy.ops.object.select_all(action='DESELECT')
for obj in [root, *root.children_recursive]:
    obj.select_set(True)
for part in root.children:
    if part.name == 'Keyboard_Body':
        part.data = crystal(10.61, 4.36, .31, .68, .134, 0)
    else:
        units = round(part.dimensions.x + .065, 2)
        part.data = crystal(units*.975-.028, .892, .47, .215, .158, .018)
        part.location = (part.location.x*.975, part.location.y*.92+.045, .65)
        part.rotation_euler.x = radians(5)
        for label in part.children:
            label.location.z = .242
            label.scale = (.94, .94, .94)
    part.visible_shadow = False

# Same 12.1 x 5.5 field at the origin as the Three.js camera.
angle = radians(23)
camera.location = (0, -22*sin(angle), 22*cos(angle))
camera.rotation_euler = (-camera.location).to_track_quat('-Z', 'Y').to_euler()
camera.data.lens = camera.data.sensor_width * 22 / 12.1
scene.render.resolution_x, scene.render.resolution_y = 2200, 1000
scene.render.resolution_percentage = 40 if draft else 100
scene.cycles.samples = 12 if draft else 48
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 20
scene.cycles.transmission_bounces = 16
scene.cycles.sample_clamp_indirect = 6
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.14,.155,.21,1)
floor = next(o for o in scene.objects if o.type == 'MESH' and not o.parent)
surface = floor.data.materials[0].node_tree.nodes['Principled BSDF'].inputs
surface['Emission Color'].default_value = (.98,.98,1,1)
surface['Emission Strength'].default_value = .34
for obj in list(scene.objects):
    if obj.type == 'LIGHT':
        bpy.data.objects.remove(obj, do_unlink=True)
for loc, width, height, power, color in [
    ((0,4,6), 12,.42,25,(.92,.96,1)),
    ((-6,-2,6), 6,.45,85,(1,.94,.86)),
    ((6,1,5), 5,.6,80,(.77,.87,1)),
    ((0,6,2), 10,.55,85,(.9,.93,1)),
    ((0,-6,1), 9,.35,45,(1,.96,.91)),
]:
    light = bpy.data.lights.new('Ribbon', 'AREA')
    light.shape, light.size, light.size_y = 'RECTANGLE', width, height
    light.energy, light.color = power * .7, color
    panel = bpy.data.objects.new('Panel', light)
    scene.collection.objects.link(panel)
    panel.location = loc
    panel.rotation_euler = (-Vector(loc)).to_track_quat('-Z','Y').to_euler()

if not draft:
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.export_scene.gltf(filepath=str(WEB/'crystal.glb'), use_selection=True,
                              export_yup=True, export_animations=False)
    scene.render.filepath = '//preview.png'
    bpy.ops.wm.save_as_mainfile(filepath=str(HERE/'crystal.blend'))
    # Legends are separate live meshes. Do not bake a second copy into the light map.
    for obj in root.children_recursive:
        if obj.name.startswith('Legend_'):
            obj.hide_render = True
    scene.render.image_settings.file_format = 'WEBP'
    scene.render.image_settings.quality = 97
scene.render.filepath = str(HERE/'draft.png' if draft else WEB/'crystal.webp')
bpy.ops.render.render(write_still=True)
