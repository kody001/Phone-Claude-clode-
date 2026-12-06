"""Small procedural-modelling helpers for Blender (bpy as a Python module).
Everything is built from primitives so scenes stay fully reproducible."""
import bpy, bmesh, math, os, json, random
from mathutils import Vector, Matrix

TEX = os.environ.get('TEXDIR', '')
MATS = {}


def reset(res=(1920, 1080), samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.use_denoising = True
    sc.cycles.denoiser = 'OPENIMAGEDENOISE'
    sc.cycles.max_bounces = 6
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 2
    sc.cycles.transparent_max_bounces = 8
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.cycles.blur_glossy = 1.0
    sc.render.resolution_x, sc.render.resolution_y = res
    sc.render.resolution_percentage = int(os.environ.get('RES_PCT', 100))
    sc.render.image_settings.file_format = 'PNG'
    sc.render.film_transparent = False
    sc.view_settings.exposure = float(os.environ.get('EXPOSURE', 0))
    try:
        sc.view_settings.view_transform = 'AgX'
        for look in (os.environ.get('LOOK', 'AgX - Punchy'), 'AgX - Medium High Contrast', 'Medium High Contrast'):
            try:
                sc.view_settings.look = look
                break
            except Exception:
                pass
    except Exception:
        pass
    w = bpy.data.worlds.new('World')
    sc.world = w
    MATS.clear()
    return sc


def hexcol(c):
    if isinstance(c, str):
        c = c.lstrip('#')
        r, g, b = (int(c[i:i + 2], 16) / 255 for i in (0, 2, 4))
        # sRGB -> linear
        f = lambda v: v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
        return (f(r), f(g), f(b), 1)
    if len(c) == 3:
        return (*c, 1)
    return c


def _nodes(m):
    try:
        m.use_nodes = True
    except Exception:
        pass
    return m.node_tree.nodes, m.node_tree.links


def mat(name, color='#cccccc', rough=0.6, metal=0.0, emit=None, emit_strength=0.0, tex=None, tex_scale=1.0,
        tex_tint=None, transparent=0.0, translucent=0.0, spec=0.5, bump=0.0):
    key = name
    if key in MATS:
        return MATS[key]
    m = bpy.data.materials.new(name)
    nodes, links = _nodes(m)
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    bsdf = nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Base Color'].default_value = hexcol(color)
    bsdf.inputs['Roughness'].default_value = rough
    bsdf.inputs['Metallic'].default_value = metal
    if emit is not None:
        bsdf.inputs['Emission Color'].default_value = hexcol(emit)
        bsdf.inputs['Emission Strength'].default_value = emit_strength
    if tex:
        tc = nodes.new('ShaderNodeTexCoord')
        mp = nodes.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = (1 / tex_scale, 1 / tex_scale, 1 / tex_scale)
        it = nodes.new('ShaderNodeTexImage')
        it.image = bpy.data.images.load(os.path.join(TEX, tex + '.png'), check_existing=True)
        it.projection = 'BOX'
        it.projection_blend = 0.25
        links.new(tc.outputs['Object'], mp.inputs['Vector'])
        links.new(mp.outputs['Vector'], it.inputs['Vector'])
        if tex_tint:
            mix = nodes.new('ShaderNodeMix')
            mix.data_type = 'RGBA'
            mix.blend_type = 'MULTIPLY'
            mix.inputs['Factor'].default_value = 1.0
            links.new(it.outputs['Color'], mix.inputs[6])
            mix.inputs[7].default_value = hexcol(tex_tint)
            links.new(mix.outputs[2], bsdf.inputs['Base Color'])
        else:
            links.new(it.outputs['Color'], bsdf.inputs['Base Color'])
        if bump:
            bp = nodes.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            links.new(it.outputs['Color'], bp.inputs['Height'])
            links.new(bp.outputs['Normal'], bsdf.inputs['Normal'])
    shader = bsdf
    if transparent > 0:
        tr = nodes.new('ShaderNodeBsdfTransparent')
        mx = nodes.new('ShaderNodeMixShader')
        mx.inputs[0].default_value = transparent
        links.new(bsdf.outputs[0], mx.inputs[1])
        links.new(tr.outputs[0], mx.inputs[2])
        shader = mx
    if translucent > 0:
        tl = nodes.new('ShaderNodeBsdfTranslucent')
        tl.inputs['Color'].default_value = hexcol(color)
        mx2 = nodes.new('ShaderNodeMixShader')
        mx2.inputs[0].default_value = translucent
        links.new(shader.outputs[0], mx2.inputs[1])
        links.new(tl.outputs[0], mx2.inputs[2])
        shader = mx2
    links.new(shader.outputs[0], out.inputs['Surface'])
    MATS[key] = m
    return m


def glass_mat(name='glass', tint='#e4f0f8', refl=0.06):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    nodes, links = _nodes(m)
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    tr = nodes.new('ShaderNodeBsdfTransparent')
    tr.inputs['Color'].default_value = hexcol(tint)
    gl = nodes.new('ShaderNodeBsdfGlossy') if 'ShaderNodeBsdfGlossy' in dir(bpy.types) or True else None
    try:
        gl.inputs['Roughness'].default_value = 0.04
    except Exception:
        pass
    lp = nodes.new('ShaderNodeLightPath')
    mx = nodes.new('ShaderNodeMixShader')
    mx.inputs[0].default_value = refl
    links.new(tr.outputs[0], mx.inputs[1])
    links.new(gl.outputs[0], mx.inputs[2])
    # shadow rays pass straight through
    mx2 = nodes.new('ShaderNodeMixShader')
    links.new(lp.outputs['Is Shadow Ray'], mx2.inputs[0])
    links.new(mx.outputs[0], mx2.inputs[1])
    tr2 = nodes.new('ShaderNodeBsdfTransparent')
    links.new(tr2.outputs[0], mx2.inputs[2])
    links.new(mx2.outputs[0], out.inputs['Surface'])
    MATS[name] = m
    return m


def emit_mat(name, color, strength):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    nodes, links = _nodes(m)
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    em = nodes.new('ShaderNodeEmission')
    em.inputs['Color'].default_value = hexcol(color)
    em.inputs['Strength'].default_value = strength
    links.new(em.outputs[0], out.inputs['Surface'])
    MATS[name] = m
    return m


def link(ob, col=None):
    (col or bpy.context.scene.collection).objects.link(ob)
    return ob


def _obj(name, verts, faces, material, loc, rot_z=0.0, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.location = loc
    ob.rotation_euler.z = rot_z
    if material:
        me.materials.append(material)
    return link(ob)


def box(name, center, size, material, rot_z=0.0, bevel=0.0, rot=None):
    sx, sy, sz = (s / 2 for s in size)
    v = [(-sx, -sy, -sz), (sx, -sy, -sz), (sx, sy, -sz), (-sx, sy, -sz), (-sx, -sy, sz), (sx, -sy, sz), (sx, sy, sz), (-sx, sy, sz)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    ob = _obj(name, v, f, material, center, rot_z)
    if rot:
        ob.rotation_euler = rot
    if bevel > 0:
        md = ob.modifiers.new('bev', 'BEVEL')
        md.width = bevel
        md.segments = 2
        md.limit_method = 'NONE'
    return ob


def box2(name, x0, y0, z0, x1, y1, z1, material, bevel=0.0):
    """axis-aligned box from min/max corners"""
    return box(name, ((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), (abs(x1 - x0), abs(y1 - y0), abs(z1 - z0)), material, bevel=bevel)


def cyl(name, center, r, h, material, seg=24, rot=None, r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = len(p.vertices) == 4
    ob = bpy.data.objects.new(name, me)
    ob.location = center
    if rot:
        ob.rotation_euler = rot
    me.materials.append(material)
    return link(ob)


def sphere(name, center, r, material, scale=(1, 1, 1), sub=2):
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = bpy.data.objects.new(name, me)
    ob.location = center
    ob.scale = scale
    me.materials.append(material)
    return link(ob)


def plane(name, center, size, material, rot=(0, 0, 0)):
    sx, sy = size[0] / 2, size[1] / 2
    v = [(-sx, -sy, 0), (sx, -sy, 0), (sx, sy, 0), (-sx, sy, 0)]
    ob = _obj(name, v, [(0, 1, 2, 3)], material, center)
    ob.rotation_euler = rot
    # UVs for image planes
    me = ob.data
    uv = me.uv_layers.new()
    for i, (u, w) in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
        uv.data[i].uv = (u, w)
    return ob


def image_mat(name, path, rough=0.5, emit=0.0):
    if name in MATS:
        return MATS[name]
    m = bpy.data.materials.new(name)
    nodes, links = _nodes(m)
    nodes.clear()
    out = nodes.new('ShaderNodeOutputMaterial')
    bsdf = nodes.new('ShaderNodeBsdfPrincipled')
    it = nodes.new('ShaderNodeTexImage')
    it.image = bpy.data.images.load(path, check_existing=True)
    tc = nodes.new('ShaderNodeTexCoord')
    links.new(tc.outputs['UV'], it.inputs['Vector'])
    links.new(it.outputs['Color'], bsdf.inputs['Base Color'])
    bsdf.inputs['Roughness'].default_value = rough
    if emit:
        links.new(it.outputs['Color'], bsdf.inputs['Emission Color'])
        bsdf.inputs['Emission Strength'].default_value = emit
    links.new(bsdf.outputs[0], out.inputs['Surface'])
    MATS[name] = m
    return m


def poster(name, center, size, tex, normal_axis, emit=0.0):
    """vertical image plane. normal_axis: '+x','-x','+y','-y'"""
    rot = {'+y': (math.pi / 2, 0, math.pi), '-y': (math.pi / 2, 0, 0), '+x': (math.pi / 2, 0, math.pi / 2), '-x': (math.pi / 2, 0, -math.pi / 2)}[normal_axis]
    return plane(name, center, size, image_mat('img_' + tex, os.path.join(TEX, tex + '.png'), emit=emit), rot)


def curtain(name, x0, x1, z0, z1, y, material, folds=7, depth=0.06, axis='x'):
    """wavy curtain spanning x0..x1 (or y if axis='y') hanging z1->z0 at plane coordinate y"""
    nu, nv = 40, 2
    verts, faces = [], []
    for j in range(nv):
        z = z0 + (z1 - z0) * j / (nv - 1)
        for i in range(nu):
            t = i / (nu - 1)
            u = x0 + (x1 - x0) * t
            off = math.sin(t * math.pi * 2 * folds) * depth
            verts.append((u, y + off, z) if axis == 'x' else (y + off, u, z))
    for j in range(nv - 1):
        for i in range(nu - 1):
            a = j * nu + i
            faces.append((a, a + 1, a + nu + 1, a + nu))
    ob = _obj(name, verts, faces, material, (0, 0, 0), smooth=True)
    md = ob.modifiers.new('solid', 'SOLIDIFY')
    md.thickness = 0.01
    return ob


def wall_with_holes(name, axis, coord, a0, a1, z0, z1, holes, material, thick=0.12):
    """Build a wall on plane (axis = 'x' wall lies in the x-z plane at y=coord, or 'y' in y-z plane at x=coord).
    holes: list of (h0,h1,hz0,hz1) along the wall axis."""
    # split into vertical strips
    cuts = sorted({a0, a1, *[h[0] for h in holes], *[h[1] for h in holes]})
    obs = []
    for i in range(len(cuts) - 1):
        s0, s1 = cuts[i], cuts[i + 1]
        mid = (s0 + s1) / 2
        segs = [(z0, z1)]
        for h in holes:
            if h[0] <= mid <= h[1]:
                new = []
                for (q0, q1) in segs:
                    if h[3] <= q0 or h[2] >= q1:
                        new.append((q0, q1))
                    else:
                        if h[2] > q0: new.append((q0, h[2]))
                        if h[3] < q1: new.append((h[3], q1))
                segs = new
        for (q0, q1) in segs:
            if axis == 'x':
                obs.append(box2(f'{name}_{i}', s0, coord - thick / 2, q0, s1, coord + thick / 2, q1, material))
            else:
                obs.append(box2(f'{name}_{i}', coord - thick / 2, s0, q0, coord + thick / 2, s1, q1, material))
    return obs


def window(name, axis, coord, c, zc, w, h, frame_mat, glass=True, thick=0.16, mullion=True):
    """Window frame (+ glass) centered at c along the wall axis, zc vertically."""
    obs = []
    fw = 0.07
    a0, a1, z0, z1 = c - w / 2, c + w / 2, zc - h / 2, zc + h / 2

    def bx(nm, s0, s1, q0, q1, d=thick):
        if axis == 'x':
            return box2(nm, s0, coord - d / 2, q0, s1, coord + d / 2, q1, frame_mat)
        return box2(nm, coord - d / 2, s0, q0, coord + d / 2, s1, q1, frame_mat)
    obs += [bx(name + '_l', a0, a0 + fw, z0, z1), bx(name + '_r', a1 - fw, a1, z0, z1),
            bx(name + '_b', a0 + fw, a1 - fw, z0, z0 + fw), bx(name + '_t', a0 + fw, a1 - fw, z1 - fw, z1)]
    if mullion:
        obs.append(bx(name + '_m', c - 0.025, c + 0.025, z0 + fw, z1 - fw, thick * 0.6))
        obs.append(bx(name + '_h1', a0 + fw, c - 0.025, zc - 0.02, zc + 0.02, thick * 0.6))
        obs.append(bx(name + '_h2', c + 0.025, a1 - fw, zc - 0.02, zc + 0.02, thick * 0.6))
    # sill
    if axis == 'x':
        obs.append(box2(name + '_sill', a0 - 0.08, coord - 0.16, z0 - 0.05, a1 + 0.08, coord + 0.16, z0, frame_mat, bevel=0.01))
    else:
        obs.append(box2(name + '_sill', coord - 0.16, a0 - 0.08, z0 - 0.05, coord + 0.16, a1 + 0.08, z0, frame_mat, bevel=0.01))
    if glass:
        g = glass_mat()
        if axis == 'x':
            obs.append(box2(name + '_glass', a0, coord - 0.005, z0, a1, coord + 0.005, z1, g))
        else:
            obs.append(box2(name + '_glass', coord - 0.005, a0, z0, coord + 0.005, a1, z1, g))
    return obs


def _hide(ob):
    for a in ('visible_camera', 'visible_glossy'):
        try:
            setattr(ob, a, False)
        except Exception:
            pass
    return ob


def area(name, loc, size, energy, color='#ffffff', rot=(0, 0, 0), shape='RECTANGLE', size_y=None):
    l = bpy.data.lights.new(name, 'AREA')
    l.energy = energy
    l.color = hexcol(color)[:3]
    l.shape = shape
    l.size = size
    if size_y:
        l.size_y = size_y
    ob = bpy.data.objects.new(name, l)
    ob.location = loc
    ob.rotation_euler = rot
    return _hide(link(ob))


def point(name, loc, energy, color='#ffffff', radius=0.1):
    l = bpy.data.lights.new(name, 'POINT')
    l.energy = energy
    l.color = hexcol(color)[:3]
    l.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, l)
    ob.location = loc
    return _hide(link(ob))


def spot(name, loc, target, energy, color='#ffffff', angle=60, radius=0.2):
    l = bpy.data.lights.new(name, 'SPOT')
    l.energy = energy
    l.color = hexcol(color)[:3]
    l.spot_size = math.radians(angle)
    l.spot_blend = 0.6
    l.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, l)
    ob.location = loc
    look_at(ob, target)
    return link(ob)


def sun(name, rot, energy, color='#ffffff', angle=2.0):
    l = bpy.data.lights.new(name, 'SUN')
    l.energy = energy
    l.color = hexcol(color)[:3]
    l.angle = math.radians(angle)
    ob = bpy.data.objects.new(name, l)
    ob.rotation_euler = [math.radians(a) for a in rot]
    return link(ob)


def world(top, horizon, strength=1.0):
    w = bpy.context.scene.world
    nodes, links = _nodes(w)
    nodes.clear()
    out = nodes.new('ShaderNodeOutputWorld')
    bg = nodes.new('ShaderNodeBackground')
    tc = nodes.new('ShaderNodeTexCoord')
    sep = nodes.new('ShaderNodeSeparateXYZ')
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.0
    ramp.color_ramp.elements[0].color = hexcol(horizon)
    ramp.color_ramp.elements[1].position = 0.45
    ramp.color_ramp.elements[1].color = hexcol(top)
    links.new(tc.outputs['Generated'], sep.inputs[0])
    links.new(sep.outputs['Z'], ramp.inputs['Fac'])
    links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    links.new(bg.outputs[0], out.inputs['Surface'])


def look_at(ob, target):
    d = Vector(target) - ob.location
    ob.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()


CAMS = {}


def camera(name, loc, target, lens=28, fg=None, extra=None):
    """Register a camera. fg = list of object-name prefixes that occlude characters (foreground mask)."""
    cd = bpy.data.cameras.new(name)
    cd.lens = lens
    cd.sensor_width = 36
    cd.sensor_fit = 'HORIZONTAL'
    cd.clip_start = 0.05
    cd.clip_end = 400
    ob = bpy.data.objects.new(name, cd)
    ob.location = loc
    look_at(ob, target)
    link(ob)
    CAMS[name] = dict(ob=ob, fg=fg or [], extra=extra or {})
    return ob


def toggle(prefixes, visible):
    for ob in bpy.data.objects:
        if any(ob.name.startswith(p) for p in prefixes):
            ob.hide_render = not visible


def cam_json(ob):
    sc = bpy.context.scene
    mw = ob.matrix_world
    return dict(
        loc=list(ob.location), rot=[list(r) for r in mw.to_3x3()],
        lens=ob.data.lens, sensor=ob.data.sensor_width,
        w=sc.render.resolution_x, h=sc.render.resolution_y)


def render_cam(name, outdir, tag=None, fg=None):
    """Render one camera (+ optional foreground mask pass)."""
    sc = bpy.context.scene
    info = CAMS[name]
    sc.camera = info['ob']
    tag = tag or name
    path = os.path.join(outdir, tag + '.png')
    sc.render.filepath = path
    bpy.ops.render.render(write_still=True)
    meta = cam_json(info['ob'])
    fgp = fg if fg is not None else info['fg']
    if fgp:
        # mask pass: occluders white, glass faint, everything else black
        saved = {}
        white = emit_mat('__mask_white', '#ffffff', 1.0)
        black = emit_mat('__mask_black', '#000000', 0.0)
        faint = emit_mat('__mask_glass', '#ffffff', 0.12)
        for ob in bpy.data.objects:
            if ob.type != 'MESH':
                continue
            saved[ob.name] = [s.material for s in ob.material_slots]
            occ = any(ob.name.startswith(p) for p in fgp)
            m = faint if (occ and 'glass' in ob.name) else white if occ else black
            for s in ob.material_slots:
                s.material = m
        wsave = sc.world
        wb = bpy.data.worlds.get('__black') or bpy.data.worlds.new('__black')
        nodes, links = _nodes(wb)
        nodes.clear()
        o = nodes.new('ShaderNodeOutputWorld')
        bgn = nodes.new('ShaderNodeBackground')
        bgn.inputs['Color'].default_value = (0, 0, 0, 1)
        bgn.inputs['Strength'].default_value = 0.0
        links.new(bgn.outputs[0], o.inputs['Surface'])
        sc.world = wb
        smp, den = sc.cycles.samples, sc.cycles.use_denoising
        vt = sc.view_settings.view_transform
        sc.view_settings.view_transform = 'Standard'
        sc.cycles.samples, sc.cycles.use_denoising = 16, False
        sc.render.filepath = os.path.join(outdir, tag + '__mask.png')
        bpy.ops.render.render(write_still=True)
        sc.cycles.samples, sc.cycles.use_denoising = smp, den
        sc.view_settings.view_transform = vt
        try:
            sc.view_settings.look = 'AgX - Medium High Contrast'
        except Exception:
            pass
        sc.world = wsave
        for ob in bpy.data.objects:
            if ob.name in saved:
                for s, m in zip(ob.material_slots, saved[ob.name]):
                    s.material = m
        meta['fg'] = True
    meta.update(info['extra'])
    with open(os.path.join(outdir, tag + '.json'), 'w') as f:
        json.dump(meta, f)
    return path


# ---------------- furniture / props ----------------
def books(name, x0, x1, y, z, depth, rng, axis='x', max_h=0.26):
    """row of books on a shelf from x0..x1 at plane y (spine facing -y if axis x)"""
    cols = ['#b23a48', '#3a6ea5', '#f2b134', '#2a9d8f', '#e76f51', '#6d597a', '#457b9d', '#f4a261', '#264653', '#e9c46a']
    t = x0
    i = 0
    while t < x1 - 0.03:
        w = rng.uniform(0.025, 0.05)
        h = rng.uniform(0.16, max_h)
        m = mat('book' + cols[i % len(cols)], cols[rng.randrange(len(cols))], rough=0.7)
        if axis == 'x':
            box2(f'{name}_{i}', t, y - depth / 2, z, t + w, y + depth / 2, z + h, m, bevel=0.003)
        else:
            box2(f'{name}_{i}', y - depth / 2, t, z, y + depth / 2, t + w, z + h, m, bevel=0.003)
        t += w + 0.003
        i += 1
        if rng.random() < 0.08:
            t += 0.08


def tree(name, x, y, z=0, h=5.0, r=1.8, rng=None, leaf='#4f8a3c'):
    rng = rng or random.Random(1)
    trunk = mat('trunk', '#6b4a32', rough=0.9)
    cyl(name + '_trunk', (x, y, z + h * 0.3), 0.18, h * 0.6, trunk, seg=10)
    lm = mat('leaf' + leaf, leaf, rough=0.85)
    for i in range(6):
        sphere(f'{name}_leaf{i}', (x + rng.uniform(-r, r) * 0.5, y + rng.uniform(-r, r) * 0.5, z + h * 0.62 + rng.uniform(-0.4, 0.9)),
               r * rng.uniform(0.55, 0.8), lm, sub=2)


def bush(name, x, y, r=0.6, col='#4b7f3a', rng=None):
    rng = rng or random.Random(2)
    lm = mat('bush' + col, col, rough=0.85)
    for i in range(3):
        sphere(f'{name}_{i}', (x + rng.uniform(-r, r) * 0.5, y + rng.uniform(-r, r) * 0.4, r * 0.6), r * rng.uniform(0.6, 0.9), lm, sub=2)


def car(name, x, y, rot_z, color='#c0392b', length=4.4, width=1.8):
    body = mat('car_' + color, color, rough=0.25, metal=0.4)
    dark = mat('car_glass', '#1a2230', rough=0.1, metal=0.2)
    tire = mat('tire', '#1b1b1d', rough=0.8)
    chrome = mat('chrome', '#d0d4da', rough=0.15, metal=1.0)
    lamp = mat('carlamp', '#fff6d8', emit='#fff2c8', emit_strength=2.0)
    tail = mat('carTail', '#b3121b', emit='#ff2020', emit_strength=1.0)
    parts = []
    c, s = math.cos(rot_z), math.sin(rot_z)
    def P(lx, ly, lz):
        return (x + lx * c - ly * s, y + lx * s + ly * c, lz)
    parts.append(box(name + '_body', P(0, 0, 0.55), (length, width, 0.62), body, rot_z, bevel=0.08))
    parts.append(box(name + '_cab', P(-0.25, 0, 1.08), (length * 0.52, width * 0.88, 0.5), dark, rot_z, bevel=0.1))
    parts.append(box(name + '_roof', P(-0.25, 0, 1.36), (length * 0.48, width * 0.84, 0.06), body, rot_z, bevel=0.03))
    for lx in (length * 0.32, -length * 0.32):
        for ly in (width / 2 - 0.05, -width / 2 + 0.05):
            parts.append(cyl(name + '_wheel', P(lx, ly, 0.34), 0.34, 0.24, tire, seg=20, rot=(math.pi / 2, 0, rot_z)))
            parts.append(cyl(name + '_hub', P(lx, ly + (0.13 if ly > 0 else -0.13), 0.34), 0.18, 0.02, chrome, seg=16, rot=(math.pi / 2, 0, rot_z)))
    for ly in (width / 2 - 0.3, -width / 2 + 0.3):
        parts.append(box(name + '_hl', P(length / 2, ly, 0.66), (0.04, 0.32, 0.14), lamp, rot_z))
        parts.append(box(name + '_tl', P(-length / 2, ly, 0.66), (0.04, 0.3, 0.12), tail, rot_z))
    return parts
