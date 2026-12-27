# Needs: pip install trimesh pillow numpy, npm install meshoptimizer
all () 
{ 
    for n in "$@";
    do
        case $n in 
            snuffer | chandelier | draft | metronome | orrery)
                t=8000
            ;;
            lamplighter | cutter | leadsmith | watcher | seamstress | bellringer | inkwright | lensgrinder | kindler)
                t=10000
            ;;
            *)
                t=5000
            ;;
        esac;
        python3 -I conv.py src/$n.glb /tmp/$n.j out/img/m-$n.webp $n && node pack.mjs $n /tmp/$n.j out/js/m-$n.js $t;
    done
}
