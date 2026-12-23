"""Taom suratlaridan 3D uchun chuqurlik xaritasi va yengil webp fayllar yaratadi.

pip install onnxruntime numpy pillow
Model (416 MB): https://github.com/isl-org/MiDaS/releases/download/v2_1/model-f6b98070.onnx
python tools/depth.py suratlar_papkasi model-f6b98070.onnx

Suratlar 4:3 nisbatda, .jpg, nomi taom id si bilan bir xil: ribeye-steak.jpg
"""
import sys,glob,os,numpy as np,onnxruntime as ort
from PIL import Image,ImageFilter,ImageOps

src,model=sys.argv[1:3]
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
session=ort.InferenceSession(model); name=session.get_inputs()[0].name
mean=np.array([.485,.456,.406],'f'); std=np.array([.229,.224,.225],'f')
for f in sorted(glob.glob(src+'/*.jpg')):
    dish=os.path.basename(f)[:-4]
    im=ImageOps.fit(Image.open(f).convert('RGB'),(1200,896))
    im.save(f'{out}/dishes/{dish}.webp',quality=82,method=6)
    im.crop((152,0,1048,896)).resize((560,560),Image.LANCZOS).save(f'{out}/dishes/{dish}-sm.webp',quality=78,method=6)
    x=(np.asarray(im.resize((384,384),Image.LANCZOS),'f')/255-mean)/std
    y=session.run(None,{name:x.transpose(2,0,1)[None].astype('f')})[0].squeeze()
    lo,hi=np.percentile(y,1),np.percentile(y,99.8)
    y=np.clip((y-lo)/(hi-lo),0,1)
    Image.fromarray((y*255).astype('u1')).resize((512,382),Image.BICUBIC).filter(ImageFilter.GaussianBlur(1.6)).save(f'{out}/depth/{dish}.webp',quality=92,method=6)
    print(dish)
