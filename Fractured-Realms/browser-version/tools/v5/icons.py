# builds js/icons.js from the game-icons set (CC BY 3.0, https://game-icons.net); python3 -I icons.py icons.json out.js
import json,sys,re
d=json.load(open(sys.argv[1]));I=d['icons'];A=d.get('aliases',{})
M='''flare=sunbeams snuff=candle-skull candle=candle-flame tilt=falling-rocks anvil=anvil-impact float=floating-platforms boot=boot-stomp crumb=crumbling-ball ants=ants toll=ringing-bell hush=silence feedback=echo-ripples star=burning-meteor hole=vortex orbit=orbital wraith=burning-skull quake=earth-crack knives=kitchen-knives storm=lightning-trio nova=snowflake-2 pyre=fire-ring leash=crossed-chains ink=quill-ink reflect=mirror-mirror hook=harpoon-chain pillars=ancient-columns steam=steam-blast grasp=shadow-grasp swords=sword-array comet=evil-comet wyrm=sea-dragon
u-lamplighter=sunrise u-kindler=meteor-impact u-cutter=crossed-slashes u-leadsmith=ancient-ruins u-watcher=time-trap u-seamstress=sewing-needle u-bellringer=sonic-shout u-inkwright=ink-swirl u-lensgrinder=laser-burst
t-lamplighter=lantern t-kindler=fire-wave t-cutter=running-ninja t-leadsmith=weight-crush t-watcher=dead-eye t-seamstress=triple-needle t-bellringer=human-ear t-inkwright=spell-book t-lensgrinder=frozen-orb
f1=sprint f2=candle-light f3=fire-dash f4=wingfoot s1=falling-boulder s2=fragmented-sword s3=shoulder-armor s4=anvil e1=ghost e2=echo-ripples e3=floating-ghost e4=ghost-ally l1=lantern-flame l2=candlebright l3=fire-shield l4=flame l5=fire-dash t1=snatch t2=robber-hand t3=glass-shot t4=cracked-shield h1=sands-of-time h2=ringing-bell h3=snail h4=meditation z1=chain-lightning z2=lightning-frequency z3=lightning-storm z4=lightning-dome v1=bloody-sword v2=bleeding-wound v3=fangs v4=executioner-hood c1=burning-passion c2=broken-heart c3=drop c4=night-sky p1=candle-holder p2=rune-stone p3=expand
r-oil=oil-can r-soles=feather r-coin=coins r-lens=spectacle-lenses r-thorn=crown-of-thorns r-wings=curly-wing r-watch=pocket-watch r-heart=glass-heart r-bellows=bellows r-storm=bottled-bolt r-hammer=thor-hammer r-halo=spiked-halo r-night=bottled-shadow r-crown=crown
steal=grab jar=heart-bottle parry=sword-clash
hp=hearts speed=wingfoot dmg=sword-brandish reach=arrow-scope dash=dodging area=explosion-rays haste=hourglass heal=healing greed=coins reroll=perspective-dice-six word=rune-stone revive=angel-outfit
W-BURNING=flame W-FREEZING=snowflake-1 W-CHAINING=chain-lightning W-DOUBLE=crossed-swords W-BOUNCING=bouncing-sword W-HEAVY=falling-boulder W-THIRSTY=bleeding-heart W-ECHOING=echo-ripples
m-dash=quick-slash m-dashs=sword-slice m-end=star-formation m-special=sword-clash atk=sword-brandish
q-easy=candle-flame q-hard=burning-skull q-extreme=daemon-skull q-hell=horned-skull'''
out={};miss=[]
for t in M.split():
    k,v=t.split('=')
    if v in A:v=A[v]['parent']
    if v not in I:miss.append((k,v,[q for q in I if v.split('-')[-1] in q][:14]));continue
    b=I[v]['body'];p=re.findall(r' d="([^"]+)"',b);out[k]=' '.join(p) if not v.startswith('zz') else p[0]
for m in miss:print(m)
S={};J={}
for k,p in out.items():J[k]=S.setdefault(p,len(S))
open(sys.argv[2],'w').write("'use strict';\n// pictures for skills, upgrades and numbers: game-icons.net (Lorc, Delapouite and others), CC BY 3.0. Made by tests/icons.py\nconst ICP="+json.dumps(list(S))+";\nconst ICN="+json.dumps(J,separators=(',',':'))+";\nconst ic=(k,c)=>ICN[k]===undefined?'':`<svg class=\"gi\" viewBox=\"0 0 512 512\" aria-hidden=\"true\"${c?` style=\"color:${c}\"`:''}><path d=\"${ICP[ICN[k]]}\"/></svg>`;\n")
print(len(J),len(S))
