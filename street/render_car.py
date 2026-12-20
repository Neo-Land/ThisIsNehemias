# Renders the loft's car (storage/loft/car.glb) as a toon cutout to sit over the car in the SoHo photo, in the same style as
# Neo's sprites (cel shading, thin brown silhouette line, transparent background).
# Run from the repo root:
#   "C:/Program Files/Blender Foundation/Blender 5.3/blender.exe" -b --factory-startup -P street/render_car.py
# Env: ROTS=200 (comma-separated yaw in degrees; one PNG each), PITCH=8 (camera looking down, degrees), H=500,
#      PAINT=none (the model's own silver; or a hex body colour such as #2f6fe0),
#      METAL=1 (reflections and hard highlights on the body panels, so the silver reads as polished metal)
# The sticker on the page is ROTS=18 H=700 PITCH=6 (PAINT=none METAL=1): crop car_18.png to its bounding box, resize to 300 px wide and
# save it as public/img/car.webp (WebP q80).
import bpy, math, os
from mathutils import Vector

ROOT = os.getcwd(); OUT = os.path.join(ROOT, 'street', 'out'); os.makedirs(OUT, exist_ok=True)
E = os.environ.get
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
def hexc(h): h = h.lstrip('#'); return tuple((int(h[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4))
PAINT = hexc(E('PAINT', 'none')) if E('PAINT', 'none') != 'none' else None   # body colour (none keeps the texture's silver)
METAL = E('METAL', '1') == '1'
PAINT_MIN_V = float(E('PAINT_MIN_V', 0.22))           # how light a texel must be to count as paint

def toon(name, image, bands=(0.5, 0.78, 1.0)):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N = nt.nodes.new; L = nt.links.new
    out = N('ShaderNodeOutputMaterial'); dif = N('ShaderNodeBsdfDiffuse'); s2r = N('ShaderNodeShaderToRGB')
    ramp = N('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
    e = ramp.color_ramp.elements; e[0].position = 0; e[0].color = (bands[0],) * 3 + (1,)
    e[1].position = 0.12; e[1].color = (bands[1],) * 3 + (1,); e.new(0.45).color = (bands[2],) * 3 + (1,)
    t = N('ShaderNodeTexImage'); t.image = image
    col = t.outputs['Color']
    if PAINT or METAL:                                 # light, unsaturated texels are the body panels
        hsv = N('ShaderNodeSeparateColor'); hsv.mode = 'HSV'; L(col, hsv.inputs[0])
        bright = N('ShaderNodeMath'); bright.operation = 'GREATER_THAN'; bright.inputs[1].default_value = PAINT_MIN_V
        grey = N('ShaderNodeMath'); grey.operation = 'LESS_THAN'; grey.inputs[1].default_value = float(E('PAINT_MAX_S', 0.4))
        mask = N('ShaderNodeMath'); mask.operation = 'MULTIPLY'
        L(hsv.outputs[2], bright.inputs[0]); L(hsv.outputs[1], grey.inputs[0]); L(bright.outputs[0], mask.inputs[0]); L(grey.outputs[0], mask.inputs[1])
    if METAL and not PAINT:                            # silver: an even, slightly cool grey instead of the blotchy texture
        even = N('ShaderNodeMix'); even.data_type = 'RGBA'; even.inputs['Factor'].default_value = 0.75
        L(col, even.inputs['A']); even.inputs['B'].default_value = (0.62, 0.65, 0.70, 1)
        pm = N('ShaderNodeMix'); pm.data_type = 'RGBA'; L(mask.outputs[0], pm.inputs['Factor'])
        L(col, pm.inputs['A']); L(even.outputs['Result'], pm.inputs['B']); col = pm.outputs['Result']
    if PAINT:
        tint = N('ShaderNodeMix'); tint.data_type = 'RGBA'; tint.blend_type = 'MULTIPLY'; tint.inputs['Factor'].default_value = 1
        lift = N('ShaderNodeMath'); lift.operation = 'MULTIPLY'; lift.use_clamp = True; lift.inputs[1].default_value = float(E('PAINT_LIFT', 1.6))
        L(hsv.outputs[2], lift.inputs[0])              # brighter than the silver's value, so the blue reads light and glossy
        val = N('ShaderNodeCombineColor'); L(lift.outputs[0], val.inputs[0]); L(lift.outputs[0], val.inputs[1]); L(lift.outputs[0], val.inputs[2])
        L(val.outputs[0], tint.inputs['A']); tint.inputs['B'].default_value = (*PAINT, 1)
        mix = N('ShaderNodeMix'); mix.data_type = 'RGBA'; L(mask.outputs[0], mix.inputs['Factor'])
        L(col, mix.inputs['A']); L(tint.outputs['Result'], mix.inputs['B']); col = mix.outputs['Result']
    q = N('ShaderNodeVectorMath'); q.operation = 'SNAP'; q.inputs[1].default_value = (0.07,) * 3
    mul = N('ShaderNodeMix'); mul.data_type = 'RGBA'; mul.blend_type = 'MULTIPLY'; mul.inputs['Factor'].default_value = 1
    em = N('ShaderNodeEmission')
    L(dif.outputs[0], s2r.inputs[0]); L(s2r.outputs['Color'], ramp.inputs['Fac']); L(ramp.outputs['Color'], mul.inputs['A'])
    L(col, q.inputs[0]); L(q.outputs['Vector'], mul.inputs['B'])
    shade = mul.outputs['Result']
    if METAL:                                          # polished metal: the sky above the horizon line, the dark street below it
        geo = N('ShaderNodeNewGeometry'); nz = N('ShaderNodeSeparateXYZ'); L(geo.outputs['Normal'], nz.inputs[0])
        sky = N('ShaderNodeValToRGB'); sky.color_ramp.interpolation = 'CONSTANT'; se = sky.color_ramp.elements
        se[0].position = 0; se[0].color = (0.42, 0.44, 0.49, 1)          # facing down: the street's reflection
        se[1].position = 0.41; se[1].color = (0.50, 0.52, 0.58, 1)       # a dark band just under the horizon, as chrome has
        se.new(0.49).color = (0.80, 0.82, 0.87, 1)                       # the sides
        se.new(0.64).color = (1.12, 1.14, 1.18, 1)                       # facing up: bright sky
        sh = N('ShaderNodeMath'); sh.operation = 'MULTIPLY_ADD'; sh.inputs[1].default_value = 0.5; sh.inputs[2].default_value = 0.5
        L(nz.outputs['Z'], sh.inputs[0]); L(sh.outputs[0], sky.inputs['Fac'])
        refl = N('ShaderNodeMix'); refl.data_type = 'RGBA'; refl.blend_type = 'MULTIPLY'; L(mask.outputs[0], refl.inputs['Factor'])
        L(shade, refl.inputs['A']); L(sky.outputs['Color'], refl.inputs['B']); shade = refl.outputs['Result']
        lw = N('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5       # panels curving away from you go darker
        edge = N('ShaderNodeValToRGB'); edge.color_ramp.interpolation = 'CONSTANT'; ee = edge.color_ramp.elements
        ee[0].color = (1, 1, 1, 1); ee[1].position = 0.62; ee[1].color = (0.72, 0.74, 0.79, 1)
        L(lw.outputs['Facing'], edge.inputs['Fac'])
        dk = N('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'; L(mask.outputs[0], dk.inputs['Factor'])
        L(shade, dk.inputs['A']); L(edge.outputs['Color'], dk.inputs['B']); shade = dk.outputs['Result']
        gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.22
        g2r = N('ShaderNodeShaderToRGB'); L(gl.outputs[0], g2r.inputs[0])
        band = N('ShaderNodeValToRGB'); band.color_ramp.interpolation = 'CONSTANT'; be = band.color_ramp.elements
        be[0].color = (0, 0, 0, 1); be[1].position = 0.12; be[1].color = (0.16, 0.17, 0.19, 1)   # a soft sheen
        be.new(0.35).color = (0.95, 0.97, 1.0, 1)                                                # hot white glints
        L(g2r.outputs['Color'], band.inputs['Fac'])
        hl = N('ShaderNodeMix'); hl.data_type = 'RGBA'; hl.blend_type = 'MULTIPLY'; hl.inputs['Factor'].default_value = 1
        L(band.outputs['Color'], hl.inputs['A']); L(mask.outputs[0], hl.inputs['B'])
        add = N('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs['Factor'].default_value = 1
        L(shade, add.inputs['A']); L(hl.outputs['Result'], add.inputs['B']); shade = add.outputs['Result']
    elif PAINT:                                        # metallic: a hard-edged highlight band on the paint only
        gl = N('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.3
        g2r = N('ShaderNodeShaderToRGB'); L(gl.outputs[0], g2r.inputs[0])
        band = N('ShaderNodeValToRGB'); band.color_ramp.interpolation = 'CONSTANT'
        be = band.color_ramp.elements; be[0].color = (0, 0, 0, 1); be[1].position = 0.25; be[1].color = (0.45, 0.6, 0.85, 1)
        L(g2r.outputs['Color'], band.inputs['Fac'])
        hl = N('ShaderNodeMix'); hl.data_type = 'RGBA'; hl.blend_type = 'MULTIPLY'; hl.inputs['Factor'].default_value = 1
        L(band.outputs['Color'], hl.inputs['A']); L(mask.outputs[0], hl.inputs['B'])
        add = N('ShaderNodeMix'); add.data_type = 'RGBA'; add.blend_type = 'ADD'; add.inputs['Factor'].default_value = 1
        L(shade, add.inputs['A']); L(hl.outputs['Result'], add.inputs['B']); shade = add.outputs['Result']
    L(shade, em.inputs['Color']); L(em.outputs[0], out.inputs['Surface'])
    return m

bpy.ops.import_scene.gltf(filepath=os.path.join(ROOT, 'storage', 'loft', 'car.glb'))
objs = [o for o in bpy.data.objects if o.type == 'MESH']
for o in objs:
    for i, ms in enumerate(o.material_slots):
        nodes = ms.material.node_tree.nodes
        img = next((n.image for n in nodes if n.type == 'TEX_IMAGE' and any(l.to_socket.name == 'Base Color' for l in n.outputs[0].links)), None)
        o.material_slots[i].material = toon(ms.material.name + '_toon', img or next(n.image for n in nodes if n.type == 'TEX_IMAGE'))
bpy.ops.object.empty_add(); turn = bpy.context.active_object
for o in bpy.data.objects:
    if o.parent is None and o is not turn: o.parent = turn

def sun(rot, energy, color):
    bpy.ops.object.light_add(type='SUN', rotation=[math.radians(a) for a in rot])
    l = bpy.context.active_object.data; l.energy = energy; l.color = color; l.angle = math.radians(4)
sun((50, 0, -40), 2.4, (0.85, 0.92, 1.0))
sun((70, 0, 70), 1.8, (1.0, 0.82, 0.55))

pitch = math.radians(float(E('PITCH', 8)))
bpy.ops.object.camera_add(rotation=(math.radians(90) - pitch, 0, 0))
cam = bpy.context.active_object; sc.camera = cam; cam.data.type = 'ORTHO'
H = int(E('H', 500)); W = int(H * 1.5)
sc.render.resolution_x, sc.render.resolution_y = W, H
for eng in ('BLENDER_EEVEE', 'BLENDER_EEVEE_NEXT'):
    try: sc.render.engine = eng; break
    except TypeError: pass
sc.view_settings.view_transform = 'Standard'
sc.render.film_transparent = True; sc.world = bpy.data.worlds.new('w')
sc.render.use_freestyle = True; sc.render.line_thickness_mode = 'ABSOLUTE'; sc.render.line_thickness = float(E('LINE', 0.8))
ls = bpy.context.view_layer.freestyle_settings.linesets[0]; ls.select_silhouette = True; ls.select_border = ls.select_crease = False
ls.linestyle = ls.linestyle or bpy.data.linestyles.new('ink'); ls.linestyle.color = (0.12, 0.08, 0.06); ls.linestyle.alpha = 0.55
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'

for rot in [float(r) for r in E('ROTS', '200').split(',')]:
    turn.rotation_euler = (0, 0, math.radians(rot)); bpy.context.view_layer.update()
    pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
    lo = Vector([min(p[i] for p in pts) for i in range(3)]); hi = Vector([max(p[i] for p in pts) for i in range(3)])
    c = (lo + hi) / 2; size = (hi - lo).length
    cam.location = c - cam.matrix_world.to_3x3() @ Vector((0, 0, -1)) * 10   # 10 units back along the view direction
    cam.data.ortho_scale = size * 1.05
    sc.render.filepath = os.path.join(OUT, f'car_{int(rot)}.png')
    bpy.ops.render.render(write_still=True)
print('WROTE cars', E('ROTS', '200'))
