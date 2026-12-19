# Neo's room: builds a small bedroom in Blender and renders it in a toon style (cel shading + ink lines) for the 2D
# home page. The 3D stays offline: the site only gets the rendered pictures.
# Run from the repo root:
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P room/build_room.py
# Env: OUT=room/out (render folder), W=1600 H=1000 (render size).
import bpy, math, os
from mathutils import Vector

ROOT = os.getcwd()
OUT = os.path.join(ROOT, os.environ.get('OUT', 'room/out')); os.makedirs(OUT, exist_ok=True)
POSTER = float(os.environ.get('POSTER', 0.09))
W, H = int(os.environ.get('W', 1600)), int(os.environ.get('H', 1000))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ── palette: denim, cream and warm wood, with the coin's gold as the accent ──
def hexc(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
P = dict(wall=hexc('e9dcc3'), wall2=hexc('d9c8aa'), trim=hexc('f6efe2'), floor=hexc('a8714a'), floor2=hexc('8e5d3c'),
         denim=hexc('3d5a80'), denim2=hexc('2b4162'), cream=hexc('f4ead5'), wood=hexc('7a4e2d'), gold=hexc('d4a537'),
         cork=hexc('b98b5b'), paper=hexc('fbf8f1'), red=hexc('c2453d'), ink=hexc('1d1a24'), sky=hexc('9cc7e8'),
         screen=hexc('5b8fd1'), green=hexc('4f7a5a'))

# ── toon material: light → 3 flat bands → times the base colour (or texture), shown as emission ──
def toon(name, color=(1, 1, 1), image=None, bands=(0.62, 0.84, 1.0), glow=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); dif = N('ShaderNodeBsdfDiffuse'); s2r = N('ShaderNodeShaderToRGB')
    ramp = N('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (bands[0],) * 3 + (1,)
    e[1].position = 0.12; e[1].color = (bands[1],) * 3 + (1,); e3 = e.new(0.45); e3.color = (bands[2],) * 3 + (1,)
    mul = N('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    em = N('ShaderNodeEmission')
    L(dif.outputs[0], s2r.inputs[0]); L(s2r.outputs['Color'], ramp.inputs['Fac']); L(ramp.outputs['Color'], mul.inputs['A'])
    if image:
        t = N('ShaderNodeTexImage'); t.image = image
        q = N('ShaderNodeVectorMath'); q.operation = 'SNAP'; q.inputs[1].default_value = (POSTER,) * 3   # flat paint: few tones
        L(t.outputs['Color'], q.inputs[0]); L(q.outputs['Vector'], mul.inputs['B'])
    else:
        mul.inputs['B'].default_value = (*color, 1)
    L(mul.outputs['Result'], em.inputs['Color'])
    if glow:                                           # screens and the sky: flat colour, ignores the light
        L_ = em; em.inputs['Strength'].default_value = 1
        mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; mix.inputs['Factor'].default_value = glow
        L(mul.outputs['Result'], mix.inputs['A']); mix.inputs['B'].default_value = (*color, 1); L(mix.outputs['Result'], em.inputs['Color'])
    L(em.outputs[0], out.inputs['Surface'])
    return m

M = {k: toon(k, v) for k, v in P.items()}
M['sky'] = toon('skyglow', P['sky'], glow=1.0); M['screen'] = toon('screenglow', P['screen'], glow=0.85)

def box(size, loc, m, name='box', rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.name = name; o.scale = size; o.data.materials.append(m)
    bpy.ops.object.transform_apply(scale=True); return o
def cyl(r, h, loc, m, name='cyl', rot=(0, 0, 0), seg=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, rotation=rot, vertices=seg)
    o = bpy.context.active_object; o.name = name; o.data.materials.append(m); return o
def bevel(o, w=0.012):
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = w; b.segments = 2; return o

# ── the room: a corner, 4.6 m wide, 3.6 m deep, 2.7 m high (x right, y away from the camera, z up) ──
RW, RD, RH = 4.6, 3.6, 2.7
box((RW, RD, 0.1), (0, RD / 2 - 0.6, -0.05), M['floor'], 'floor')
for i in range(-11, 12):                               # floorboards: thin dark seams
    box((0.008, RD, 0.002), (i * 0.2, RD / 2 - 0.6, 0.001), M['floor2'], 'seam')
box((RW, 0.1, RH), (0, RD - 0.55, RH / 2), M['wall'], 'back_wall')
box((0.1, RD, RH), (-RW / 2, RD / 2 - 0.6, RH / 2), M['wall2'], 'left_wall')
box((RW, 0.04, 0.12), (0, RD - 0.62, 0.06), M['trim'], 'skirting')
box((0.04, RD, 0.12), (-RW / 2 + 0.07, RD / 2 - 0.6, 0.06), M['trim'], 'skirting_l')
BACK = RD - 0.6                                        # front face of the back wall

# window (right of centre), sky behind it
WX, WZ, WW, WH = 1.15, 1.55, 1.1, 1.2
box((WW + 0.5, 0.02, WH + 0.5), (WX, BACK + 0.6, WZ), M['sky'], 'sky')
for dx in (-WW / 2, WW / 2):
    box((0.07, 0.1, WH + 0.07), (WX + dx, BACK, WZ), M['trim'], 'win_side')
for dz in (-WH / 2, WH / 2):
    box((WW + 0.07, 0.1, 0.07), (WX, BACK, WZ + dz), M['trim'], 'win_rail')
box((0.04, 0.06, WH), (WX, BACK, WZ), M['trim'], 'win_mullion'); box((WW, 0.06, 0.04), (WX, BACK, WZ), M['trim'], 'win_transom')
box((WW + 0.3, 0.2, 0.05), (WX, BACK - 0.08, WZ - WH / 2 - 0.05), M['trim'], 'sill')
# cut the window hole: a boolean on the back wall
hole = box((WW, 0.4, WH), (WX, BACK + 0.05, WZ), M['trim'], 'hole'); hole.display_type = 'WIRE'
bw = bpy.data.objects['back_wall']; mod = bw.modifiers.new('win', 'BOOLEAN'); mod.object = hole; mod.operation = 'DIFFERENCE'
hole.hide_render = True

# desk against the back wall, left
DX = -1.05
bevel(box((1.4, 0.62, 0.05), (DX, BACK - 0.34, 0.76), M['wood'], 'desk_top'))
for sx in (-0.66, 0.66):
    for sy in (-0.27, 0.27):
        box((0.05, 0.05, 0.74), (DX + sx, BACK - 0.34 + sy, 0.37), M['wood'], 'desk_leg')
bevel(box((0.45, 0.58, 0.32), (DX + 0.43, BACK - 0.34, 0.57), M['wood'], 'drawers'))
# laptop: base + open screen with a retro-desktop blue glow
bevel(box((0.36, 0.25, 0.018), (DX - 0.1, BACK - 0.36, 0.795), M['ink'], 'laptop_base'), 0.005)
bevel(box((0.36, 0.015, 0.24), (DX - 0.1, BACK - 0.22, 0.915), M['ink'], 'laptop_lid', rot=(math.radians(-12), 0, 0)), 0.005)
box((0.33, 0.004, 0.21), (DX - 0.1, BACK - 0.232, 0.915), M['screen'], 'laptop_screen', rot=(math.radians(-12), 0, 0))
# desk lamp
cyl(0.07, 0.02, (DX - 0.55, BACK - 0.25, 0.79), M['denim'], 'lamp_base')
cyl(0.012, 0.38, (DX - 0.55, BACK - 0.25, 0.98), M['denim'], 'lamp_arm')
cyl(0.09, 0.12, (DX - 0.5, BACK - 0.3, 1.16), M['denim'], 'lamp_shade', rot=(math.radians(35), 0, 0))
# papers stack (research) and the coin
for i in range(5):
    box((0.21, 0.29, 0.006), (DX + 0.3, BACK - 0.4, 0.79 + i * 0.007), M['paper'], 'paper', rot=(0, 0, math.radians(i * 4 - 8)))

# corkboard above the desk with the résumé and notes pinned on it
bevel(box((1.0, 0.03, 0.7), (DX, BACK - 0.02, 1.55), M['trim'], 'cork_frame'))
box((0.92, 0.035, 0.62), (DX, BACK - 0.025, 1.55), M['cork'], 'cork')
box((0.25, 0.01, 0.33), (DX - 0.22, BACK - 0.05, 1.56), M['paper'], 'resume', rot=(0, math.radians(3), 0))
for (x, z, c) in ((0.08, 1.7, 'gold'), (0.28, 1.45, 'denim'), (0.2, 1.72, 'red'), (0.35, 1.68, 'paper')):
    box((0.13, 0.01, 0.13), (DX + x, BACK - 0.05, z), M[c], 'note', rot=(0, math.radians(x * 30 - 5), 0))

# poster on the back wall, between the corkboard and the window
box((0.5, 0.01, 0.7), (-0.05, BACK - 0.01, 1.6), M['denim2'], 'poster')
box((0.36, 0.012, 0.36), (-0.05, BACK - 0.012, 1.68), M['gold'], 'poster_mark')

# shelf on the left wall with the toy car
bevel(box((0.25, 1.1, 0.03), (-RW / 2 + 0.17, 0.75, 1.45), M['wood'], 'shelf'))
# postcards / map on the left wall
for i, (y, z) in enumerate(((0.2, 1.95), (0.55, 2.0), (0.9, 1.9), (0.4, 1.72), (0.75, 1.75))):
    box((0.01, 0.24, 0.16), (-RW / 2 + 0.06, y, z), M[('paper', 'sky', 'gold', 'cream', 'red')[i]], 'postcard', rot=(math.radians(i * 3 - 6), 0, 0))

# bed on the right
BX = 1.55
bevel(box((1.0, 2.0, 0.3), (BX, BACK - 1.0, 0.25), M['wood'], 'bed_frame'))
bevel(box((0.96, 1.95, 0.18), (BX, BACK - 1.0, 0.48), M['cream'], 'mattress'), 0.04)
bevel(box((0.98, 1.3, 0.06), (BX, BACK - 1.3, 0.58), M['denim'], 'blanket'), 0.03)
bevel(box((0.6, 0.3, 0.12), (BX, BACK - 0.2, 0.62), M['trim'], 'pillow'), 0.05)
bevel(box((1.04, 0.06, 0.8), (BX, BACK - 0.02, 0.45), M['wood'], 'headboard'))

# rug and chair
cyl(1.0, 0.01, (-0.3, 0.9, 0.006), M['denim2'], 'rug', seg=64).scale = (1.2, 0.75, 1)
cyl(0.86, 0.012, (-0.3, 0.9, 0.008), M['denim'], 'rug_in', seg=64).scale = (1.2, 0.75, 1)

# ── models ──
def load(f):
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'storage', 'loft', f))
    new = [o for o in bpy.data.objects if o not in before]
    for o in new:                                      # swap their PBR materials for toon ones that keep the texture
        if o.type != 'MESH': continue
        for i, ms in enumerate(o.material_slots):
            img = next((n.image for n in ms.material.node_tree.nodes if n.type == 'TEX_IMAGE' and n.image and 'col' not in n.image.name.lower() and n.outputs[0].links and n.outputs[0].links[0].to_socket.name == 'Base Color'), None)
            img = img or next((n.image for n in ms.material.node_tree.nodes if n.type == 'TEX_IMAGE'), None)
            o.material_slots[i].material = toon(ms.material.name + '_toon', image=img)
    roots = [o for o in new if o.parent is None]
    return new, roots

# Neo, sitting on the edge of the bed, facing the room
neo, roots = load('neo.glb')
for o in neo:
    if o.name.startswith('Icosphere'): o.hide_render = True     # the intro's environment sphere
arm = next(o for o in neo if o.type == 'ARMATURE')
sit = bpy.data.actions.get(os.environ.get('POSE', 'neo_sit'))
arm.animation_data_create(); arm.animation_data.action = sit
if arm.animation_data.action_slot is None and sit.slots: arm.animation_data.action_slot = sit.slots[0]
for r in roots:
    r.scale = Vector(r.scale) * float(os.environ.get('NEO_S', 1.8))
    r.location = (float(os.environ.get('NEO_X', -0.2)), float(os.environ.get('NEO_Y', 1.15)), float(os.environ.get('NEO_Z', 0.0)))
    r.rotation_euler = (math.radians(90), 0, math.radians(float(os.environ.get('NEO_R', 10))))
sc.frame_set(0); bpy.context.view_layer.update()
def bounds(objs):                                      # world-space bounds of the posed meshes
    dg = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in objs:
        if o.type == 'MESH' and not o.hide_render:
            e = o.evaluated_get(dg); pts += [e.matrix_world @ v.co for v in e.to_mesh().vertices]; e.to_mesh_clear()
    return Vector([min(p[i] for p in pts) for i in range(3)]), Vector([max(p[i] for p in pts) for i in range(3)])
lo, hi = bounds(neo)
print('NEO bounds', [round(v, 2) for v in lo], [round(v, 2) for v in hi])
for r in roots: r.location.z -= lo.z                  # feet on the floor

# the hackathon coin on the desk, the toy car on the shelf
coin, roots = load('coin.glb')
for r in roots: r.scale = (0.11,) * 3; r.location = (DX + 0.25, BACK - 0.15, 0.85); r.rotation_euler = (math.radians(90), 0, math.radians(-25))
car, roots = load('car.glb')
for r in roots: r.scale = (0.34,) * 3; r.location = (-RW / 2 + 0.17, 0.75, 1.535); r.rotation_euler = (math.radians(90), 0, math.radians(90))

# ── light: warm sun through the window, a soft fill from the camera side ──
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(55), math.radians(-18), math.radians(200)))
sun = bpy.context.active_object; sun.data.energy = 4; sun.data.angle = math.radians(3)
bpy.ops.object.light_add(type='SUN', rotation=(math.radians(70), 0, math.radians(-15)))
fill = bpy.context.active_object; fill.data.energy = 1.2

# ── camera: looking into the corner, a little above eye height ──
bpy.ops.object.camera_add(location=(0.15, -2.6, 1.6))
cam = bpy.context.active_object; cam.data.lens = 24; sc.camera = cam
t = cam.constraints.new('TRACK_TO'); bpy.ops.object.empty_add(location=(0.0, 1.6, 1.15)); t.target = bpy.context.active_object

# ── render: EEVEE, flat colour, Freestyle ink lines ──
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except TypeError: pass
sc.view_settings.view_transform = 'Standard'
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.render.film_transparent = False
sc.world = bpy.data.worlds.new('w'); sc.world.use_nodes = True
sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*P['wall'], 1)
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = float(os.environ.get('LINE', 1.6))
ls = bpy.context.view_layer.freestyle_settings.linesets[0]
ls.select_by_visibility = True; ls.select_silhouette = ls.select_border = ls.select_crease = True
bpy.context.view_layer.freestyle_settings.crease_angle = math.radians(115)   # box edges yes, Neo's dense mesh no
ls.linestyle = ls.linestyle or bpy.data.linestyles.new('ink')
ls.linestyle.color = P['ink']; ls.linestyle.alpha = 0.9
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, os.environ.get('NAME', 'look-test.png'))
bpy.ops.render.render(write_still=True)
print('WROTE', sc.render.filepath)
