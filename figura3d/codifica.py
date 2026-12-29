# codifica.py <carpeta de cuadros> <salida> <id...>: de los cuadros RGBA saca, por ejercicio,
#   <id>.mp4   color (premultiplicado) arriba y transparencia abajo, sin sonido, en bucle
#   <id>.webp  el primer cuadro con transparencia, para mientras carga el video y como respaldo
# y devuelve en cajas.json el hueco que ocupa la figura con su material en el cuadrado (0-1).
import sys,os,json,glob,subprocess as sp,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
SRC,OUT,*IDS=sys.argv[1:]; os.makedirs(OUT,exist_ok=True); CICLO=('andar','cuesta','correr','carry','eliptica'); CRF=os.environ.get('CRF','21')
def uno(i):
    F=sorted(glob.glob(f'{SRC}/{i}/[0-9]*.png')); n=len(F); u=None
    # en los ciclos cortos se repite la vuelta hasta llegar a 4 s: el salto del bucle se nota menos veces
    rep=max(1,-(-120//n)) if i in CICLO else 1
    p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','900x1800','-r','30','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-c:v','libx264','-preset','slow','-crf',CRF,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart','-an',f'{OUT}/{i}.mp4'],stdin=sp.PIPE)
    C=[]
    for f in F:
        a=np.asarray(Image.open(f)); assert a.shape==(900,900,4),(f,a.shape); al=a[...,3:].astype(np.uint16)
        C.append(np.vstack([((a[...,:3]*al+127)//255).astype(np.uint8),np.repeat(a[...,3:],3,2)]).tobytes()); s=(a[...,3]>200)&(a[...,:3].max(2)>12); u=s if u is None else u|s
    for _ in range(rep):
        for c in C: p.stdin.write(c)
    p.stdin.close(); assert p.wait()==0
    Image.open(F[0]).resize((600,600),Image.LANCZOS).save(f'{OUT}/{i}.webp',quality=80,method=5)
    y=np.flatnonzero(u.sum(1)>2); x=np.flatnonzero(u.sum(0)>2); c=[round(float(v),3) for v in (x[0]/900,y[0]/900,(x[-1]+1)/900,(y[-1]+1)/900)]
    print(i,n,'cuadros x',rep,os.path.getsize(f'{OUT}/{i}.mp4')//1024,'KB +',os.path.getsize(f'{OUT}/{i}.webp')//1024,'KB',c,flush=True); return i,c
with ThreadPoolExecutor(2) as ex: R=dict(ex.map(uno,IDS))
g=OUT+'/cajas.json'; o=json.load(open(g)) if os.path.exists(g) else {}; o.update(R); json.dump(o,open(g,'w'))
