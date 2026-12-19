# «Белая линия» — коренной зуб в разрезе + имплант с абатментом и циркониевой коронкой.
# blender -b -P tooth.py -- build   →  model/tooth.glb (Draco)
# Слои: enamel, dentin, pulp, root, crown (цирконий), implant (титан), abut (абатмент).
# У каждого слоя два материала: <имя> — наружная поверхность, <имя>_cut — плоскость разреза.
import bpy, bmesh, math, os, sys, random
from mathutils import Vector, noise
D = os.path.dirname(os.path.abspath(__file__)); OUT = D + '/../model/'; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene; col = sc.collection
VS = float(os.environ.get('VS', '.011'))

def sel(*obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]

def apply_all(o):
    sel(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def join(obs, name):
    sel(*obs); bpy.ops.object.join(); o = bpy.context.object; o.name = name; return o

def sphere(loc, s, name='s'):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, location=loc); o = bpy.context.object; o.scale = s; o.name = name
    sel(o); bpy.ops.object.transform_apply(scale=True); return o

def mesh_obj(bm, name):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o = bpy.data.objects.new(name, me); col.objects.link(o); return o

def root(top, bot, r1, r2, bend=(0, 0), name='r'):
    """изогнутый конусный корень/канал из колец"""
    bm = bmesh.new(); N = 24; K = 18; rings = []
    for k in range(K + 1):
        t = k / K; p = Vector(top).lerp(Vector(bot), t)
        p.x += bend[0] * math.sin(t * math.pi * .9); p.y += bend[1] * math.sin(t * math.pi * .9)
        r = r1 + (r2 - r1) * t ** 1.3
        rings.append([bm.verts.new((p.x + math.cos(a) * r * 1.15, p.y + math.sin(a) * r * .85, p.z)) for a in [i / N * 2 * math.pi for i in range(N)]])
    for k in range(K):
        for i in range(N):
            bm.faces.new((rings[k][i], rings[k][(i + 1) % N], rings[k + 1][(i + 1) % N], rings[k + 1][i]))
    bm.faces.new(rings[0][::-1]); tip = bm.verts.new(Vector(bot) + Vector((bend[0] * .1, bend[1] * .1, -r2 * .8)))
    for i in range(N): bm.faces.new((rings[-1][i], rings[-1][(i + 1) % N], tip))
    return mesh_obj(bm, name)

def lathe(prof, name, N=72, rfun=None):
    """тело вращения: prof = [(r, z)…] сверху вниз; rfun(r,z,θ) — модуляция радиуса (резьба). Замкнутое, manifold."""
    bm = bmesh.new(); rings = []
    for r, z in prof:
        ring = []
        for i in range(N):
            a = i / N * 2 * math.pi; rr = rfun(r, z, a) if rfun else r
            ring.append(bm.verts.new((math.cos(a) * rr, math.sin(a) * rr, z)))
        rings.append(ring)
    for k in range(len(rings) - 1):
        for i in range(N):
            bm.faces.new((rings[k][i], rings[k + 1][i], rings[k + 1][(i + 1) % N], rings[k][(i + 1) % N]))
    top = bm.verts.new((0, 0, prof[0][1])); bot = bm.verts.new((0, 0, prof[-1][1]))
    for i in range(N):
        bm.faces.new((top, rings[0][i], rings[0][(i + 1) % N]))
        bm.faces.new((bot, rings[-1][(i + 1) % N], rings[-1][i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return mesh_obj(bm, name)

def remesh(o, vs=VS, smooth=8):
    m = o.modifiers.new('rm', 'REMESH'); m.mode = 'VOXEL'; m.voxel_size = vs
    s = o.modifiers.new('sm', 'SMOOTH'); s.iterations = smooth; s.factor = .6
    apply_all(o)

def normals(o):
    # нормали берём заранее: обращение к v.normal после правки v.co пересчитывает их заново (медленно и неверно)
    return [v.normal.copy() for v in o.data.vertices]

def displace(o, amt):
    ns = normals(o)
    for v, n in zip(o.data.vertices, ns): v.co += n * amt
    o.data.update()

def boolean(a, b, op):
    n0 = len(a.data.vertices)
    for solver in ('MANIFOLD', 'EXACT'):
        bk = a.data.copy()
        m = a.modifiers.new('b', 'BOOLEAN'); m.operation = op; m.object = b; m.solver = solver; apply_all(a)
        if len(a.data.vertices) > 40 and len(a.data.vertices) != n0: bpy.data.meshes.remove(bk); return
        print('  boolean', a.name, op, b.name, solver, 'FAILED → retry'); old = a.data; a.data = bk; bpy.data.meshes.remove(old)
    raise SystemExit('boolean failed: ' + a.name)

def dup(o, name):
    n = o.copy(); n.data = o.data.copy(); n.name = name; col.objects.link(n); return n

def box(name, lo, hi):
    bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.name = name
    o.scale = [hi[i] - lo[i] for i in range(3)]; o.location = [(hi[i] + lo[i]) / 2 for i in range(3)]
    sel(o); bpy.ops.object.transform_apply(scale=True, location=True); return o

def halve(o):
    """убираем переднюю половину (y<0) — разрез к зрителю"""
    c = box('cut', (-3, -3, -3), (3, 0, 3)); boolean(o, c, 'DIFFERENCE'); bpy.data.objects.remove(c)

def tri(u):  # профиль витка: пологая верхняя грань, крутая нижняя (как у упорной резьбы)
    u %= 1
    return u / .62 if u < .62 else (1 - u) / .38

# ---------------- зуб ----------------
def tooth():
    random.seed(4)
    parts = [sphere((0, 0, .34), (.5, .46, .36), 'cr')]
    for i, (x, y, h) in enumerate([(.2, .19, .64), (-.21, .18, .61), (.2, -.19, .62), (-.2, -.2, .6)]):
        parts.append(sphere((x, y, h), (.2, .19, .16), 'cu%d' % i))
    parts.append(root((0, 0, .18), (0, 0, -.05), .43, .36, name='neck'))
    parts.append(root((.18, .14, .05), (.32, .2, -1.25), .18, .05, (.08, .02), 'r1'))
    parts.append(root((.18, -.16, .05), (.3, -.24, -1.2), .17, .05, (.06, -.03), 'r2'))
    parts.append(root((-.2, 0, .05), (-.36, 0, -1.3), .21, .06, (-.07, 0), 'r3'))
    T = join(parts, 'T'); remesh(T, VS, 10)
    # органика: фиссуры между буграми + лёгкая неровность
    ns = normals(T)
    for v, nv in zip(T.data.vertices, ns):
        c = v.co.copy(); n = noise.noise(c * 7) * .006 + noise.noise(c * 22) * .002
        if c.z > .5:  # борозды по осям между буграми
            f = math.exp(-(c.x / .045) ** 2) + math.exp(-(c.y / .04) ** 2)
            n -= .022 * min(1, f) * min(1, (c.z - .5) / .12)
        v.co += nv * n
    T.data.update()
    Dn = dup(T, 'Dcore'); displace(Dn, -.07); remesh(Dn, VS, 6)
    pp = [sphere((0, 0, .3), (.2, .17, .13), 'pc')]
    for i, (x, y, h) in enumerate([(.11, .1, .42), (-.11, .1, .41), (.11, -.1, .41), (-.11, -.1, .4)]):
        pp.append(sphere((x, y, h), (.06, .06, .08), 'ph%d' % i))
    pp.append(root((.14, .11, .22), (.3, .19, -1.12), .065, .012, (.07, .02), 'c1'))
    pp.append(root((.14, -.12, .22), (.28, -.22, -1.08), .06, .012, (.05, -.03), 'c2'))
    pp.append(root((-.15, 0, .22), (-.33, 0, -1.17), .07, .013, (-.06, 0), 'c3'))
    P = join(pp, 'pulp'); remesh(P, .008, 6)
    up = box('up', (-3, -3, 0), (3, 3, 3)); dn = box('dn', (-3, -3, -3), (3, 3, 0))
    en = dup(T, 'enamel'); boolean(en, up, 'INTERSECT'); boolean(en, Dn, 'DIFFERENCE')
    de = dup(Dn, 'dentin'); boolean(de, up, 'INTERSECT'); boolean(de, P, 'DIFFERENCE')
    ro = dup(T, 'root'); boolean(ro, dn, 'INTERSECT'); boolean(ro, P, 'DIFFERENCE')
    cr = dup(T, 'crown'); boolean(cr, up, 'INTERSECT')
    for o in (up, dn, Dn): bpy.data.objects.remove(o)
    return T, en, de, ro, P, cr

# ---------------- имплант ----------------
def implant():
    zt, zc, zb = 0.0, -.15, -1.16      # платформа, низ шейки, апекс
    P_ = .05                            # шаг резьбы
    def core(z):                        # радиус сердечника: конус к апексу
        t = (zc - z) / (zc - zb); return .128 - .035 * t ** 1.4
    def depth(z):                       # высота витка, гаснет у шейки и апекса
        a = min(1, (zc - z) / .06); b = min(1, (z - zb) / .14); return .042 * max(0, a) * max(0, b)
    prof = [(.172, zt), (.176, zt - .012), (.176, -.05), (.168, -.11), (.15, zc)]
    z = zc - .004
    while z > zb + .02: prof.append((core(z), z)); z -= P_ / 14
    for k in range(1, 9):               # скруглённый апекс
        a = k / 8 * math.pi / 2; prof.append((core(zb + .02) * math.cos(a), zb + .02 - .055 * math.sin(a)))
    prof[-1] = (.004, prof[-1][1])
    def thr(r, z, a):
        if z >= zc: return r
        return r + depth(z) * tri((z - zb) / P_ + a / (2 * math.pi))
    body = lathe(prof, 'implant', 96, thr)
    # внутренний канал под винт абатмента + шестигранник
    bore = lathe([(.068, .05), (.068, -.62), (.035, -.66), (.004, -.67)], 'bore', 48)
    hexo = lathe([(.1, .05), (.1, -.09), (.004, -.1)], 'hex', 6)
    boolean(body, bore, 'DIFFERENCE'); boolean(body, hexo, 'DIFFERENCE')
    for o in (bore, hexo): bpy.data.objects.remove(o)
    # абатмент: конус под коронку + шестигранная посадка + винт в канале
    ab = lathe([(.004, .4), (.07, .4), (.095, .39), (.104, .37), (.118, .1), (.146, .04), (.15, .022), (.168, .006), (.168, 0)], 'abut', 72)
    hx = lathe([(.097, 0), (.097, -.088), (.004, -.09)], 'abhex', 6)
    def sthr(r, z, a):
        if z > -.34 or z < -.6: return r
        return r + .012 * tri((z + 1) / .022 + a / (2 * math.pi))
    sprof = [(.062, -.08)] + [(.05, -.1 - k * .0016) for k in range(0, 330)] + [(.03, -.63), (.004, -.635)]
    sprof[1] = (.05, -.1)
    screw = lathe(sprof, 'screw', 48, sthr)
    boolean(ab, hx, 'UNION'); boolean(ab, screw, 'UNION')
    for o in (hx, screw): bpy.data.objects.remove(o)
    return body, ab

# ---------------- материалы / разрез / цвета ----------------
def mats(o, name):
    me = o.data; me.materials.clear()
    for n in (name, name + '_cut'): me.materials.append(bpy.data.materials.get(n) or bpy.data.materials.new(n))
    for p in me.polygons:
        p.use_smooth = not (p.normal.y < -.97)
        p.material_index = 1 if p.normal.y < -.97 and abs(p.center.y) < .002 else 0

def uvs(o):
    """наружные грани — цилиндрическая развёртка (u=угол, v=высота), разрез — плоская (x,z)"""
    me = o.data; uv = me.uv_layers.new(name='UVMap')
    for p in me.polygons:
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            if p.material_index == 1: uv.data[li].uv = (v.x * .5 + .5, v.z * .5 + .5)
            else: uv.data[li].uv = ((math.atan2(v.y, v.x) / (2 * math.pi)) % 1, v.z * .5 + .5)
    # шов цилиндрической развёртки: выровнять u внутри грани
    for p in me.polygons:
        if p.material_index: continue
        us = [uv.data[li].uv[0] for li in p.loop_indices]
        if max(us) - min(us) > .5:
            for li in p.loop_indices:
                if uv.data[li].uv[0] < .5: uv.data[li].uv[0] += 1

def vcol(o, kind):
    me = o.data; a = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    zs = [v.co.z for v in me.vertices]; z0, z1 = min(zs), max(zs)
    for p in me.polygons:
        for li in p.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co; t = (v.z - z0) / max(1e-6, z1 - z0)
            n = noise.noise(v * 9) * .5 + .5
            if kind == 'enamel':   c = (.97 - .05 * n * (1 - t), .95 - .06 * n * (1 - t), .9 - .1 * (1 - t))      # к шейке желтее
            elif kind == 'dentin': c = (.98, .9 - .04 * n, .74 - .06 * n)
            elif kind == 'root':   c = (.95 - .08 * (1 - t) - .04 * n, .86 - .12 * (1 - t) - .04 * n, .7 - .16 * (1 - t) - .03 * n)
            elif kind == 'pulp':   c = (.86 + .1 * n, .3 + .1 * n, .34 + .06 * n)
            else:                  c = (1, 1, 1)
            a.data[li].color = (*c, 1)

def build():
    T, en, de, ro, P, cr = tooth()
    imp, ab = implant()
    # коронка: полость под абатмент (зазор под цемент)
    cav = dup(ab, 'cav'); cav.scale = (1.04, 1.04, 1.02); cav.location.z = -.004; sel(cav); bpy.ops.object.transform_apply(scale=True, location=True)
    boolean(cr, cav, 'DIFFERENCE'); bpy.data.objects.remove(cav)
    # профиль выхода: коронка сужается к платформе импланта, как у настоящей
    em = lathe([(.004, 1.2), (.7, 1.2), (.7, .4), (.6, .3), (.42, .16), (.26, .05), (.185, 0), (.004, -.01)], 'emerge', 96)
    boolean(cr, em, 'INTERSECT'); bpy.data.objects.remove(em)
    bpy.data.objects.remove(T)
    for o in (en, de, ro, P, cr, imp, ab): halve(o)
    for o, k in [(en, 'enamel'), (de, 'dentin'), (ro, 'root'), (P, 'pulp'), (cr, 'crown'), (imp, 'implant'), (ab, 'abut')]:
        mats(o, k); uvs(o); vcol(o, k)
        print('%-8s verts %6d  cut faces %d' % (k, len(o.data.vertices), sum(1 for p in o.data.polygons if p.material_index)))

build()
bpy.ops.wm.save_as_mainfile(filepath=D + '/tooth.blend')
bpy.ops.export_scene.gltf(filepath=OUT + 'tooth.glb', export_format='GLB', export_draco_mesh_compression_enable=True,
                          export_draco_mesh_compression_level=7, export_draco_texcoord_quantization=12, export_yup=True, export_apply=True,
                          export_image_format='NONE', export_materials='EXPORT', use_selection=False,
                          export_vertex_color='ACTIVE', export_all_vertex_colors=False)
