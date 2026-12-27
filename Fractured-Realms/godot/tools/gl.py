import json,struct,numpy as np
TY={5126:'<f4',5121:'u1',5123:'<u2',5125:'<u4',5120:'i1'};K={'VEC3':3,'VEC4':4,'VEC2':2,'SCALAR':1,'MAT4':16}
def load(f):
    d=open(f,'rb').read();m=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+m]);return d,j,28+m
def acc(d,j,o,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=TY[a['componentType']];k=K[a['type']];return np.frombuffer(d,t,a['count']*k,o+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
