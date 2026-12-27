import sys,os;here=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,here);n=sys.argv.pop(1);SG=os.path.join(here,'../../art/stained-glass/');exec(open(f'{here}/{n}.py').read())
