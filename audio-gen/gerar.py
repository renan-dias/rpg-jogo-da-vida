import asyncio, json, os, subprocess, sys
import edge_tts
VOZES = {
 'ana': ('pt-BR-FranciscaNeural','+0Hz','+0%'),
 'bia': ('pt-BR-ThalitaMultilingualNeural','+0Hz','+0%'),
 'carlos': ('pt-BR-AntonioNeural','+0Hz','+0%'),
 'dona_marta': ('pt-BR-FranciscaNeural','-8Hz','-6%'),
 'seu_jose': ('pt-BR-AntonioNeural','-12Hz','-8%'),
 'avo': ('pt-BR-FranciscaNeural','-18Hz','-14%'),
 'jovem_m': ('pt-BR-AntonioNeural','+8Hz','+12%'),
 'jovem_f': ('pt-BR-ThalitaMultilingualNeural','+8Hz','+12%'),
 'robo': ('pt-BR-FranciscaNeural','+2Hz','+4%'),
 'andrew': ('en-US-AndrewMultilingualNeural','+0Hz','+0%'),
 'brian': ('en-US-BrianMultilingualNeural','+0Hz','+4%'),
 'emma': ('en-US-EmmaMultilingualNeural','+0Hz','+4%'),
 'ava': ('en-US-AvaMultilingualNeural','+0Hz','+0%'),
 'giuseppe': ('it-IT-GiuseppeMultilingualNeural','+0Hz','+0%'),
}
PIPER = '/workspace/ultron-venv/bin/piper'
MODELO = '/home/box/.local/share/ultron_llm/vozes/pt_BR-faber-medium.onnx'
SITE = '../site/audio'
FILTRO = {
 'lig': 'highpass=f=280,lowpass=f=3400,acompressor=threshold=-18dB:ratio=3,volume=1.4',
 'zap': 'highpass=f=90,lowpass=f=7500,acompressor=threshold=-20dB:ratio=2.5,volume=1.2',
}
async def um(item, sem):
  async with sem:
    dest = f"{SITE}/{item['tipo']}/{item['id']}.mp3"
    if os.path.exists(dest) and os.path.getsize(dest) > 2000: return
    bruto = f"tmp/{item['id']}.raw"
    for tent in range(4):
      try:
        if item['voz'] == 'faber':
          wav = bruto + '.wav'
          subprocess.run([PIPER, '-m', MODELO, '-f', wav], input=item['txt'].encode(), check=True, capture_output=True)
          src = wav
        else:
          v, p, r = VOZES[item['voz']]
          await edge_tts.Communicate(item['txt'], v, pitch=p, rate=r).save(bruto + '.mp3')
          src = bruto + '.mp3'
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',src,'-af',FILTRO[item['tipo']],'-ac','1','-ar','24000','-b:a','40k',dest], check=True)
        print('ok', item['id'], flush=True); return
      except Exception as e:
        print('erro', item['id'], e, flush=True); await asyncio.sleep(3)
async def main():
  os.makedirs('tmp', exist_ok=True)
  for t in ('lig','zap'): os.makedirs(f'{SITE}/{t}', exist_ok=True)
  lista = json.load(open('lista.json'))
  sem = asyncio.Semaphore(4)
  await asyncio.gather(*(um(i, sem) for i in lista))
asyncio.run(main())
