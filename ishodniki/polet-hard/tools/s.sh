/home/ferum/.cache/kaif-work/venv/bin/python -I -c "
import sys;sys.path.insert(0,'$HOME/.cache/kaif-work/journey/tools');import find
for s in sys.argv[2:]:
    t,q=s.split('=',1); find.run(t,*q.split(';'),minw=int(sys.argv[1]),cap=36)
" "$@"
