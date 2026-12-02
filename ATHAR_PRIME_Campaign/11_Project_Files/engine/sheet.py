# contact sheet of stills: python3 engine/sheet.py <dir> <out.jpg> [cols] [thumbW]
import sys,os
from PIL import Image,ImageDraw,ImageFont
d,out=sys.argv[1],sys.argv[2]; cols=int(sys.argv[3]) if len(sys.argv)>3 else 7; tw=int(sys.argv[4]) if len(sys.argv)>4 else 270
fs=sorted(f for f in os.listdir(d) if f.endswith('.png')); th=round(tw*1920/1080); rows=(len(fs)+cols-1)//cols
sh=Image.new('RGB',(cols*(tw+6)+6,rows*(th+28)+6),(40,40,40)); dr=ImageDraw.Draw(sh)
for i,f in enumerate(fs):
    im=Image.open(os.path.join(d,f)).convert('RGB').resize((tw,th),Image.LANCZOS); x=6+(i%cols)*(tw+6); y=6+(i//cols)*(th+28); sh.paste(im,(x,y+22)); dr.text((x+2,y+4),f.replace('.png',''),fill=(255,255,255))
sh.save(out,quality=88)
