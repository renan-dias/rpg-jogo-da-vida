# gera duração + picos de onda (para o player do zapzap) -> site/js/dados/audio-meta.js
import json, subprocess, struct
lista = json.load(open('lista.json')); meta = {}
for it in lista:
  f = f"../site/audio/{it['tipo']}/{it['id']}.mp3"
  try:
    raw = subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ac','1','-ar','2000','-f','s16le','-'], capture_output=True, check=True).stdout
  except Exception: continue
  n = len(raw)//2; s = struct.unpack(f'<{n}h', raw); dur = n/2000
  B = 40; tam = max(1, n//B); picos = []
  for b in range(B):
    seg = s[b*tam:(b+1)*tam] or [0]; picos.append(max(abs(x) for x in seg))
  mx = max(picos) or 1
  meta[it['id']] = {'d': round(dur,1), 'w': [max(2, round(p/mx*24)) for p in picos]}
open('../site/js/dados/audio-meta.js','w').write('export const AUDIO_META = ' + json.dumps(meta, separators=(',',':')) + ';\n')
print(len(meta), 'metas')
