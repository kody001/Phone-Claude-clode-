# Extract the channel mascot into rig layers WITHOUT altering his look:
# head (with features removed for animation), torso (suit), face feature sprites.
import numpy as np, json
from PIL import Image, ImageFilter
SRC='mascot_original.jpg'
im=np.asarray(Image.open(SRC).convert('RGB')).astype(np.float32)
H,W,_=im.shape
bg=np.array([64,130,178],np.float32)
# --- alpha via background unmixing
d=np.sqrt(((im-bg)**2).sum(-1))
alpha=np.clip((d-28)/(70-28),0,1)
# remove isolated noise: keep only the big character component region
from collections import deque
mask=alpha>0.5
lab=np.zeros(mask.shape,np.int32); comps=[]
def flood(sy,sx,idn):
    q=deque([(sy,sx)]); lab[sy,sx]=idn; n=0
    while q:
        y,x=q.popleft(); n+=1
        for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
            yy,xx=y+dy,x+dx
            if 0<=yy<H and 0<=xx<W and mask[yy,xx] and not lab[yy,xx]:
                lab[yy,xx]=idn; q.append((yy,xx))
    return n
idn=0
ys,xs=np.where(mask)
for y,x in zip(ys,xs):
    if not lab[y,x]:
        idn+=1; comps.append((flood(y,x,idn),idn))
keep=max(comps)[1]
big=(lab==keep)
# dilate big by 2 px to keep soft edges
bigd=np.asarray(Image.fromarray((big*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5)))>0
alpha=alpha*bigd
# despill: recover foreground color
a=np.clip(alpha,1e-3,1)[...,None]
fg=np.clip((im-(1-a)*bg)/a,0,255)
fg=np.where(alpha[...,None]>0.02,fg,0)
# --- head / torso split along chin curve
pts=[(500,384),(632,384),(640,389),(650,393),(660,397),(670,400),(685,402),(700,403),(715,402),(730,398),(740,395),(750,391),(758,386),(900,384)]
px=np.array([p[0] for p in pts]); py=np.array([p[1] for p in pts])
bound=np.interp(np.arange(W),px,py)
Y=np.arange(H)[:,None]
headm=(Y<bound[None,:]+0.5)
headA=alpha*headm; torsoA=alpha*(~headm)
# --- torso: remove thin limbs with morphological opening
tm=Image.fromarray(((torsoA>0.5)*255).astype(np.uint8))
opened=tm.filter(ImageFilter.MinFilter(19)).filter(ImageFilter.MaxFilter(19))
core=np.asarray(opened.filter(ImageFilter.MaxFilter(7)))>0
torsoA=torsoA*core
from PIL import ImageDraw
poly=[(628,380),(606,468),(606,651),(790,651),(790,468),(768,380)]
pm=Image.new('L',(W,H),0); ImageDraw.Draw(pm).polygon(poly,fill=255)
pm=np.asarray(pm.filter(ImageFilter.GaussianBlur(0.8))).astype(np.float32)/255
torsoA=torsoA*pm
# fill the hidden area under the chin so slight head tilts never show a hole
tf=fg.copy(); tA=torsoA.copy()
for x in range(636,762):
    yb=int(bound[x])+1
    # find first solid torso pixel at/below boundary
    yy=yb
    while yy<yb+12 and tA[yy,x]<0.9: yy+=1
    if tA[yy,x]>=0.9:
        for y in range(372,yy): tf[y,x]=fg[yy+1,x]; tA[y,x]=1.0
torsoRGBA=np.dstack([tf,tA*255]).astype(np.uint8)
# --- face features: inpaint regions with skin by diffusion
boxes={'brow_l':(626,240,681,263),'brow_r':(708,240,764,263),'eye_l':(624,262,681,294),'eye_r':(708,262,766,294),'mouth':(650,328,748,366)}
base=fg.copy()
fill=np.zeros((H,W),bool)
for k,(x0,y0,x1,y1) in boxes.items(): fill[y0:y1,x0:x1]=True
skin_ref=np.array([228,182,160],np.float32)
lum=base.sum(-1)
skinlike=(np.sqrt(((base-skin_ref)**2).sum(-1))<70)&(lum>420)
near=np.asarray(Image.fromarray((fill*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)))>0
unknown=fill|(near&~skinlike)
fx0,fy0,fx1,fy1=600,225,800,385
sub=base[fy0:fy1,fx0:fx1].copy(); U=unknown[fy0:fy1,fx0:fx1]
ring=near[fy0:fy1,fx0:fx1]&~U
sub[U]=sub[ring].mean(0)
for it in range(4000):
    avg=(np.roll(sub,1,0)+np.roll(sub,-1,0)+np.roll(sub,1,1)+np.roll(sub,-1,1))/4
    sub=np.where(U[...,None],avg,base[fy0:fy1,fx0:fx1])
work=base.copy()
F=fill[fy0:fy1,fx0:fx1]
work[fy0:fy1,fx0:fx1]=np.where(F[...,None],sub,base[fy0:fy1,fx0:fx1])
clean=work
# sprites: original pixel with alpha proportional to difference from clean skin
sprites={}
for k,(x0,y0,x1,y1) in boxes.items():
    o=fg[y0:y1,x0:x1]; c=clean[y0:y1,x0:x1]
    dd=np.sqrt(((o-c)**2).sum(-1))
    sa=np.clip((dd-6)/30,0,1)
    # feather the rectangle border
    hh,ww=sa.shape; yy,xx=np.mgrid[0:hh,0:ww]
    edge=np.minimum.reduce([yy,xx,hh-1-yy,ww-1-xx]).astype(np.float32)
    sa=sa*np.clip(edge/2,0,1)
    Image.fromarray(np.dstack([o,sa*255]).astype(np.uint8)).save(f'rig_{k}.png')
    sprites[k]={'x':x0,'y':y0,'w':x1-x0,'h':y1-y0}
headRGBA=np.dstack([clean,headA*255]).astype(np.uint8)
# crop layers
def crop_save(arr,name):
    a=arr[...,3]; ys,xs=np.where(a>2); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    Image.fromarray(arr[y0:y1,x0:x1]).save(name); return {'x':int(x0),'y':int(y0),'w':int(x1-x0),'h':int(y1-y0)}
rig={'head':crop_save(headRGBA,'rig_head.png'),'torso':crop_save(torsoRGBA,'rig_torso.png'),'sprites':sprites}
# full original cutout (for reference/verification)
crop_save(np.dstack([fg,alpha*255]).astype(np.uint8),'rig_full_cutout.png')
# colors
mouthc=fg[351,690]; rig['colors']={'limb':'#05080f','mouth':'#4a2414','skin':'#%02x%02x%02x'%tuple(int(v) for v in clean[340,700])}
rig.update({'anchor':[697,767],'neck':[697,402],
 'shoulderL':[613,440],'shoulderR':[781,440],
 'hipL':[662,640],'hipR':[737,640],
 'limbW':11,'armLen':[100,105],'legLen':[110],
 'eyeL':[659,276],'eyeR':[734,276],'mouthC':[699,344]})
json.dump(rig,open('rig.json','w'),indent=1)
print(json.dumps(rig))
