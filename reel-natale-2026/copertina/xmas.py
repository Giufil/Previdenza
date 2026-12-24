# allestimento natalizio 3D: rami d'abete, regali, palline, lucine (sfondo trasparente)
import bpy,random,math,sys
from mathutils import Vector,Matrix,Euler
mode=sys.argv[-1];random.seed(11);bpy.ops.wm.read_factory_settings(use_empty=True);S=bpy.context.scene
def mat(c,rough=.5,metal=0,coat=0,em=0,noise=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat
    if em: b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=em
    if noise:
        n=m.node_tree.nodes;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise;u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=.15;m.node_tree.links.new(t.outputs['Fac'],u.inputs['Height']);m.node_tree.links.new(u.outputs[0],b.inputs['Normal'])
    return m
G1,G2,WD=mat((.018,.085,.032),.55),mat((.035,.13,.045),.5),mat((.07,.035,.015),.8);SN=mat((.9,.93,1),.6)
RED,GOL,CRE,GRN=mat((.50,.006,.014),.32,0,.6),mat((.95,.58,.14),.22,1),mat((.72,.64,.50),.5,0,.15,0,40),mat((.01,.13,.06),.35,0,.5)
BR,BG=mat((.52,.004,.012),.14,.55,1),mat((.95,.56,.13),.18,1,.5);LT=mat((1,.62,.20),.3,0,0,14)
def mesh(name,V,F,mats,idx):
    me=bpy.data.meshes.new(name);me.from_pydata(V,[],F);[me.materials.append(m) for m in mats];me.polygons.foreach_set('material_index',idx);me.update();return me
def branch(seed,snow):
    r=random.Random(seed);V,F,I=[],[],[]
    def stick(a,b,w,mi):
        d=(b-a).normalized();u=d.orthogonal().normalized();v=d.cross(u);n=len(V)
        for k in range(3): V.append(a+(u*math.cos(k*2.094)+v*math.sin(k*2.094))*w)
        V.append(b)
        for k in range(3): F.append((n+k,n+(k+1)%3,n+3));I.append(mi)
    def twig(a,d,L,dens):
        b=a+d*L;stick(a,b,.022+.012*L,2);N=int(L*dens)
        for k in range(N):
            t=k/N;p=a+d*L*t;u=d.orthogonal().normalized();q=Matrix.Rotation(r.uniform(0,6.283),3,d);nd=(q@u*r.uniform(.75,1.05)+d*r.uniform(.55,1)).normalized();l=r.uniform(.24,.36)*(1-.35*t)
            stick(p,p+nd*l,.0125,3 if snow and nd.z>.45 and r.random()<.55 else r.random()<.45)
    a=Vector((0,0,0));d=Vector((1,0,0));twig(a,d,3.0,120)
    for k in range(9):
        t=.35+k*.27;s=1 if k%2 else -1;dd=(d+Vector((0,r.uniform(-.35,.35),s*r.uniform(.6,.9)))).normalized();twig(Vector((t,0,0)),dd,1.45*(1-.24*t)+.1,120)
    return mesh('b',V,F,[G1,G2,WD,SN],I)
BM=[branch(i,1) for i in range(4)]
X=lambda x,y:((x-540)/100,(960-y)/100)
def add(me,loc,rot,s):
    o=bpy.data.objects.new('o',me);o.location=loc;o.rotation_euler=rot;o.scale=(s,)*3;S.collection.objects.link(o);return o
def fir(x,y,dep,ang,s): a,b=X(x,y);add(random.choice(BM),(a,dep,b),(random.uniform(-.5,.5),-math.radians(ang),0),s)
def ball(x,y,r,m,dep,tx=0,string=0):
    a,c=X(x,y);p=Vector((a,dep,c));bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=r,location=p);bpy.ops.object.shade_smooth();bpy.context.object.data.materials.append(m)
    up=Vector((tx,-.2,1)).normalized();bpy.ops.mesh.primitive_cylinder_add(radius=r*.19,depth=r*.24,location=p+up*r*1.05);o=bpy.context.object;o.rotation_euler=up.to_track_quat('Z','Y').to_euler();o.data.materials.append(GOL)
    bpy.ops.mesh.primitive_torus_add(major_radius=r*.12,minor_radius=r*.022,location=p+up*r*1.27,rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(GOL)
    if string: bpy.ops.mesh.primitive_cylinder_add(radius=.012,depth=string,location=p+Vector((0,0,r*1.35+string/2)));bpy.context.object.data.materials.append(GOL)
def gift(x,y,dim,box,rib,dep,rot):
    a,c=X(x,y);R=Euler([math.radians(q) for q in rot]).to_matrix().to_4x4();T=Matrix.Translation((a,dep,c))@R;w,d,h=dim
    def cube(sz,off,m,bev=.03):
        bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.data.transform(Matrix.Diagonal((*sz,1)));o.matrix_world=T@Matrix.Translation(off);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;o.data.materials.append(m)
    cube((w,d,h),(0,0,0),box);cube((w*1.05,d*1.05,h*.2),(0,0,h*.46),box);t=.19*w**.5
    for hh,z,k in ((h*1.004,0,1.012),(h*.204,h*.46,1.058)): cube((t,d*k,hh),(0,0,z),rib,.008);cube((w*k,t,hh),(0,0,z),rib,.008)
    for s in (-1,1):
        for rr,tilt,q in ((.36,38,0),(.27,62,.5)):
            bpy.ops.mesh.primitive_torus_add(major_segments=48,minor_segments=12,major_radius=rr*w**.5*.8,minor_radius=.055*w**.5);o=bpy.context.object;o.data.transform(Matrix.Diagonal((1.25,.62,2.3,1)));bpy.ops.object.shade_smooth()
            o.matrix_world=T@Matrix.Translation((s*.36*w**.5,0,h*.56+.24*w**.5))@Matrix.Rotation(q,4,'Z')@Matrix.Rotation(-s*math.radians(tilt-20),4,'Y')@Matrix.Rotation(math.pi/2,4,'X');o.data.materials.append(rib)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.14*w**.5);o=bpy.context.object;o.matrix_world=T@Matrix.Translation((0,0,h*.56+.12*w**.5));bpy.ops.object.shade_smooth();o.data.materials.append(rib)
def light(p,e,c,sz,tgt):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=c;l.size=sz;o=bpy.data.objects.new('l',l);o.location=p;o.rotation_euler=(Vector(tgt)-Vector(p)).to_track_quat('-Z','Y').to_euler();S.collection.objects.link(o)
if mode=='pile':
    for k in range(210):
        x=random.uniform(-60,1140);e=abs(x-540)/540;top=1800-430*max(0,e-.25)/.75;y=random.uniform(top,1990);out=90-(x-540)/540*48+random.uniform(-38,38)
        fir(x,y,3-(y-top)/85+random.uniform(-.4,.4),out,random.uniform(.5,.78))
    gift(112,1585,(2.5,2.2,2.0),RED,GOL,-1.5,(24,4,28));gift(975,1590,(2.45,2.2,2.05),CRE,RED,-1.5,(24,-4,-30));gift(262,1712,(1.45,1.35,1.15),GRN,GOL,-4.4,(26,3,-24));gift(815,1722,(1.4,1.3,1.1),RED,GOL,-4.4,(26,-3,26))
    for x,y,r,m,t in [(62,1770,.60,BG,.3),(1012,1775,.62,BR,-.3),(372,1790,.33,BR,-.2),(722,1800,.30,BG,.3),(150,1845,.45,BR,.2),(905,1850,.42,BG,-.2)]: ball(x,y,r,m,-5.4,t)
    for k in range(90):
        x=random.uniform(0,1080);e=abs(x-540)/540;y=random.uniform(1690-300*max(0,e-.25)/.75,1900)
        if 340<x<745 and y>1720: continue
        if (x<360 or x>715) and 1440<y<1800: continue
        a,c=X(x,y);bpy.ops.mesh.primitive_uv_sphere_add(radius=.045,location=(a,-6.2,c));bpy.ops.object.shade_smooth();bpy.context.object.data.materials.append(LT)
    light((-9,-14,8),1900,(1,.82,.6),5,(0,0,-6));light((10,-14,6),950,(1,.68,.42),4,(0,0,-6));light((0,-18,-2),350,(.8,.88,1),8,(0,0,-7))
else:
    for x,y,a,s in [(-60,-20,-8,1.05),(-50,40,-22,.8),(120,-60,-30,.75),(300,-70,-60,.6),(-40,-40,18,.9),(1150,-30,186,1.15),(1140,60,203,1.05),(1000,-60,215,.85),(1150,170,212,.85),(830,-70,240,.65),(1150,-40,170,.9),(1130,20,226,1.)]: fir(x,y,random.uniform(-1,1),a,s)
    ball(70,205,.50,BR,-2,0,1.6);ball(985,300,.62,BR,-2,0,2.6);ball(868,165,.42,BG,-2,0,1.6);ball(1052,470,.40,BG,-2,0,4)
    for k in range(20):
        x,y=random.choice([(random.uniform(0,330),random.uniform(0,70)),(random.uniform(800,1080),random.uniform(0,230))]);a,c=X(x,y);bpy.ops.mesh.primitive_uv_sphere_add(radius=.045,location=(a,-2.5,c));bpy.context.object.data.materials.append(LT)
    light((-9,-12,12),1700,(1,.85,.65),5,(0,0,7));light((9,-14,2),1200,(1,.7,.45),4,(3,0,7))
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.32,.32,1);w.node_tree.nodes['Background'].inputs[1].default_value=.55
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.type='ORTHO';co.location=(0,-30,0);co.rotation_euler=(math.pi/2,0,0);S.render.resolution_x,S.render.resolution_y=1080,1920;cam.ortho_scale=19.2
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=40;S.cycles.use_denoising=True;S.cycles.max_bounces=4
S.render.film_transparent=True;S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA';S.view_settings.view_transform='Standard'
S.render.filepath=f'/tmp/claude-0/s/492255976298/scratchpad/cov/x_{mode}.png';bpy.ops.render.render(write_still=True)
