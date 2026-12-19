# Renders Neo as a toon cutout (cel shading + ink line, transparent background) to stand in the SoHo street photo.
# The camera matches the photo: eye height about 1.5 m, looking level, so his eye line sits on the photo's horizon.
# Run from the repo root:
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P street/render_neo.py
# Writes street/out/frames/{front,back,side}_0..7.png (the walk cycle), idle_0.png and swim_0..5.png (treading water,
# arms out, sculling), then street/pack_sprites.py packs them into sprite sheets. ONLY=swim renders just one sheet. Env: H=560 (frame height, px) LINE=0.8 (ink line width, px; 0 = no line)
import bpy, math, os
from mathutils import Vector, Matrix

ROOT = os.getcwd(); OUT = os.path.join(ROOT, 'street', 'out'); os.makedirs(OUT, exist_ok=True)
E = os.environ.get
POSTER = float(E('POSTER', 0.07))
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

def toon(name, image, bands=(0.55, 0.8, 1.0)):        # light → 3 flat bands × posterized texture, as emission
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); dif = N('ShaderNodeBsdfDiffuse'); s2r = N('ShaderNodeShaderToRGB')
    ramp = N('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (bands[0],) * 3 + (1,)
    e[1].position = 0.12; e[1].color = (bands[1],) * 3 + (1,); e.new(0.45).color = (bands[2],) * 3 + (1,)
    t = N('ShaderNodeTexImage'); t.image = image
    q = N('ShaderNodeVectorMath'); q.operation = 'SNAP'; q.inputs[1].default_value = (POSTER,) * 3
    mul = N('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    em = N('ShaderNodeEmission')
    L(dif.outputs[0], s2r.inputs[0]); L(s2r.outputs['Color'], ramp.inputs['Fac']); L(ramp.outputs['Color'], mul.inputs['A'])
    L(t.outputs['Color'], q.inputs[0]); L(q.outputs['Vector'], mul.inputs['B'])
    L(mul.outputs['Result'], em.inputs['Color']); L(em.outputs[0], out.inputs['Surface'])
    return m

bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'storage', 'loft', 'neo.glb'))
objs = list(bpy.data.objects)
for o in objs:
    if o.name.startswith('Icosphere'): o.hide_render = True
    if o.type == 'MESH':
        for i, ms in enumerate(o.material_slots):
            nodes = ms.material.node_tree.nodes
            img = next((n.image for n in nodes if n.type == 'TEX_IMAGE' and any(l.to_socket.name == 'Base Color' for l in n.outputs[0].links)), None)
            o.material_slots[i].material = toon(ms.material.name + '_toon', img or next(n.image for n in nodes if n.type == 'TEX_IMAGE'))
arm = next(o for o in objs if o.type == 'ARMATURE')
act = bpy.data.actions['neo_slow_walk']
arm.animation_data_create()
root = next(o for o in objs if o.parent is None and o.type in ('ARMATURE', 'EMPTY'))
bpy.ops.object.empty_add(location=(0, 0, 0)); turn = bpy.context.active_object   # the animation drives the root's own
root.parent = turn; turn.scale = (1.8,) * 3           # transform, so turn and scale a parent instead (0.97 m → 1.75 m)
turn.rotation_euler = (0, 0, 0)
idle = bpy.data.actions['neo_idle']

def pose(action, frame, rot):
    arm.animation_data.action = action
    if action.slots: arm.animation_data.action_slot = action.slots[0]
    turn.rotation_euler = (0, 0, math.radians(rot))
    sc.frame_set(frame); bpy.context.view_layer.update()
def lowest():
    dg = bpy.context.evaluated_depsgraph_get(); z = 1e9
    for o in objs:
        if o.type == 'MESH' and not o.hide_render:
            ev = o.evaluated_get(dg); z = min(z, min((ev.matrix_world @ v.co).z for v in ev.to_mesh().vertices)); ev.to_mesh_clear()
    return z

# every sprite shares one framing, so the feet land on the same line in every frame: ground the lowest foot of the cycle
WALK_FRAMES = [round(i * 56 / 8) for i in range(8)]   # 8 steps of the 56-frame slow walk
low = []
for f in WALK_FRAMES: pose(act, f, 0); low.append(lowest())
pose(idle, 0, 0); low.append(lowest())
turn.location.z -= min(low)

# dusk light: cool sky from above-left, warm streetlamp from the right
def sun(rot, energy, color):
    bpy.ops.object.light_add(type='SUN', rotation=[math.radians(a) for a in rot])
    l = bpy.context.active_object.data; l.energy = energy; l.color = color; l.angle = math.radians(4)
sun((50, 0, -40), 2.4, (0.85, 0.92, 1.0))
sun((70, 0, 70), 1.8, (1.0, 0.82, 0.55))

# level orthographic camera, 1.9 m of height with the ground at the bottom edge
SPAN, ASPECT = 1.9, float(E('ASPECT', 0.62))
bpy.ops.object.camera_add(location=(0, -6, SPAN / 2 - 0.01), rotation=(math.radians(90), 0, 0))
cam = bpy.context.active_object; sc.camera = cam
cam.data.type = 'ORTHO'; cam.data.ortho_scale = SPAN; cam.data.sensor_fit = 'VERTICAL'
H = int(E('H', 560)); W = int(H * ASPECT)
sc.render.resolution_x, sc.render.resolution_y = W, H

for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except TypeError: pass
sc.view_settings.view_transform = 'Standard'
sc.render.film_transparent = True
sc.world = bpy.data.worlds.new('w')
# a light touch of ink: thin silhouette only, dark brown, half see-through
sc.render.use_freestyle = float(E('LINE', 0.8)) > 0
sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = float(E('LINE', 0.8))
fs = bpy.context.view_layer.freestyle_settings
ls = fs.linesets[0]; ls.select_silhouette = True; ls.select_border = ls.select_crease = False
ls.linestyle = ls.linestyle or bpy.data.linestyles.new('ink'); ls.linestyle.color = (0.12, 0.08, 0.06); ls.linestyle.alpha = 0.55
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

# treading water: the idle pose with the arms posed by hand, upper arms out and down, forearms forward, sculling in and out
SWIM_FRAMES = 6
def aim(bones):                                        # point each bone (armature space: y up, z his front) along a direction
    for bone, d in bones:
        pb = arm.pose.bones['mixamorig:' + bone]; bpy.context.view_layer.update()
        m = pb.matrix.copy(); y = Vector((m[0][1], m[1][1], m[2][1]))
        r = y.rotation_difference(Vector(d).normalized()).to_matrix()
        pb.matrix = Matrix.Translation(m.to_translation()) @ (r @ m.to_3x3()).to_4x4()
    bpy.context.view_layer.update()
# on a wall, facing out: side-on to a wall on his left (screen right; mirrored for walls on the left), the wall hand
# up gripping it, the free arm out, knees bent and both feet on the wall, leaning away from it; two frames of breathing
def cling(phase, rot=-18):
    pose(idle, 0, rot); arm.animation_data.action = None
    p = phase
    aim([('Spine', (-0.12, 0.99, 0.05)), ('Spine1', (-0.16, 0.98, 0.08)), ('Spine2', (-0.12, 0.98, 0.1)), ('Head', (0.08, 0.99, 0.08)),
         ('LeftArm', (0.62, 0.66, 0.15)), ('LeftForeArm', (0.5, 0.82 - 0.06 * p, -0.05)), ('LeftHand', (0.6, 0.75, 0)),
         ('RightArm', (-0.5, -0.6 + 0.1 * p, 0.6)), ('RightForeArm', (-0.25, -0.5 + 0.1 * p, 0.85)), ('RightHand', (-0.3, -0.75, 0.55)),
         ('LeftUpLeg', (0.6, -0.3, 0.6)), ('LeftLeg', (0.45, -0.88, -0.12)), ('LeftFoot', (0.6, -0.2, 0.6)),
         ('RightUpLeg', (-0.15, -0.5, 0.85)), ('RightLeg', (0.4, -0.9, -0.1)), ('RightFoot', (0.5, -0.2, 0.7))])
# mid-pounce, seen side-on: arms reaching ahead, knees tucked
def leap(_):
    pose(idle, 0, 90); arm.animation_data.action = None
    aim([(f'{sd}{b}', (s * x, y, z)) for sd, s in (('Left', 1), ('Right', -1)) for b, (x, y, z) in
         (('Arm', (0.15, 0.7, 0.7)), ('ForeArm', (0.05, 0.75, 0.65)), ('Hand', (0, 0.6, 0.8)))])
    aim([('LeftUpLeg', (0.05, -0.45, 0.9)), ('LeftLeg', (0, -0.9, -0.35)),         # front knee up
         ('RightUpLeg', (-0.05, -0.85, -0.5)), ('RightLeg', (0, -0.55, -0.85)),    # back leg trailing
         ('Spine1', (0, 0.95, 0.25))])
def tread(phase):
    pose(idle, 0, 0); arm.animation_data.action = None   # keep the evaluated pose, then override the arms
    a = math.sin(2 * math.pi * phase / SWIM_FRAMES)
    for side, s in (('Left', 1), ('Right', -1)):
        for bone, d in ((f'mixamorig:{side}Arm', (s * 0.62, -0.62, 0.38)),
                        (f'mixamorig:{side}ForeArm', (s * (0.42 + 0.22 * a), -0.05 - 0.08 * a, 0.95)),
                        (f'mixamorig:{side}Hand', (s * (0.5 + 0.22 * a), -0.12, 0.85))):
            pb = arm.pose.bones[bone]; bpy.context.view_layer.update()
            m = pb.matrix.copy(); y = Vector((m[0][1], m[1][1], m[2][1]))
            r = y.rotation_difference(Vector(d).normalized()).to_matrix()
            pb.matrix = Matrix.Translation(m.to_translation()) @ (r @ m.to_3x3()).to_4x4()
    bpy.context.view_layer.update()

# sheets: front (walking toward you), back (walking away), side (walking right; left is the mirror), idle (one frame)
JOBS = [('front', act, 0, WALK_FRAMES), ('back', act, 180, WALK_FRAMES), ('side', act, 90, WALK_FRAMES), ('idle', idle, -12, [0])]
JOBS += [('swim', None, 0, range(SWIM_FRAMES)), ('cling', None, -18, range(2)), ('leap', None, 90, [0])]
CUSTOM = {'swim': tread, 'cling': cling, 'leap': leap}
if E('ONLY'): JOBS = [j for j in JOBS if j[0] == E('ONLY')]
for name, action, rot, frames in JOBS:
    for i, f in enumerate(frames):
        if name in CUSTOM: CUSTOM[name](f)
        else: pose(action, f, rot)
        sc.render.filepath = os.path.join(OUT, 'frames', f'{name}_{i}.png')
        bpy.ops.render.render(write_still=True)
print('WROTE frames', W, 'x', H, 'px; 1 px =', SPAN / H, 'm')
