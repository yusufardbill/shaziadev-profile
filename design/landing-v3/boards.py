import os, sys; S=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,S)
from lib import *
NAMES={'id':['Tampilan','Kode','Database','Server'],'en':['Interface','Code','Database','Server']}[os.environ.get('BOARD_LANG','id')]; TEX=os.environ.get('BOARD_TEX',S)  # diatur images.mjs
import bmesh
a=sys.argv[sys.argv.index('--')+1:]; out,w,h,sm=a[0],int(a[1]),int(a[2]),int(a[3]); mode=a[4] if len(a)>4 else 'wide'
reset(); setup(out,w,h,sm); s=bpy.context.scene; s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'; s.view_settings.view_transform='Standard'
def mat(n,c,r=.5,m=0,tex=None):
    M=bpy.data.materials.new(n);M.use_nodes=True;N=M.node_tree.nodes;b=N['Principled BSDF'];b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=m
    b.inputs['Specular IOR Level'].default_value=.25
    if tex:
        t=N.new('ShaderNodeTexImage');t.image=bpy.data.images.load(tex);t.interpolation='Cubic'
        q=N.new('ShaderNodeMixRGB');q.blend_type='MULTIPLY';q.inputs[0].default_value=1;q.inputs[2].default_value=(.36,.36,.38,1);M.node_tree.links.new(t.outputs[0],q.inputs[1]);M.node_tree.links.new(q.outputs[0],b.inputs['Base Color']);M.node_tree.links.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=.7;b.inputs['Specular IOR Level'].default_value=0;b.inputs['Roughness'].default_value=1
    else: b.inputs['Base Color'].default_value=(*hexc(c),1)
    return M
W,H,T=4.0,3.6,.16
def box(sx,sy,sz,loc,m,bev=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,scale=True)
    b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=4;o.data.materials.append(m)
    for p in o.data.polygons:p.use_smooth=True
    o.modifiers.new('w','WEIGHTED_NORMAL');return o
def face(tex,y,name):
    e=.045
    me=bpy.data.meshes.new(name);me.from_pydata([(-W/2+e,y,e),(W/2-e,y,e),(W/2-e,y,H-e),(-W/2+e,y,H-e)],[],[(0,1,2,3)]);uv=me.uv_layers.new()
    for i,c in enumerate([(0,0),(1,0),(1,1),(0,1)]):uv.data[i].uv=c
    o=bpy.data.objects.new(name,me);link(o);me.materials.append(mat(name,'#fff',.45,0,tex));return o
G=float(a[5]) if len(a)>5 else 3.1
edge=mat('edge','#f7fbf8',.5);green=mat('green','#7fe3ac',.5);dark=mat('dark','#8db3a0',.45);bay=mat('bay','#cfe5d9',.4);slot=mat('slot','#abccba',.45);line=mat('line','#cfe5d9',.5);vent=mat('vent','#1c4d38',.5);red=mat('red','#e8431f',.45);yel=mat('yel','#f6cf3c',.5)
ys=[0,G,2*G,3*G]
for i,(y,t,m) in enumerate([(ys[0],'t-ui.png',edge),(ys[1],'t-code.png',green),(ys[2],'t-db.png',edge)]):
    box(W,T,H,(0,y,H/2),m); face(TEX+'/'+t,y-T/2-.004,'f%d'%i)
# server: a real chassis
y=ys[3]; D=.62; box(W,D,H,(0,y+D/2-T/2,H/2),dark,.05)
f=y-T/2
for r in range(6):
    z=.34+r*.585
    box(W-.36,.1,.47,(0,f-.02,z),bay,.025)
    if r%3==2:
        for k in range(26): box(.052,.05,.3,(-1.52+k*.098,f-.075,z),vent,.012)
    else:
        for k in range(5): box(.5,.06,.33,(-1.42+k*.57,f-.07,z),slot,.02)
    for k in range(2):
        box(.09,.05,.09,(1.45+k*.18,f-.08,z),red if (r==4) else yel,.02)
# exploded-view rods through the corners
for x,z in [((W/2-.09) if mode=='tall' else (-W/2+.09),H-.09),(W/2-.09,.09),(-W/2+.09,.09)]:
    for i in range(3):
        y0,y1=ys[i]+T/2,ys[i+1]-T/2
        bpy.ops.mesh.primitive_cylinder_add(radius=.018,depth=y1-y0,location=(x,(y0+y1)/2,z),rotation=(math.pi/2,0,0),vertices=16);bpy.context.object.data.materials.append(line)
# names flat on the floor
fnt=bpy.data.fonts.load(S+'/rethink800.ttf')
for n,y in zip(NAMES,ys):
    c=bpy.data.curves.new(n,'FONT');c.body=n;c.font=fnt;c.size=.6 if mode=='tall' else .74;c.space_character=.97;o=bpy.data.objects.new(n,c);link(o);o.location=(-W/2+.3 if mode=='tall' else W/2-.45,y-T/2-.86,.004);c.align_x='LEFT' if mode=='tall' else 'RIGHT';c.materials.append(edge)
bpy.ops.mesh.primitive_plane_add(size=120);g=bpy.context.object;g.is_shadow_catcher=True;g.data.materials.append(mat('floor',a[9] if len(a)>9 else '#10442f',.9))
sun=bpy.data.lights.new('sun','SUN');sun.energy=2.5;sun.angle=.12;so=bpy.data.objects.new('sun',sun);link(so);so.rotation_euler=(math.radians(50),math.radians(-14 if mode=='tall' else 14),math.radians(-28 if mode=='tall' else 24))
wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True;wd.node_tree.nodes['Background'].inputs[0].default_value=(1,.97,.9,1);wd.node_tree.nodes['Background'].inputs[1].default_value=.62
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);link(co);s.camera=co;cam.lens=float(a[8]) if len(a)>8 else 85;cam.sensor_width=36
yaw=math.radians(float(a[6]) if len(a)>6 else 52);el=math.radians(float(a[7]) if len(a)>7 else 16)
d=Vector((math.sin(yaw)*math.cos(el),-math.cos(yaw)*math.cos(el),math.sin(el)));co.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler();co.location=Vector((0,ys[3]/2,H/2))+d*30
bpy.context.view_layer.update()
for o in bpy.context.scene.objects:o.select_set(o.type in('MESH','FONT') and o is not g)
bpy.ops.view3d.camera_to_view_selected() if False else None
# fit by projection
from bpy_extras.object_utils import world_to_camera_view as wv
for it in range(6):
    pts=[wv(s,co,Vector((x,y,z))) for y in(ys[0]-.9,ys[3]+.5) for x in(-W/2,W/2) for z in(0,H)]
    x0,x1=min(p.x for p in pts),max(p.x for p in pts);y0,y1=min(p.y for p in pts),max(p.y for p in pts)
    cam.shift_x+=((x0+x1)/2-.5);cam.shift_y+=((y0+y1)/2-.5)*h/w
    k=max(x1-x0,y1-y0)/.965;cam.lens/=k;bpy.context.view_layer.update()
print('line fit',x1-x0,y1-y0,'lens',cam.lens)
bpy.ops.render.render(write_still=True)
