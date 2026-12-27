cd /root/gd/game; for r in forward_plus mobile; do VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout 90 xvfb-run -a /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --rendering-method $r --audio-driver Dummy --resolution 1280x720 res://fire_look.tscn -- /tmp/f/fl-$r.png 2>&1 | grep -i "error\|parse" | head -5; done
python3 -c "
from PIL import Image
a=[Image.open(f'/tmp/f/fl-{r}.png').convert('RGB') for r in ('forward_plus','mobile')]
o=Image.new('RGB',(1280,1440));o.paste(a[0],(0,0));o.paste(a[1],(0,720));o.save('/tmp/f/fl.jpg',quality=92)"
