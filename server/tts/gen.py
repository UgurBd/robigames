"""harf.json'daki cümleleri Piper (Türkçe) ile seslendirir, sesi biraz incelterek
çizgi film tonuna getirir ve mp3 olarak yazar. Kullanım: python3 gen.py model.onnx hedef_klasör [cümleler.json]"""
import json, os, subprocess, sys, wave
model, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
P = json.load(open(sys.argv[3] if len(sys.argv) > 3 else os.path.join(os.path.dirname(__file__), 'harf.json')))['phrases']
from piper import PiperVoice
voice = PiperVoice.load(model)
try:
    from piper import SynthesisConfig
    cfg = SynthesisConfig(length_scale=1.12)
except Exception:
    cfg = None
ok = 0
for key, text in P.items():
    wav = f'/tmp/{key}.wav'
    with wave.open(wav, 'wb') as wf:
        if hasattr(voice, 'synthesize_wav'):
            voice.synthesize_wav(text, wf, syn_config=cfg) if cfg else voice.synthesize_wav(text, wf)
        else:
            voice.synthesize(text, wf, length_scale=1.12)
    sr = wave.open(wav).getframerate()
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', f'asetrate={sr}*1.22,aresample=24000,atempo=0.9', '-ac', '1', '-b:a', '56k', os.path.join(out, key + '.mp3')], check=True)
    ok += 1
print('seslendirildi:', ok)
