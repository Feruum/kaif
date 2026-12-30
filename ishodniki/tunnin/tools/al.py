import subprocess,re,json,numpy as np
from faster_whisper import WhisperModel
from faster_whisper.tokenizer import Tokenizer
from faster_whisper.audio import pad_or_trim
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=6,download_root='/home/ferum/.cache/kaif-work/asr/hf',local_files_only=True);tok=Tokenizer(m.hf_tokenizer,True,task='transcribe',language='kk')
W='Түннің бір уағында сырымды сен тыңда ғашықпын мен саған ұшар алдында уайымдап сұрама мен үшін мұңайма қоштасып жатқанда жаным жылама'.split()
def al(a,b,W,af):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i','song.mp3','-ac','1','-ar','16000','-af',af,'-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    f=m.feature_extractor(x);n=min(f.shape[-1],3000);e=m.encode(pad_or_trim(f));t=' '+' '.join(W);r=m.find_alignment(tok,[tok.encode(t)],e,n)[0];pos=[];c=0
    for p in r: pos.append((c,c+len(p['word']),p));c+=len(p['word'])
    at=0;o=[]
    for w in W:
        i=t.index(w,at);at=i+len(w);h=[p for s,e,p in pos if s<at and e>i];o.append((w,round(a+float(h[0]['start']),2),round(a+float(h[-1]['end']),2),round(float(np.mean([z['probability'] for z in h])),2)))
    return o
for a,b in((15.6,32.6),(63.6,80.6),(111.6,128.4),(159.6,176.4)):
    for af in('highpass=f=160,lowpass=f=6000','anull'):
        print('--',a,b,af);print(' '.join(f'{w}[{s-a+15.6:.2f} {p}]' for w,s,e,p in al(a,b,W,af)),flush=True)
