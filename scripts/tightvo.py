import json, subprocess, sys
src, out_audio, out_json, caps_path = sys.argv[1:5]
SPEED=1.3; GAP=0.06
caps=json.load(open(caps_path))
# original word times are in caps (startMs, endMs extended to next word); recover real ends from a list
groups=[("town",0,7),("huss",8,8),("huss",9,9),("huss",10,10),("meeting",11,15),("like",16,16),("like",17,17),("like",18,18),
("alone",19,21),("alone",22,25),("me",26,27),("room",28,31),("room",32,36),("room",37,40),
("huss",41,41),("huss",42,42),("huss",43,43),("end",44,47)]
# real word end times from ElevenLabs (seconds)
ends=[0.24,0.4,1.04,1.68,2,2.96,3.36,3.8,5.36,6.12,6.84,7.44,7.84,8.44,9.04,9.8,10.4,10.8,11.48,12.16,12.64,13.44,13.52,13.84,14,14.8,15.2,15.68,15.92,16.16,16.24,16.88,16.96,17.2,17.44,17.76,18.48,18.64,18.88,19.28,19.92,21.36,22,22.64,24,24.32,24.4,25.04]
starts=[c['startMs']/1000 for c in caps]
segs=[]; t=0; words=[]; phrases=[]
for scene,a,b in groups:
    s0=max(0,starts[a]-0.04); s1=ends[b]+0.06
    segs.append((s0,s1))
    for i in range(a,b+1):
        words.append({"text":caps[i]['text'],"startMs":round((t+starts[i]-s0)*1000/SPEED),"endMs":round((t+ends[i]-s0)*1000/SPEED)})
    phrases.append({"scene":scene,"start":t/SPEED,"end":(t+s1-s0)/SPEED})
    t+=s1-s0+GAP
# hold captions until next word
for i in range(len(words)-1): words[i]['endMs']=max(words[i]['endMs'],min(words[i+1]['startMs'],words[i]['endMs']+400))
parts=[]; filt=[]
for i,(a,b) in enumerate(segs):
    filt.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,apad=pad_dur={GAP}[s{i}]")
filt.append("".join(f"[s{i}]" for i in range(len(segs)))+f"concat=n={len(segs)}:v=0:a=1,atempo={SPEED}[out]")
subprocess.run(["ffmpeg","-loglevel","error","-y","-i",src,"-filter_complex",";".join(filt),"-map","[out]","-b:a","192k",out_audio],check=True)
json.dump({"words":words,"phrases":phrases,"total":t/SPEED},open(out_json,'w'),indent=1)
print(t/SPEED)
