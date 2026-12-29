# Меняет портрет на сайте: вырезает человека с ровного фона и сохраняет img/portrait.webp
# Запуск из корня: python3 tools/portrait.py photo.jpg
# Нужны: pip install numpy opencv-python-headless pillow scipy onnxruntime
# Фото: анфас, голова и плечи, ровный светлый фон, тёмная одежда
import os,sys,urllib.request,cv2,numpy as np,onnxruntime as ort
from PIL import Image
from scipy import ndimage as nd
im=np.array(Image.open(sys.argv[1]).convert('RGB'));H,W=im.shape[:2]
x=cv2.resize(im,(1024,1024)).astype('f4')/255-.5
MODEL='tools/isnet.onnx'
if not os.path.exists(MODEL):print('Скачиваю модель, 180 МБ');urllib.request.urlretrieve('https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx',MODEL)
s=ort.InferenceSession(MODEL);m=s.run(None,{s.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]
m=(m-m.min())/(m.max()-m.min())
K=2;im=cv2.resize(im,(W*K,H*K),interpolation=cv2.INTER_LANCZOS4);m=cv2.resize(m,(W*K,H*K),interpolation=cv2.INTER_CUBIC)
b=cv2.GaussianBlur(im,(0,0),2.2);im=np.clip(im.astype('f4')*1.2-b.astype('f4')*.2,0,255)
L=im@np.array([.3,.59,.11])
far=cv2.erode((m<.04).astype('u1'),np.ones((25,25),'u1'));bgw=cv2.GaussianBlur(far.astype('f4'),(0,0),40)+1e-4;bg=cv2.GaussianBlur((L*far).astype('f4'),(0,0),40)/bgw
ins=cv2.erode((m>.96).astype('u1'),np.ones((13,13),'u1'))
idx=nd.distance_transform_edt(ins==0,return_distances=False,return_indices=True);near=cv2.GaussianBlur(im,(0,0),3)[idx[0],idx[1]];nl=near@np.array([.3,.59,.11])
# тёмные края (волосы, пиджак): прозрачность из контраста с серым фоном; кожа: маска модели
a_c=np.clip((bg-10-L)/np.maximum(40,bg-10-np.maximum(nl,28)),0,1)
band=cv2.dilate((m>.5).astype('u1'),np.ones((31,31),'u1'))
dark=np.clip((95-nl)/30,0,1)
a_m=np.clip((m-.45)/.4,0,1)
a=np.where(ins>0,1,dark*a_c*band+(1-dark)*a_m);a=np.clip((a-.06)/.88,0,1)
yy=np.clip((np.arange(H*K)/K-H*.66)/40,0,1)[:,None];a=a*(1-yy)+np.clip((m-.35)/.3,0,1)*yy  # пиджак: маска модели, у края кадра фона для сравнения нет
a=cv2.GaussianBlur(a.astype('f4'),(0,0),.8)
lab,n=nd.label(a>.3);sz=nd.sum(np.ones_like(lab),lab,range(1,n+1));a[(lab!=1+int(np.argmax(sz)))&(a>.3)]=0
k=np.clip((a-.92)*12,0,1)[...,None];rgb=im*k+near*(1-k)
y0=max(0,np.where((a>.5).sum(1)>6)[0][0]-24);rgb,a=rgb[y0:],a[y0:]
Image.fromarray(np.dstack([rgb,a*255]).clip(0,255).astype('u1')).resize((1280,round(1280*a.shape[0]/a.shape[1])),Image.LANCZOS).save('img/portrait.webp',quality=88)
print('Готово: img/portrait.webp')
