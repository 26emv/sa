"""Produce a clothed, budgeted player mesh from verified CC0 graphical topology.
Run only in Blender. The helper garment shell is used instead of the bare body,
except for independently cropped hands. Remap source joints into PRO ARENA's rig.
"""
import bpy, bmesh, hashlib, json, math, sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1])
src=out/'base.obj'
assert hashlib.sha256(src.read_bytes()).hexdigest()=='8e761e6624b8f54536409135d1636da63b32486a90d4897f84e121d144f6fb4c'
v=[];groups={};name=''
for line in src.read_text().splitlines():
    a=line.split()
    if not a: continue
    if a[0]=='v': v.append(Vector(tuple(map(float,a[1:4]))))
    elif a[0]=='g': name=a[1]
    elif a[0]=='f':groups.setdefault(name,[]).append(tuple(int(s.split('/')[0])-1 for s in a[1:]))
bpy.ops.wm.read_factory_settings(use_empty=True)
def center(name):
    vs={i for f in groups['joint-l-'+name] for i in f}
    return sum((v[i] for i in vs),Vector())/len(vs)
shoulder,elbow,wrist=[center(x) for x in ('shoulder','elbow','hand')]
hip,knee,ankle=[center(x) for x in ('upper-leg','knee','ankle')]
down=Vector((0,-1,0))
ua=(elbow-shoulder).normalized();fa=(wrist-elbow).normalized();eb=(ua+fa).normalized()
uq=ua.rotation_difference(down);fq=fa.rotation_difference(down)
su=.32/(elbow-shoulder).length;sf=.262/(wrist-elbow).length
def clamp(x,a=0,b=1):return max(a,min(b,x))
def smooth(a,b,x):
    t=clamp((x-a)/(b-a));return t*t*(3-2*t)
def lerp(a,b,t):return a+(b-a)*t
def centerline(y):
    if y>knee.y:return hip.lerp(knee,clamp((hip.y-y)/(hip.y-knee.y)))
    return knee.lerp(ankle,clamp((knee.y-y)/(knee.y-ankle.y)))
def skin_side(p):return 3 if p.x<0 else 9
def mapping(p,hand=False):
    side=-1 if p.x<0 else 1
    b=skin_side(p)
    a=Vector((abs(p.x),p.y,p.z))
    x,y,z=a
    # Torso and legs: independent vertical adjustment matches existing rig.
    y1=1.47+(y-shoulder.y)*.15 if y>shoulder.y else .96+(y-hip.y)*(.51/(shoulder.y-hip.y))
    middle=Vector((x*.118,y1,(z-.12)*.112))
    if y<hip.y:
        c=centerline(y)
        fy=.96+(y-hip.y)*(.448/(hip.y-knee.y)) if y>knee.y else .512+(y-knee.y)*(.424/(knee.y-ankle.y)) if y>ankle.y else .088+(y-ankle.y)*.10
        leg=Vector((.096+(x-c.x)*.110,fy,(z-c.z)*.113))
        # Roomy shorts, sock cuffs and a broad rounded boot last, not bare toe geometry.
        shorts=smooth(.64,.70,fy)*(1-smooth(.89,1.01,fy))
        leg.x=.096+(leg.x-.096)*(1+.19*shorts)
        leg.z*=1+.21*shorts
        if fy<.13:
            leg.x=.096+(leg.x-.096)*1.13
            leg.z=leg.z*1.07+.015
            leg.y=max(.008,leg.y)
        middle=middle.lerp(leg,1-smooth(-1.12,hip.y,y))
    # A rotation about each original joint brings the diagonal source arms
    # into the game's relaxed bind pose, preserving forearm anatomy and fingers.
    upper=Vector((.198,1.47,0))+uq@(a-shoulder)*su
    fore=Vector((.198,1.15,0))+fq@(a-elbow)*sf
    mix_el=smooth(-.36,.36,(a-elbow).dot(eb))
    arm=upper.lerp(fore,mix_el)
    arm_factor=smooth(1.48,2.28,x) if y>1.05 else 0
    if hand: arm_factor=1;arm=fore
    if arm_factor>.001:middle=middle.lerp(arm,arm_factor)
    # Original garment tailoring: subtle cloth folds along shoulders, waist,
    # hem and thighs. Only geometry covered by this fictional uniform is published.
    xx,yy,zz=middle
    if hand:
        tone=0
        joint=(b+2,b+2,0)
    elif arm_factor>.5:
        tone=2 if yy>1.29 else 3 if yy>1.255 else 0
        if mix_el>.05:
            palm=smooth(.865,.93,yy)
            joint=(b+2,b+1,palm) if yy<.96 else (b,b+1,mix_el)
        else:joint=(1,b,arm_factor)
    elif yy>1.53:
        tone=0 if yy>1.555 else 3; joint=(1,2,smooth(1.52,1.605,yy))
    elif yy>.98:
        tone=1; joint=(0,1,smooth(.99,1.23,yy))
    else:
        tone=4 if yy>.68 else 0 if yy>.505 else 5 if yy>.132 else 6 if yy>.029 else 7
        if .49<yy<.515:tone=3
        if yy>.84:joint=(b+3,0,smooth(.84,1.03,yy))
        elif yy>.59:joint=(b+3,b+3,0)
        elif yy>.40:joint=(b+4,b+3,smooth(.43,.57,yy))
        elif yy>.165:joint=(b+4,b+4,0)
        else:joint=(b+5,b+4,smooth(.095,.17,yy))
    if tone in (1,2,4):
        fold=.004*(math.sin(xx*63+yy*38)+.4*math.sin(zz*78-yy*53))
        # Surface displacement without seams between skin and clothes.
        if tone==1:zz+=fold*(1 if zz>0 else -1);xx*=1.04
        elif tone==4:zz+=fold*(1 if zz>0 else -1)
    return (xx*side,yy,zz),tone,joint
def mesh(name,faces,subdiv,ratio):
    chosen=sorted({i for f in faces for i in f})
    mp={i:k for k,i in enumerate(chosen)}
    me=bpy.data.meshes.new(name)
    me.from_pydata([v[i] for i in chosen],[],[[mp[i] for i in f] for f in faces]);me.update()
    ob=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
    sub=ob.modifiers.new('Anatomical smoothing','SUBSURF');sub.levels=subdiv;bpy.ops.object.modifier_apply(modifier=sub.name)
    if ratio<1:
        dec=ob.modifiers.new('Realtime geometry budget','DECIMATE');dec.ratio=ratio;bpy.ops.object.modifier_apply(modifier=dec.name)
    bm=bmesh.new();bm.from_mesh(ob.data);bmesh.ops.triangulate(bm,faces=list(bm.faces));bm.to_mesh(ob.data);bm.free()
    return ob
def wrist_plane(p):return (Vector((abs(p.x),p.y,p.z))-wrist).dot(fa)
# Helper tights end at the wrist and neck. Remove end caps beyond the wrist
# to leave space for the accurate source hands; keep a small wrist overlap.
garment=mesh('Tailored football uniform shell',[f for f in groups['helper-tights'] if all(v[i].y<6.12 and (abs(v[i].x)<3.8 or wrist_plane(v[i])<.12 or v[i].y<1.0) for i in f)],1,.68)
hands=[]
for side in (-1,1):
    fs=[f for f in groups['body'] if all(side*v[i].x>3.72 and wrist_plane(v[i])>-.34 and v[i].y>.9 for i in f)]
    assert 200<len(fs)<3000
    hands.append(mesh('Anatomical hand '+str(side),fs,1,.38))
data={'p':[],'f':[],'c':[],'b':[],'w':[]}
palette=[(.44,.20,.10,1),(.095,.28,.52,1),(.095,.28,.52,1),(.75,.78,.79,1),(.74,.75,.70,1),(.095,.28,.52,1),(.08,.11,.14,1),(.025,.027,.031,1)]
for o in [garment,*hands]:
    offset=len(data['c'])
    colors=o.data.color_attributes.new(name='KitColor',type='FLOAT_COLOR',domain='POINT')
    for i,vert in enumerate(o.data.vertices):
        pos,tone,(a,b,w)=mapping(vert.co,o!=garment)
        data['p'].extend(round(j*10000) for j in pos)
        data['c'].append(tone)
        data['b'].append(a*16+b)
        data['w'].append(round(w*255))
        vert.co=Vector((pos[0],-pos[2],pos[1]))
        colors.data[i].color=palette[tone]
    for f in o.data.polygons:
        data['f'].extend(offset+j for j in f.vertices);f.use_smooth=True
    o.data.update()
n=len(data['c'])
assert 3000<n<13000,n
assert max(abs(x) for x in data['p'])<17000
dest=out/'player-body.js'
dest.write_text('/* Blender-adapted CC0 clothed mesh and hand topology; see head-notice.txt. */\nexport default '+json.dumps(data,separators=(',',':'))+'\n')
print('BODY_READY',n,len(data['f'])//3,dest.stat().st_size)
