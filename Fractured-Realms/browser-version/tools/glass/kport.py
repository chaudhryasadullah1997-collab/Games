# kport.py shot out : the Kindler's shot from the game (portrait.js, black ground) on the pictures' dark ground
import sys
from PIL import Image
import numpy as np
from scipy import ndimage as N
a=np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32);h,w=a.shape[:2]
l=N.gaussian_filter(a.max(2),1);lab,n=N.label(l<30);sz=np.bincount(lab.ravel());bg=np.isin(lab,[i for i in set(lab[0])|set(lab[:h*2//3,0])|set(lab[:h*2//3,-1]) if i])
m=N.gaussian_filter(N.binary_dilation(bg,iterations=1).astype(np.float32),1)[...,None];yy,xx=np.mgrid[:h,:w];r=np.hypot((xx-w/2)/w,(yy-h/2)/h)[...,None]
Image.fromarray(np.clip(a*(1-m)*1.15+np.array([26,22,42])*(1-.6*r)*m,0,255).astype(np.uint8)).save(sys.argv[2],quality=82)
