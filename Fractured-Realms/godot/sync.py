# sync.py : copies the game into the two export folders; each keeps its own project.godot, presets and (phone) picture settings
import os,shutil,filecmp,re
G='/root/gd/game'; DEV=('bot.','bake.','look.','ttest.','sheet.','near.','keys_test.','web_test.','boons_test.','lesson_test.')
def files(r):
    for d,ds,fs in os.walk(r):
        ds[:]=[x for x in ds if x!='.godot']
        for f in fs: yield os.path.relpath(os.path.join(d,f),r)
for T,phone in (('/root/gd/exp',0),('/root/gd/apk',1)):
    src={f for f in files(G) if not f.startswith(DEV) and f not in('project.godot','export_presets.cfg')}
    n=0
    for f in src:
        a,b=G+'/'+f,T+'/'+f
        if phone and f.endswith('.import'):
            if os.path.exists(b): continue
            os.makedirs(os.path.dirname(b),exist_ok=True); open(b,'w').write(open(a).read().replace('high_quality=true','high_quality=false')); n+=1; continue
        if not os.path.exists(b) or not filecmp.cmp(a,b,False): os.makedirs(os.path.dirname(b),exist_ok=True); shutil.copy2(a,b); n+=1
    old=[f for f in files(T) if f not in src and f not in('project.godot','export_presets.cfg')]
    print(T,'copied',n,'no longer in the game:',old)
