"""Cut-outs, street plates and film frames on the runner. build.py ASSETS OUT
Boxes are in the pixels of the 1200-px look copies (longest side 1200), so they were chosen by eye on those."""
import sys,json,pathlib,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageChops,ImageFilter
from rembg import remove,new_session
Image.MAX_IMAGE_PIXELS=None
A=pathlib.Path(sys.argv[1]);O=pathlib.Path(sys.argv[2]);(O/'film').mkdir(parents=True,exist_ok=True)
C=json.load(open(pathlib.Path(__file__).parent/'engine'/'config.json'))
def load(n):
    im=Image.open(A/'img'/(n+'.jpg')).convert('RGB');return im,max(im.size)/1200
def crop(n,b):
    im,s=load(n);return im.crop(tuple(round(v*s) for v in b))
for name,(src,box) in C['plates'].items():
    im=crop(src,box);im.thumbnail((4096,4096),Image.LANCZOS);im.save(O/(name+'.jpg'),quality=92)
ses=new_session('isnet-general-use');human=new_session('u2net_human_seg')
for name,(src,box) in C['cuts'].items():
    im=crop(src,box)
    if max(im.size)<900: k=900/max(im.size);im=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS)
    im.thumbnail((1600,1600),Image.LANCZOS)
    c=remove(im,session=ses,post_process_mask=True).convert('RGBA')
    a=c.getchannel('A')
    if name.startswith('m_man'):                  # the general model drops pale necks and heads against the bright road; add the person model
        a=ImageChops.lighter(c.getchannel('A'),remove(im,session=human).convert('RGBA').getchannel('A').point(lambda v:255 if v>60 else 0))
        a=a.filter(ImageFilter.MaxFilter(31)).filter(ImageFilter.MinFilter(31));c=im.convert('RGBA')      # close the neck gap under a hat
        for x0,y0,x1,y1 in C.get('erase',{}).get(name,[]): a.paste(0,(int(x0*a.width),int(y0*a.height),int(x1*a.width),int(y1*a.height)))
    a=a.point(lambda v:0 if v<40 else v);
    if name in C.get('solid',[]):                                     # studio-white gaps inside a car or coat stay part of the object
        m=a.point(lambda v:255 if v>=128 else 0);k=Image.new('L',(m.width+2,m.height+2),0);k.paste(m,(1,1));ImageDraw.floodfill(k,(0,0),128)
        a.paste(255,(0,0),k.crop((1,1,m.width+1,m.height+1)).point(lambda v:255 if v==0 else 0))
    c.putalpha(a);bb=a.getbbox()
    if not bb: raise SystemExit('empty cut-out '+name)
    c=c.crop(bb)
    for x0,y0,x1,y1 in C.get('fill',{}).get(name,[]):                   # neck under the hat, in fractions of the cut-out
        al=c.getchannel('A');al.paste(255,(int(x0*c.width),int(y0*c.height),int(x1*c.width),int(y1*c.height)));c.putalpha(al)
    bb=(0,0,c.width,c.height);c.save(O/(name+'.png'));print(name,c.crop(bb).size)
subprocess.run(['ffmpeg','-v','error','-y','-i',str(A/'w292.mp4'),'-vf','fps=30','-q:v','3',str(O/'film'/'%04d.jpg')],check=True)
print('film frames',len(list((O/'film').glob('*.jpg'))))
# review sheets
names=list(C['cuts']);cw,ch=360,420;S=Image.new('RGB',(cw*6,ch*((len(names)+5)//6)),(200,40,200));d=ImageDraw.Draw(S)
for i,n in enumerate(names):
    c=Image.open(O/(n+'.png'));c.thumbnail((cw-10,ch-30));x,y=(i%6)*cw,(i//6)*ch;S.paste(c,(x+5,y+25),c);d.text((x+6,y+6),n,fill=(0,0,0))
S.save(O/'sheet-cuts.jpg',quality=85)
st=C['film']['start'];F=Image.new('RGB',(720*3,540*3))
for i in range(9):
    f=st+i*12;im=Image.open(O/'film'/f'{f+1:04d}.jpg').resize((720,540));d=ImageDraw.Draw(im)
    for x in range(0,720,60): d.line([(x,0),(x,8)],fill=(255,255,0));d.text((x+1,10),str(x),fill=(255,255,0))
    for y in range(60,540,60): d.line([(0,y),(8,y)],fill=(255,255,0));d.text((10,y-5),str(y),fill=(255,255,0))
    d.rectangle([250,500,480,540],fill=(0,0,0));d.text((260,510),f'frame {f}  t={i*12/30:.2f}',fill=(255,255,0));F.paste(im,((i%3)*720,(i//3)*540))
F.save(O/'sheet-film.jpg',quality=85)
