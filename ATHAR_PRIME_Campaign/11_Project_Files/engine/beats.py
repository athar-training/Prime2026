#!/usr/bin/env python3
# tempo + beat phase of a music file (numpy only): python3 engine/beats.py track.mp3
import subprocess, sys, numpy as np
f=sys.argv[1]; sr=22050
pcm=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True).stdout,dtype=np.float32)
hop=256; n=1024
S=np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(pcm,n)[::hop]*np.hanning(n),axis=1))
flux=np.maximum(0,np.diff(np.log1p(S*50),axis=0)).sum(1); flux=(flux-flux.mean())/flux.std(); fps=sr/hop
ac=np.correlate(flux,flux,'full')[len(flux)-1:]; lo,hi=int(fps*60/170),int(fps*60/70); lag=lo+np.argmax(ac[lo:hi])
best=None
for per in np.linspace(lag/fps*0.97,lag/fps*1.03,121):
    for ph in np.linspace(0,per,60,endpoint=False):
        idx=np.round((ph+np.arange(0,len(flux)/fps-ph-0.1,per))*fps).astype(int); idx=idx[idx<len(flux)]; sc=flux[idx].mean()
        if best is None or sc>best[0]: best=(sc,per,ph)
print('duration %.2f  period %.4f s (%.2f BPM)  phase %.3f s  score %.2f'%(len(pcm)/sr,best[1],60/best[1],best[2],best[0]))
rms=[20*np.log10(np.sqrt((pcm[int(i*sr):int((i+1)*sr)]**2).mean())+1e-9) for i in range(int(len(pcm)/sr))]
print('rms per second:',' '.join('%.0f'%x for x in rms))
on=[(round(i/fps,2),round(float(flux[i]),1)) for i in range(1,len(flux)-1) if flux[i]>flux[i-1] and flux[i]>=flux[i+1] and flux[i]>3 and i/fps<8]
print('strong onsets <8s:',on)
