# carbone 3D: mucchio in basso con braci, piu' pezzi in volo sfocati (sfondo trasparente)
import bpy,random,math,sys
from mathutils import Vector
mode=sys.argv[-1];random.seed(4)
bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(ember):
    m=bpy.data.materials.new('c');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF']
    b.inputs['Base Color'].default_value=(.012,.012,.014,1);b.inputs['Specular IOR Level'].default_value=.75
    t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=7;t.inputs['Detail'].default_value=8
    r=n.new('ShaderNodeMapRange');r.inputs[3].default_value=.16;r.inputs[4].default_value=.62;l.new(t.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Roughness'])
    u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.55;u.inputs['Distance'].default_value=.06;l.new(t.outputs['Fac'],u.inputs['Height']);l.new(u.outputs[0],b.inputs['Normal'])
    if ember:
        e=n.new('ShaderNodeTexNoise');e.inputs['Scale'].default_value=2.6;e.inputs['Detail'].default_value=10
        k=n.new('ShaderNodeValToRGB');k.color_ramp.elements[0].position=.53;k.color_ramp.elements[0].color=(0,0,0,1);k.color_ramp.elements[1].position=.66;k.color_ramp.elements[1].color=(1,.30,.03,1)
        l.new(e.outputs['Fac'],k.inputs[0]);l.new(k.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=7
    return m
M=[mat(0),mat(0),mat(1)]
def lump(i):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2,radius=1);o=bpy.context.object;rn=random.Random(i)
    # tagli piani casuali = facce spezzate del carbone
    me=o.data
    P=[(Vector((rn.gauss(0,1),rn.gauss(0,1),rn.gauss(0,1))).normalized(),rn.uniform(.5,.85)) for _ in range(13)]
    for v in me.vertices:
        for nrm,d in P:
            q=v.co.dot(nrm)
            if q>d: v.co-=nrm*(q-d)
        v.co*=1+rn.uniform(-.03,.03)
    me.transform(__import__('mathutils').Matrix.Diagonal((rn.uniform(.8,1.25),rn.uniform(.75,1.1),rn.uniform(.65,.95),1)))
    bv=o.modifiers.new('b','BEVEL');bv.width=.025;bv.segments=2;bv.limit_method='ANGLE';bv.angle_limit=.35
    return o.data,o
B=[lump(i) for i in range(12)]
for _,o in B: o.location=(0,0,-500)
def put(p,s,m):
    d,o=random.choice(B);x=o.copy();x.data=d.copy();x.data.materials.append(m);x.location=p;x.scale=(s,)*3;x.rotation_euler=[random.uniform(0,6.28) for _ in range(3)];S.collection.objects.link(x)
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co
def light(p,e,c,sz,tgt=(0,0,0)):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=c;l.size=sz;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.17,1);w.node_tree.nodes['Background'].inputs[1].default_value=.5
cam.type='ORTHO';co.location=(0,-30,0);co.rotation_euler=(math.pi/2,0,0)
S.render.resolution_x,S.render.resolution_y=1080,1920;cam.ortho_scale=19.2      # 1 unita' = 100 px
X=lambda x,y:((x-540)/100,(960-y)/100)
if mode=='pile':
    # profilo a V: alto ai lati, basso al centro per lasciare vedere la lettera
    for k in range(620):
        x=random.uniform(-40,1120);e=abs(x-540)/540;top=1590-470*max(0,e-.18)**1.15/.82**1.15+random.uniform(-15,25)
        y=random.uniform(top,1960);d=(y-top)/400;s=random.uniform(.42,.82);a,b=X(x,y)
        put((a,2.5-d*5+random.uniform(-.5,.5),b),s,random.choices(M,[5,5,.9+1.2*(y>1500)])[0])
    red=bpy.data.materials.new('r');red.use_nodes=True;b=red.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.42,.004,.012,1);b.inputs['Metallic'].default_value=.55;b.inputs['Roughness'].default_value=.16;b.inputs['Coat Weight'].default_value=1
    gol=bpy.data.materials.new('g');gol.use_nodes=True;b=gol.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(.9,.55,.12,1);b.inputs['Metallic'].default_value=1;b.inputs['Roughness'].default_value=.25
    for x,y,r,tx in [(112,1530,.82,.3),(992,1545,.90,-.35),(850,1690,.5,.5),(228,1690,.5,-.4)]:
        a,c=X(x,y);bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=(a,-5.2,c));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(red)
        up=Vector((tx,-.35,1)).normalized();bpy.ops.mesh.primitive_cylinder_add(radius=r*.2,depth=r*.24,location=Vector((a,-5.2,c))+up*r*1.05);o=bpy.context.object;o.rotation_euler=up.to_track_quat('Z','Y').to_euler();o.data.materials.append(gol)
        bpy.ops.mesh.primitive_torus_add(major_radius=r*.12,minor_radius=r*.022,location=Vector((a,-5.2,c))+up*r*1.27,rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(gol)
    light((-9,-12,12),1900,(1,.80,.55),5,(0,0,-5));light((10,-6,9),1500,(1,.55,.22),4,(0,0,-5));light((0,-16,-14),500,(1,.35,.1),6,(0,0,-6))
else:
    for x,y,s in [(60,175,1.05),(1010,120,1.35),(985,640,.62),(40,560,.62),(925,335,.42),(120,30,.45)]:
        a,b=X(x,y);put((a,0,b),s,M[0] if s>1 or random.random()<.5 else M[2])
    light((-9,-12,12),1900,(1,.80,.55),5);light((10,-6,3),1700,(1,.55,.22),4)
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=4
S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard'
S.render.filepath=f'/tmp/claude-0/s/492255976298/scratchpad/cov/{mode}.png';bpy.ops.render.render(write_still=True)
