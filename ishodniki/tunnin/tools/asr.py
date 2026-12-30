import subprocess,json,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('large-v3',device='cpu',compute_type='int8',cpu_threads=8,download_root='/home/ferum/.cache/kaif-work/asr/hf',local_files_only=True)
R=[]
for a,b,l in((0,32,'pt'),(14,46,'kk'),(44,82,'kk'),(80,112,'kk'),(108,145,'kk'),(140,178,'kk'),(176,213,'kk')):
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-ss',str(a),'-t',str(b-a),'-i','song.mp3','-ac','1','-ar','16000','-af','highpass=f=160,lowpass=f=6000','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
    print('--',a,b,l,flush=True)
    for s in m.transcribe(x,language=l,word_timestamps=True,beam_size=5,condition_on_previous_text=False)[0]:
        print(' '.join(f'{w.word.strip()}[{a+w.start:.2f} {w.probability:.1f}]' for w in s.words),flush=True);R+=[(a+w.start,a+w.end,w.word,w.probability,a) for w in s.words]
json.dump(R,open('asr.json','w'),ensure_ascii=False)
