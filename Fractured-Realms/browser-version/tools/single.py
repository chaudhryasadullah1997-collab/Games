# python3 single.py out.html : the whole game in one file that opens with a double click, without a server
import base64,glob,json,os,re,sys
G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../game/');rd=lambda f:open(G+f,encoding='utf-8').read()
def swap(s,a,b):
    assert s.count(a)==1,(a,s.count(a));return s.replace(a,b)
h=rd('index.html');names=re.findall(r'<script src="js/([\w.]+)\.js"></script>',h);js={n:rd(f'js/{n}.js') for n in names}
js['game']=swap(swap(js['game'],"i.src='img/'+n+'.webp'","i.src=PIC[n]"),"s.src='js/m/'+n+'.js';s.onload=s.onerror=one;document.body.append(s)","one()")
js['ui']=swap(js['ui'],"location.protocol==='file:'",'false')
for n in names:
    if n not in('three.min','icons','clips'):js[n]=re.sub(r'img/((?:\$\{[^}]*\}|[\w-])+)\.webp',lambda m:'${PIC[`'+m[1]+'`]}',js[n])
    assert '</script' not in js[n],n
pic={os.path.basename(f)[:-5]:base64.b64encode(open(f,'rb').read()).decode() for f in sorted(glob.glob(G+'img/*.webp'))}
boot='const PIC='+json.dumps(pic,separators=(',',':'))+";for(const k in PIC)PIC[k]=URL.createObjectURL(new Blob([Uint8Array.from(atob(PIC[k]),c=>c.charCodeAt(0))],{type:'image/webp'}));"
tag=lambda s:'<script>'+s+'</script>\n'
body=''.join(tag(js[n]) for n in names);first=body.index(tag(js['body']));models=''.join(tag(rd('js/m/'+os.path.basename(f))) for f in sorted(glob.glob(G+'js/m/*.js')))
h=swap(h,'<link rel="stylesheet" href="style.css">','<style>'+rd('style.css')+'</style>');h=re.sub(r'<meta name="claude:search"[^>]*>\n','',h)
i=h.index('<script src=');j=h.rindex('</script>')+9
h=h[:i]+tag(boot)+body[:first]+models+body[first:]+h[j:];open(sys.argv[1],'w',encoding='utf-8').write(h);print(len(pic),'pictures,',len(h)//1000000,'MB')
