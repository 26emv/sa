"""Retarget evaluated ACCAD joint trajectories to the original Arena 15-bone rig.

Run after capture-inspect.py (Blender). The output uses only normalized, resampled
gait parameters, not the raw BVH, raw poses or identifying appearance. Review the
report and output before approving a new asset manifest.
"""
import sys, pathlib, json, math, numpy as np
out=pathlib.Path(sys.argv[-1]); source=json.loads((out/'capture-positions.json').read_text())
def normalize(v):
    return v / np.maximum(1e-9, np.linalg.norm(v,axis=-1,keepdims=True))
def clip(name, c):
    p=np.array(c['frames'],dtype=float).reshape(-1,len(c['names']),3)
    names=[s.lower().replace('_','').replace('-','').split(':')[-1] for s in c['names']]
    def j(*aliases):
        for a in aliases:
            if a.lower() in names:return p[:,names.index(a.lower())]
        raise ValueError('Missing capture joint '+str(aliases)+' in '+str(names))
    root=j('hips','hip','pelvis','root')
    lh=j('leftupleg','lefthip','lhip','lthigh','leftthigh');rh=j('rightupleg','righthip','rhip','rthigh','rightthigh')
    lk=j('leftleg','leftknee','lknee','lshin','leftshin');rk=j('rightleg','rightknee','rknee','rshin','rightshin')
    la=j('leftfoot','leftankle','lankle','lfoot');ra=j('rightfoot','rightankle','rankle','rfoot')
    ls=j('leftarm','leftupperarm','lupperarm','lshoulder');rs=j('rightarm','rightupperarm','rupperarm','rshoulder')
    le=j('leftforearm','leftelbow','lforearm','lelbow');re=j('rightforearm','rightelbow','rforearm','relbow')
    lw=j('lefthand','leftwrist','lwrist','lhand');rw=j('righthand','rightwrist','rwrist','rhand')
    scale=.872 / np.median(np.linalg.norm(rh-rk,axis=1)+np.linalg.norm(rk-ra,axis=1))
    if not 0.00001<scale<10:raise ValueError('Unexpected capture scale')
    # Convert to pelvis-centered local coordinates, forward from actual travel,
    # and right from anatomical right hip. This is independent of BVH axis names.
    forward=np.median(np.diff(root,axis=0),axis=0);forward[1]=0;forward=normalize(forward)
    if np.linalg.norm(forward)<.5:raise ValueError('No captured root travel')
    right=np.array([forward[2],0,-forward[0]])
    if np.median((rh-lh)@right)<0:right=-right
    basis=np.array([right,[0,1,0],forward]).T
    def loc(a):return ((a-root)@basis)*scale
    left,rightfoot=loc(la),loc(ra)
    relative=rightfoot[:,2];fps=c['fps']
    # Locate consecutive right-foot forward maxima. Select stable central
    # cycles with similar poses and forward travel, not starts or stops.
    peak=[i for i in range(2,len(relative)-2) if relative[i]==max(relative[i-2:i+3]) and relative[i]>.12]
    candidates=[]
    for a,b in zip(peak,peak[1:]):
        duration=(b-a)/fps;distance=float((root[b]-root[a])@forward*scale)
        if (.65 if name=='walk' else .37)<duration<(1.8 if name=='walk' else 1.2) and distance>.35:
            poseerr=float(np.linalg.norm(p[a]-root[a]-(p[b]-root[b]))*scale/len(c['names']))
            candidates.append((poseerr+abs((a+b)/2-len(relative)/2)/len(relative)*.045,a,b,duration,distance))
    if not candidates:raise ValueError('No repeatable '+name+' gait; peaks '+str(peak))
    _,a,b,duration,distance=min(candidates)
    floor=min(float(np.percentile(la[a:b+1,1],5)),float(np.percentile(ra[a:b+1,1],5)))
    root_y=(root[:,1]-np.mean(root[a:b,1]))*scale
    shoulder_mid=(rs+ls)/2
    spine=loc(shoulder_mid)
    hips=loc(rh)-loc(lh);shoulders=loc(rs)-loc(ls)
    hip_yaw=np.arctan2(-hips[:,2],hips[:,0])
    shoulder_yaw=np.arctan2(-shoulders[:,2],shoulders[:,0])-hip_yaw
    torso=np.arctan2(spine[:,2],spine[:,1])
    def arms(s,e,w):
        upper=(e-s)@basis;fore=(w-e)@basis
        pitch=np.arctan2(-upper[:,2],-upper[:,1])
        flex=-np.arccos(np.clip(np.sum(normalize(upper)*normalize(fore),axis=1),-1,1))
        spread=np.arctan2(np.abs(upper[:,0]),np.sqrt(upper[:,1]**2+upper[:,2]**2))
        return pitch,flex,spread
    # Ground height is represented as relative ankle lift. Absolute foot
    # position is retargeted by the runtime ground-contact IK.
    lf=np.maximum(0,(la[:,1]-floor)*scale);rf=np.maximum(0,(ra[:,1]-floor)*scale)
    data=np.column_stack([left[:,0],lf,left[:,2],rightfoot[:,0],rf,rightfoot[:,2],root_y,torso,hip_yaw,shoulder_yaw,*arms(ls,le,lw),*arms(rs,re,rw)])
    # Blend the two captured endpoints to remove any visible loop discontinuity.
    t=np.linspace(a,b,48,endpoint=False)
    frames=np.stack([np.interp(t,np.arange(len(data)),data[:,k]) for k in range(data.shape[1])],axis=1)
    seam=(data[b]-data[a]);frames-=np.linspace(0,1,48,endpoint=False)[:,None]*seam
    if not np.isfinite(frames).all():raise ValueError('Invalid retarget data')
    limits=np.array([.35,.6,.8,.35,.6,.8,.19,.85,.65,1.2,2.5,3.14,1.4,2.5,3.14,1.4])
    frames=np.clip(frames,-limits,limits)
    frames[:,[1,4]]=np.maximum(0,frames[:,[1,4]])
    report={'file':c['file'],'sha256':c['sha256'],'fps':fps,'start':a,'end':b,'duration':round(duration,4),'distance':round(distance,4),'ranges':np.round(np.stack([frames.min(axis=0),frames.max(axis=0)]),4).tolist()}
    print(name,json.dumps(report),flush=True)
    return dict(duration=round(duration,4),distance=round(distance,4),frames=np.round(frames,4).tolist()),report
result={};reports={}
for name in ['walk','run']:result[name],reports[name]=clip(name,source['clips'][name])
(out/'player-motion.js').write_text('export default '+json.dumps(result,separators=(',',':'))+'\n')
(out/'motion-report.json').write_text(json.dumps({'source':source['source'],'license':source['license'],'archive_sha256':source['archive_sha256'],'clips':reports},indent=2))
