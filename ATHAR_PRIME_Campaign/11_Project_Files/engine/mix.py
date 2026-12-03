#!/usr/bin/env python3
# ATHAR PRIME audio mix: VO (lead) + ducked music + cue-sheet SFX  ->  full mix / no-music mix, then mux
# python3 engine/mix.py --video v.mp4 --vo vo.mp3 --music m.mp3 [--moff 0] --sfx cues.json --out final.mp4 [--mgain -11]
import argparse,json,subprocess,os
ap=argparse.ArgumentParser(); [ap.add_argument(a,**k) for a,k in [('--video',{}),('--vo',{}),('--music',{}),('--moff',dict(type=float,default=0)),('--sfx',{}),('--out',{}),('--mgain',dict(type=float,default=-11)),('--sgain',dict(type=float,default=-9)),('--dur',dict(type=float,default=30)),('--mfade',dict(type=float,default=1.1)),('--mfin',dict(type=float,default=0.25))]]
a=ap.parse_args(); SFXDIR=os.path.join(os.path.dirname(__file__),'..','..','08_Music_and_SFX','sfx')
cues=json.load(open(a.sfx)) if a.sfx else []
def peak(f):
    o=subprocess.run(['ffmpeg','-hide_banner','-i',f,'-af','volumedetect','-f','null','-'],capture_output=True,text=True).stderr
    return float(o.split('max_volume:')[1].split('dB')[0])
pk={}
def build(with_music,outwav):
    ins=['-i',a.vo]; fc=[f"[0:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=9,apad=whole_dur={a.dur},asplit=2[vo][vosc]"]; mixin=['[vo]']; n=1
    if with_music:
        ins+=['-ss',str(a.moff),'-t',str(a.dur),'-i',a.music]
        fc.append(f"[{n}:a]aresample=48000,loudnorm=I=-16:TP=-1.5:LRA=7,volume={a.mgain}dB,afade=t=in:d={a.mfin},afade=t=out:st={a.dur-a.mfade}:d={a.mfade}[mu];[mu][vosc]sidechaincompress=threshold=0.02:ratio=6:attack=15:release=350:makeup=1[mud]"); mixin.append('[mud]'); n+=1
    else: fc.append("[vosc]anullsink")
    for i,c in enumerate(cues):
        f=os.path.join(SFXDIR,c['name']+'.mp3'); pk.setdefault(f,peak(f)); g=-3-pk[f]+a.sgain; ms=int(c['t']*1000)
        ins+=['-i',f]; fc.append(f"[{n}:a]aresample=48000,aformat=channel_layouts=stereo,volume={g:.1f}dB,volume={c.get('gain',1):.2f},afade=t=out:st=0.75:d=0.25,adelay={ms}|{ms}[s{i}]"); mixin.append(f'[s{i}]'); n+=1
    fc.append(f"{''.join(mixin)}amix=inputs={len(mixin)}:normalize=0:duration=longest,volume=2.5dB,alimiter=limit=0.78:level=disabled:attack=3:release=60,atrim=0:{a.dur},aformat=sample_rates=48000:channel_layouts=stereo[out]")
    subprocess.run(['ffmpeg','-y','-v','error',*ins,'-filter_complex',';'.join(fc),'-map','[out]',outwav],check=True)
base=a.out[:-4]
for wm,suffix in [(True,''),(False,'_NoMusic')]:
    wav=base+suffix+'.wav'; build(wm,wav)
    subprocess.run(['ffmpeg','-y','-v','error','-i',a.video,'-i',wav,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','256k','-ar','48000','-t',str(a.dur),'-movflags','+faststart',base+suffix+'.mp4'],check=True); os.remove(wav)
    o=subprocess.run(['ffmpeg','-hide_banner','-i',base+suffix+'.mp4','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr
    print(base+suffix+'.mp4','I:',o.split('I:')[-1].split('LUFS')[0].strip(),'LUFS  TP:',o.split('Peak:')[-1].split('dBFS')[0].strip(),'dBFS')
