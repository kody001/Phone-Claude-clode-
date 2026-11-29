# Build contact sheets from snap PNGs: python3 sheet.py <dir> <out_prefix>
import sys, glob, os
from PIL import Image, ImageDraw
files=sorted(glob.glob(os.path.join(sys.argv[1],'snap_*.png')))
per=9; W,H=640,360
for k in range(0,len(files),per):
    sheet=Image.new('RGB',(W*3,H*3),'white'); d=ImageDraw.Draw(sheet)
    for i,f in enumerate(files[k:k+per]):
        im=Image.open(f).convert('RGB').resize((W,H)); x,y=(i%3)*W,(i//3)*H; sheet.paste(im,(x,y)); d.rectangle([x,y,x+W-1,y+H-1],outline='black'); d.text((x+6,y+4),os.path.basename(f)[5:-4],fill='red')
    sheet.save(f"{sys.argv[2]}_{k//per:02d}.jpg",quality=85)
print(len(files))
