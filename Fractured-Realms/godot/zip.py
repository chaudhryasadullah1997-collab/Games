# zip.py : the Windows folder as one zip, tested
import zipfile,os
z=zipfile.ZipFile('/tmp/f/FRW.zip','w',zipfile.ZIP_DEFLATED,compresslevel=1)
for d,_,fs in os.walk('/root/gd/win'):
    for f in fs: p=os.path.join(d,f); z.write(p,'Fractured Realms/'+os.path.relpath(p,'/root/gd/win'))
z.close(); print(zipfile.ZipFile('/tmp/f/FRW.zip').testzip(), os.path.getsize('/tmp/f/FRW.zip')>>20,'MB')
