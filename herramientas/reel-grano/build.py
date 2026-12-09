# Reel "grano de café de alta repostería": video real de la cliente + gancho + subtítulos de refuerzo + CTA + cierre. Sin música (se agrega en IG).
import subprocess, os
from PIL import Image, ImageDraw, ImageFont
A="/home/user/saborrural/enlaces-assets/"; OUT="/home/user/saborrural/media/grano/"
T="/tmp/claude-0/-home-user/3bdc22a0-44b6-5463-a581-9b7d84b08b80/scratchpad/grano/"; os.makedirs(T,exist_ok=True)
SRC="/root/.claude/uploads/3bdc22a0-44b6-5463-a581-9b7d84b08b80/92ef4d56-VID-20261209-WA0008.mp4"
F=lambda n,s: ImageFont.truetype(A+n,s)
W,H=1080,1920; CRE=(243,241,234); PINK=(245,154,172); BG=(12,13,15)
logo=Image.open(A+"logo.png").convert("RGBA")
def base(): return Image.new("RGBA",(W,H),(0,0,0,0))
def pill(c,t,y,fs=64,col=PINK,tc=BG,font="bricolage800.ttf"):
    d=ImageDraw.Draw(c); fo=F(font,fs); w=int(d.textlength(t,font=fo))+90; h=fs+56
    d.rounded_rectangle([(W-w)//2,y,(W+w)//2,y+h],radius=h//2,fill=col+(255,)); d.text((W/2,y+h/2),t,font=fo,fill=tc,anchor="mm")
def lg(c,L=150,xy=(64,210)): c.alpha_composite(logo.resize((L,int(L*logo.height/logo.width)),Image.LANCZOS),xy)
# logo fijo
c=base(); lg(c); c.save(T+"logo.png")
# textos centrados (banda y~960: entre el mentón y el producto)
def txt(lines,name,col=CRE,fs=70):
    c=base(); d=ImageDraw.Draw(c); fo=F("bricolage800.ttf",fs); n=len(lines); y0=960-(n-1)*fs*0.62
    for i,t in enumerate(lines):
        d.text((W/2,y0+i*fs*1.25),t,font=fo,fill=col+(255,),anchor="mm",stroke_width=7,stroke_fill=(12,13,15,255))
    c.save(T+name)
txt(["¡Algo nuevo llegó","a Sabor Rural!"],"o1.png",PINK)
txt(["Frutas inspiración","Cédric Grolet"],"o2.png")
txt(["Entremet de alta calidad","y mucho sabor"],"o3.png",PINK,64)
txt(["¿Y tú qué esperas","para probarlos?"],"o4.png")
# cierre
c=Image.new("RGBA",(W,H),BG+(255,)); d=ImageDraw.Draw(c); L=300; c.alpha_composite(logo.resize((L,int(L*logo.height/logo.width)),Image.LANCZOS),((W-L)//2,520))
d.text((W/2,880),"Entremets de autor",font=F("bricolage800.ttf",100),fill=CRE,anchor="ma")
d.text((W/2,1010),"en Licantén",font=F("caveat700.ttf",120),fill=PINK,anchor="ma")
d.rounded_rectangle([210,1230,870,1340],radius=55,outline=PINK+(255,),width=4); d.text((W/2,1285),"Link en la bio",font=F("caveat700.ttf",84),fill=PINK+(255,),anchor="mm")
d.text((W/2,1700),"Ruta J-60 km 95, Licantén · @sabor_rural",font=F("hanken700.ttf",34),fill=(169,171,163,255),anchor="mm"); c.convert("RGB").save(T+"end.png")
subprocess.run(["ffmpeg","-v","error","-y","-loop","1","-i",T+"end.png","-t","2.4","-vf","fps=30,format=yuv420p","-c:v","libx264","-crf","17",T+"end.mp4"],check=True)
fc=("[0:v]scale=1080:1920:flags=lanczos,fps=30,eq=contrast=1.08:saturation=1.15:brightness=0.02,unsharp=5:5:0.7[v];"
    "[v][1:v]overlay[v1];"
    "[v1][2:v]overlay=enable='between(t,0.2,2.8)'[v2];[v2][3:v]overlay=enable='between(t,2.8,5.6)'[v3];[v3][4:v]overlay=enable='between(t,5.6,8.0)'[v4];[v4][5:v]overlay=enable='between(t,8.0,10.6)',format=yuv420p[vf]")
subprocess.run(["ffmpeg","-v","error","-y","-i",SRC]+sum([["-i",T+n] for n in ["logo.png","o1.png","o2.png","o3.png","o4.png"]],[])+["-filter_complex",fc,"-map","[vf]","-map","0:a","-af","loudnorm=I=-16:TP=-1.5,afade=t=out:st=10.2:d=0.4","-c:v","libx264","-crf","17","-c:a","aac","-b:a","160k",T+"main.mp4"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i",T+"main.mp4","-i",T+"end.mp4","-filter_complex","[0:v][1:v]xfade=transition=fade:duration=0.3:offset=10.3[v];[0:a]apad=pad_dur=2.4[a]","-map","[v]","-map","[a]","-t","12.7","-c:v","libx264","-crf","17","-c:a","aac","-pix_fmt","yuv420p","-movflags","+faststart",OUT+"reel-grano-cafe.mp4"],check=True)
subprocess.run(["ffmpeg","-v","error","-y","-i",OUT+"reel-grano-cafe.mp4","-vf","fps=1/1.6,scale=270:-1,tile=8x1","-frames:v","1",OUT+"reel-grano-cafe-fotogramas.jpg"],check=True)
