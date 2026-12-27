# sync.py : copies the game into the two export folders; each keeps its own project.godot, presets and (phone) picture settings
import os,shutil,filecmp,re
G='/root/gd/game'; DEV=('bot.','claws_test.','wits_test.','stage_test.','trap_test.','weigh_test.','fire_look.','bake.','look.','ttest.','sheet.','near.','keys_test.','web_test.','boons_test.','lesson_test.','coop_test.','toss_test.','film_test.','arms_test.','zoom_test.','way_test.','kitchen_test.','clock_test.','magic_test.','boss_test.','street_test.','library_test.','arena_test.','theatre_test.','lite_test.','bench_test.','run_test.','cpu_test.','gpu_test.','cost_test.','pace_test.','pick_test.','grit_test.','rows_test.','hub_test.','strafe_test.','task_test.','first_test.','load_test.','walk_test.')
HERO=('burst','jet','flame','comet')+tuple('m-'+h for h in 'glassblower inkwright kindler watcher cutter seamstress leadsmith bellringer lensgrinder lamplighter'.split()) # these stay sharp on the phone, the rest is 1024: the file was 338 MB
def files(r):
    for d,ds,fs in os.walk(r):
        ds[:]=[x for x in ds if x!='.godot']
        for f in fs: yield os.path.relpath(os.path.join(d,f),r)
for T,phone in (('/root/gd/exp',0),('/root/gd/apk',1)):
    src={f for f in files(G) if not f.startswith(DEV) and f not in('project.godot','export_presets.cfg')}
    if phone: src={f for f in src if not f.startswith(('addons/','fx/'))} # Effekseer has no Android build; the game falls back to its own effects
    n=0
    for f in src:
        a,b=G+'/'+f,T+'/'+f
        if phone and f.endswith('.import'):
            if os.path.exists(b): continue
            os.makedirs(os.path.dirname(b),exist_ok=True); open(b,'w').write(open(a).read().replace('high_quality=true','high_quality=false').replace('process/size_limit=0','process/size_limit='+('512' if os.path.basename(f).startswith('t-') else '1024') if 'compress/mode=2' in open(a).read() and not os.path.basename(f).startswith(HERO) else 'process/size_limit=0')); n+=1; continue
        if not os.path.exists(b) or not filecmp.cmp(a,b,False): os.makedirs(os.path.dirname(b),exist_ok=True); shutil.copy2(a,b); n+=1
    old=[f for f in files(T) if f not in src and f not in('project.godot','export_presets.cfg')]
    print(T,'copied',n,'no longer in the game:',old)
