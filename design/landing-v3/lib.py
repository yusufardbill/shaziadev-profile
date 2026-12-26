import bpy, math, random
import numpy as np
from mathutils import Vector, Matrix, Euler

rng = np.random.default_rng(7)
random.seed(7)
HAZE = {'on': False, 'color': (1, 1, 1), 'near': 40, 'far': 300, 'max': .9}


def hexc(h):
    h = h.lstrip('#')
    h = h if len(h) == 6 else ''.join(x * 2 for x in h)
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in c)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def setup(out, w, h, samples, exposure=0.0, look='None'):
    s = bpy.context.scene
    bpy.ops.preferences.addon_enable(module='cycles')
    s.render.engine = 'CYCLES'
    p = bpy.context.preferences.addons['cycles'].preferences
    p.compute_device_type = 'METAL'
    p.refresh_devices()
    for d in p.devices:
        d.use = d.type == 'METAL'
    s.cycles.device = 'GPU'
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.cycles.transparent_max_bounces = 12
    s.cycles.sample_clamp_indirect = 6
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.filepath = out
    s.render.image_settings.file_format = 'JPEG' if out.endswith('jpg') else 'PNG'
    s.render.image_settings.quality = 92
    try:
        s.view_settings.view_transform = 'Khronos PBR Neutral'
    except TypeError:
        s.view_settings.view_transform = 'Standard'
    s.view_settings.exposure = exposure


def link(o, col=None):
    bpy.context.scene.collection.objects.link(o)
    return o


_m = {}


def mat(name, color, rough=.8, emit=0, var=0, attr=None, scale=3, trans=0, metal=0, haze=True, stretch=None, bump=0, coat=0):
    """Material sederhana dengan variasi warna noise + kabut jarak."""
    if name in _m:
        return _m[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    n, l = nt.nodes, nt.links
    n.clear()
    out = n.new('ShaderNodeOutputMaterial')
    b = n.new('ShaderNodeBsdfPrincipled')
    c = hexc(color) if isinstance(color, str) else color
    b.inputs['Base Color'].default_value = (*c, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    src = None
    if attr:
        a = n.new('ShaderNodeAttribute')
        a.attribute_name = attr
        src = a.outputs['Color']
    if var or bump:
        tc = n.new('ShaderNodeTexCoord')
        mp = n.new('ShaderNodeMapping')
        mp.inputs['Scale'].default_value = stretch or (1, 1, 1)
        nz = n.new('ShaderNodeTexNoise')
        nz.inputs['Scale'].default_value = scale
        nz.inputs['Detail'].default_value = 5
        l.new(tc.outputs['Object'], mp.inputs[0])
        l.new(mp.outputs[0], nz.inputs['Vector'])
        if var:
            hsv = n.new('ShaderNodeHueSaturation')
            mr = n.new('ShaderNodeMapRange')
            mr.inputs['From Min'].default_value = .3
            mr.inputs['From Max'].default_value = .7
            mr.inputs['To Min'].default_value = 1 - var
            mr.inputs['To Max'].default_value = 1 + var
            l.new(nz.outputs[0], mr.inputs['Value'])
            l.new(mr.outputs[0], hsv.inputs['Value'])
            if src:
                l.new(src, hsv.inputs['Color'])
            else:
                hsv.inputs['Color'].default_value = (*c, 1)
            src = hsv.outputs[0]
        if bump:
            bp = n.new('ShaderNodeBump')
            bp.inputs['Strength'].default_value = bump
            bp.inputs['Distance'].default_value = .05
            l.new(nz.outputs[0], bp.inputs['Height'])
            l.new(bp.outputs[0], b.inputs['Normal'])
    if src:
        l.new(src, b.inputs['Base Color'])
    if emit:
        b.inputs['Emission Strength'].default_value = emit
        if src:
            l.new(src, b.inputs['Emission Color'])
        else:
            b.inputs['Emission Color'].default_value = (*c, 1)
    sh = b.outputs[0]
    if trans:
        t = n.new('ShaderNodeBsdfTranslucent')
        if src:
            l.new(src, t.inputs[0])
        else:
            t.inputs[0].default_value = (*c, 1)
        mx = n.new('ShaderNodeMixShader')
        mx.inputs[0].default_value = trans
        l.new(sh, mx.inputs[1])
        l.new(t.outputs[0], mx.inputs[2])
        sh = mx.outputs[0]
    if HAZE['on'] and haze:
        cd = n.new('ShaderNodeCameraData')
        mr = n.new('ShaderNodeMapRange')
        mr.inputs['From Min'].default_value = HAZE['near']
        mr.inputs['From Max'].default_value = HAZE['far']
        mr.inputs['To Max'].default_value = HAZE['max']
        l.new(cd.outputs['View Distance'], mr.inputs['Value'])
        e = n.new('ShaderNodeEmission')
        e.inputs[0].default_value = (*hexc(HAZE['color']), 1)
        mx = n.new('ShaderNodeMixShader')
        l.new(mr.outputs[0], mx.inputs[0])
        l.new(sh, mx.inputs[1])
        l.new(e.outputs[0], mx.inputs[2])
        sh = mx.outputs[0]
    l.new(sh, out.inputs[0])
    _m[name] = m
    return m


def glow(name, color, strength):
    if name in _m:
        return _m[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o = n.new('ShaderNodeOutputMaterial')
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*hexc(color), 1)
    e.inputs[1].default_value = strength
    l.new(e.outputs[0], o.inputs[0])
    _m[name] = m
    return m


def imgmat(name, path, strength):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o = n.new('ShaderNodeOutputMaterial')
    e = n.new('ShaderNodeEmission')
    t = n.new('ShaderNodeTexImage')
    t.image = bpy.data.images.load(path)
    l.new(t.outputs[0], e.inputs[0])
    e.inputs[1].default_value = strength
    l.new(e.outputs[0], o.inputs[0])
    return m


def fadeglow(name, color, strength, axis='Z', alpha=.6):
    """Emisi yang memudar ke tepi (asap, berkas cahaya, air terjun)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o = n.new('ShaderNodeOutputMaterial')
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*hexc(color), 1)
    e.inputs[1].default_value = strength
    t = n.new('ShaderNodeBsdfTransparent')
    mx = n.new('ShaderNodeMixShader')
    lw = n.new('ShaderNodeLayerWeight')
    lw.inputs[0].default_value = .35
    mr = n.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = 0
    mr.inputs['From Max'].default_value = .8
    mr.inputs['To Min'].default_value = alpha
    mr.inputs['To Max'].default_value = 0
    l.new(lw.outputs['Facing'], mr.inputs['Value'])
    l.new(mr.outputs[0], mx.inputs[0])
    l.new(t.outputs[0], mx.inputs[1])
    l.new(e.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], o.inputs[0])
    return m


# ---------- geometri ----------
def mesh(name, v, f, m=None, smooth=False, loc=(0, 0, 0), rot=(0, 0, 0), scale=(1, 1, 1), col=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, p)) for p in v], [], [tuple(map(int, q)) for q in f])
    me.update()
    if col is not None:
        a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
        c = np.ones((len(v), 4), 'f')
        c[:, :3] = col
        a.data.foreach_set('color', c.ravel())
    if smooth:
        me.shade_smooth()
    if m:
        me.materials.append(m)
    o = bpy.data.objects.new(name, me)
    o.location, o.rotation_euler, o.scale = loc, rot, scale
    return link(o)


def fastmesh(name, v, tris, col, m):
    me = bpy.data.meshes.new(name)
    v = np.asarray(v, 'f')
    tris = np.asarray(tris, 'i')
    me.vertices.add(len(v))
    me.vertices.foreach_set('co', v.ravel())
    me.loops.add(tris.size)
    me.loops.foreach_set('vertex_index', tris.ravel())
    me.polygons.add(len(tris))
    me.polygons.foreach_set('loop_start', np.arange(0, tris.size, 3, dtype='i'))
    me.update(calc_edges=True)
    a = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT')
    c = np.ones((len(v), 4), 'f')
    c[:, :3] = col
    a.data.foreach_set('color', c.ravel())
    me.materials.append(m)
    return link(bpy.data.objects.new(name, me))


def box(size, loc, m, rot=(0, 0, 0), bevel=.02, seg=3, parent=None):
    x, y, z = [s / 2 for s in size]
    v = [(-x, -y, -z), (x, -y, -z), (x, y, -z), (-x, y, -z), (-x, -y, z), (x, -y, z), (x, y, z), (-x, y, z)]
    f = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
    o = mesh('box', v, f, m, loc=loc, rot=rot)
    if bevel:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = min(bevel, min(size) * .45)
        b.segments = seg
        o.data.shade_smooth()
        w = o.modifiers.new('w', 'WEIGHTED_NORMAL')
        w.keep_sharp = False
    if parent:
        o.parent = parent
    return o


def lathe(profile, loc, m, seg=32, rot=(0, 0, 0), scale=(1, 1, 1), smooth=True, bend=None, parent=None):
    """profile: [(r,z)...]"""
    v, f = [], []
    for r, z in profile:
        bx = bend(z) if bend else 0
        for i in range(seg):
            a = i / seg * math.tau
            v.append((r * math.cos(a) + bx, r * math.sin(a), z))
    k = len(profile)
    for j in range(k - 1):
        for i in range(seg):
            i2 = (i + 1) % seg
            f.append((j * seg + i, j * seg + i2, (j + 1) * seg + i2, (j + 1) * seg + i))
    f.append(tuple(range(seg))[::-1])
    f.append(tuple((k - 1) * seg + i for i in range(seg)))
    o = mesh('lathe', v, f, m, smooth, loc, rot, scale)
    if parent:
        o.parent = parent
    return o


def cyl(r, h, loc, m, rot=(0, 0, 0), seg=32, bevel=.01, r2=None, parent=None):
    r2 = r if r2 is None else r2
    b = min(bevel, r * .4, h * .4)
    return lathe([(max(r - b, 1e-4), -h / 2), (r, -h / 2 + b), (r2, h / 2 - b), (max(r2 - b, 1e-4), h / 2)], loc, m, seg, rot, parent=parent)


def sphere(r, loc, m, sub=3, scale=(1, 1, 1), noise=0, freq=1.5, rot=(0, 0, 0), smooth=True, parent=None):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r)
    if noise:
        off = random.random() * 100
        for q in bm.verts:
            d = q.co.normalized()
            q.co += d * r * noise * float(fbm(np.array([d.x * freq + off]), np.array([d.y * freq + d.z * 1.7 * freq]))[0])
    me = bpy.data.meshes.new('s')
    bm.to_mesh(me)
    bm.free()
    if smooth:
        me.shade_smooth()
    me.materials.append(m)
    o = bpy.data.objects.new('s', me)
    o.location, o.scale, o.rotation_euler = loc, scale, rot
    if parent:
        o.parent = parent
    return link(o)


def tube(pts, r, m, res=8, cyclic=False, parent=None):
    c = bpy.data.curves.new('t', 'CURVE')
    c.dimensions = '3D'
    c.bevel_depth = r
    c.bevel_resolution = 4
    s = c.splines.new('NURBS')
    s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts):
        p.co = (*q, 1)
    s.use_endpoint_u = True
    s.order_u = 3
    s.use_cyclic_u = cyclic
    s.resolution_u = res
    c.materials.append(m)
    o = bpy.data.objects.new('t', c)
    if parent:
        o.parent = parent
    return link(o)


def plane(w, h, loc, rot, m, parent=None, curve=0, seg=24):
    """Bidang tegak menghadap -Y dengan UV; curve = lengkung layar."""
    v, f, uv = [], [], []
    for i in range(seg + 1):
        u = i / seg
        x = (u - .5) * w
        y = -curve * (2 * u - 1) ** 2
        v += [(x, y, -h / 2), (x, y, h / 2)]
        uv += [(u, 0), (u, 1)]
    for i in range(seg):
        f.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    o = mesh('p', v, f, m, True, loc, rot)
    ul = o.data.uv_layers.new(name='UVMap')
    for lp in o.data.loops:
        ul.data[lp.index].uv = uv[lp.vertex_index]
    if parent:
        o.parent = parent
    return o


def empty(loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    o = bpy.data.objects.new('e', None)
    o.location, o.rotation_euler, o.scale = loc, rot, (scale,) * 3
    return link(o)


# ---------- noise ----------
def fbm(x, y):
    s = 0
    a, fr = 1, 1
    for i in range(5):
        s = s + a * np.sin(x * fr * 1.31 + i * 2.1 + 1.7 * np.sin(y * fr * .83 + i)) * np.cos(y * fr * 1.17 - i * 1.3 + 1.3 * np.sin(x * fr * .71 + 2 * i))
        a *= .5
        fr *= 2.03
    return s / 1.9


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- cahaya, kamera, langit ----------
def sun(rot, color, strength, angle=2):
    d = bpy.data.lights.new('sun', 'SUN')
    d.energy, d.color, d.angle = strength, hexc(color), math.radians(angle)
    o = link(bpy.data.objects.new('sun', d))
    o.rotation_euler = [math.radians(a) for a in rot]


def aim(o, target):
    o.rotation_euler = (Vector(target) - o.location).to_track_quat('-Z', 'Y').to_euler()


def area(loc, target, size, color, power, sy=None):
    d = bpy.data.lights.new('a', 'AREA')
    d.energy, d.color, d.size = power, hexc(color), size
    if sy:
        d.shape = 'RECTANGLE'
        d.size_y = sy
    o = link(bpy.data.objects.new('a', d))
    o.location = loc
    aim(o, target)
    o.visible_camera = False
    return o


def point(loc, color, power, r=.1):
    d = bpy.data.lights.new('p', 'POINT')
    d.energy, d.color, d.shadow_soft_size = power, hexc(color), r
    o = link(bpy.data.objects.new('p', d))
    o.location = loc
    return o


def camera(loc, target, lens=30, ortho=None, fstop=None, focus=None, shift=(0, 0)):
    c = bpy.data.cameras.new('c')
    c.lens = lens
    c.clip_end = 5000
    if ortho:
        c.type = 'ORTHO'
        c.ortho_scale = ortho
    if fstop:
        c.dof.use_dof = True
        c.dof.aperture_fstop = fstop
        c.dof.focus_distance = focus
    c.shift_x, c.shift_y = shift
    o = link(bpy.data.objects.new('c', c))
    o.location = loc
    aim(o, target)
    bpy.context.scene.camera = o
    return o


def sky(stops, strength=1, stars=0):
    """stops: [(posisi 0..1 dari horizon bawah ke zenit, warna)]"""
    w = bpy.data.worlds.new('w')
    bpy.context.scene.world = w
    w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    n.clear()
    tc = n.new('ShaderNodeTexCoord')
    sp = n.new('ShaderNodeSeparateXYZ')
    mr = n.new('ShaderNodeMapRange')
    mr.inputs['From Min'].default_value = -.15
    mr.inputs['From Max'].default_value = .75
    r = n.new('ShaderNodeValToRGB')
    r.color_ramp.interpolation = 'EASE'
    els = r.color_ramp.elements
    while len(els) < len(stops):
        els.new(.5)
    for e, (p, c) in zip(els, stops):
        e.position = p
        e.color = (*hexc(c), 1)
    bg = n.new('ShaderNodeBackground')
    bg.inputs[1].default_value = strength
    o = n.new('ShaderNodeOutputWorld')
    l.new(tc.outputs['Generated'], sp.inputs[0])
    l.new(sp.outputs['Z'], mr.inputs['Value'])
    l.new(mr.outputs[0], r.inputs[0])
    l.new(r.outputs[0], bg.inputs[0])
    l.new(bg.outputs[0], o.inputs[0])


# ---------- tumbuhan & awan ----------
def leaves(name, centers, radii, n_per, size, palette, m, flat=.85):
    """Rimbun daun: segitiga kecil di kulit bola. Warna makin terang ke atas."""
    V, C = [], []
    pal = np.array([hexc(c) for c in palette])
    for c, r in zip(centers, radii):
        n = int(n_per * r * r)
        d = rng.normal(size=(n, 3))
        d /= np.linalg.norm(d, axis=1)[:, None]
        rad = r * (1 - .28 * rng.random(n) ** 2) * (1 + .1 * fbm(d[:, 0] * 4 + c[0], d[:, 1] * 4 + d[:, 2] * 3))
        p = np.array(c) + d * rad[:, None] * np.array([1, 1, flat])
        nrm = d + rng.normal(size=(n, 3)) * .55
        nrm /= np.linalg.norm(nrm, axis=1)[:, None]
        t = np.cross(nrm, rng.normal(size=(n, 3)))
        t /= np.linalg.norm(t, axis=1)[:, None]
        b = np.cross(nrm, t)
        s = size * (.6 + .8 * rng.random(n))[:, None]
        tri = np.stack([p - t * s * .6, p + t * s * .6, p + b * s * 1.5, p - b * s * .7], 1)
        k = np.clip((d[:, 2] * .5 + .5) * .75 + rng.random(n) * .3, 0, .999) * (len(pal) - 1)
        i = k.astype(int)
        col = pal[i] + (pal[np.minimum(i + 1, len(pal) - 1)] - pal[i]) * (k - i)[:, None]
        V.append(tri.reshape(-1, 3))
        C.append(np.repeat(col, 4, 0))
    V = np.concatenate(V)
    C = np.concatenate(C)
    q = np.arange(0, len(V), 4)
    T = np.concatenate([np.stack([q, q + 1, q + 2], 1), np.stack([q + 1, q, q + 3], 1)])
    return fastmesh(name, V, T, C, m)


def cloud(loc, size, m, n=14, flat=.55, seed=0, voxel=None):
    """Awan gembul: gabungan bola, di-remesh jadi satu bentuk halus."""
    import bmesh
    rd = random.Random(seed)
    bm = bmesh.new()
    for i in range(n):
        t = (i / (n - 1) - .5) * 2
        r = (1 - .62 * abs(t)) * rd.uniform(.32, .55)
        mtx = Matrix.Translation((t * 1.25 + rd.uniform(-.1, .1), rd.uniform(-.3, .3), r * rd.uniform(.25, .85)))
        bmesh.ops.create_icosphere(bm, subdivisions=3, radius=r, matrix=mtx)
    me = bpy.data.meshes.new('cloud')
    bm.to_mesh(me)
    bm.free()
    me.materials.append(m)
    o = link(bpy.data.objects.new('cloud', me))
    o.location = loc
    o.scale = (size, size * .8, size * flat * 1.6)
    r = o.modifiers.new('r', 'REMESH')
    r.mode = 'VOXEL'
    r.voxel_size = voxel or .045
    r.use_smooth_shade = True
    s = o.modifiers.new('s', 'SMOOTH')
    s.iterations = 5
    tx = bpy.data.textures.new('cl', 'CLOUDS')
    tx.noise_scale = .22
    d = o.modifiers.new('d', 'DISPLACE')
    d.texture = tx
    d.strength = .1
    return o


def fallmat(name, color, strength, alpha=.85):
    """Air terjun: serat vertikal, memudar ke bawah dan ke tepi (pakai UV)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    n.clear()
    o = n.new('ShaderNodeOutputMaterial')
    e = n.new('ShaderNodeEmission')
    e.inputs[0].default_value = (*hexc(color), 1)
    e.inputs[1].default_value = strength
    t = n.new('ShaderNodeBsdfTransparent')
    mx = n.new('ShaderNodeMixShader')
    uv = n.new('ShaderNodeUVMap')
    sp = n.new('ShaderNodeSeparateXYZ')
    mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (9, .7, 1)
    nz = n.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 2.2
    l.new(uv.outputs[0], sp.inputs[0])
    l.new(uv.outputs[0], mp.inputs[0])
    l.new(mp.outputs[0], nz.inputs['Vector'])

    def math_(op, a, b):
        q = n.new('ShaderNodeMath')
        q.operation = op
        for i, v in enumerate((a, b)):
            if isinstance(v, (int, float)):
                q.inputs[i].default_value = v
            else:
                l.new(v, q.inputs[i])
        return q.outputs[0]
    u = sp.outputs['X']
    edge = math_('MULTIPLY', math_('MULTIPLY', u, math_('SUBTRACT', 1, u)), 4)
    fade = math_('POWER', sp.outputs['Y'], .8)
    st = math_('ADD', math_('MULTIPLY', nz.outputs[0], 1.5), -.1)
    a = math_('MULTIPLY', math_('MULTIPLY', math_('MULTIPLY', edge, fade), st), alpha)
    c = n.new('ShaderNodeClamp')
    l.new(a, c.inputs[0])
    l.new(c.outputs[0], mx.inputs[0])
    l.new(t.outputs[0], mx.inputs[1])
    l.new(e.outputs[0], mx.inputs[2])
    l.new(mx.outputs[0], o.inputs[0])
    return m
