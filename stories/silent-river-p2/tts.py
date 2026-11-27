# One Kokoro clip per sentence (lines.json), narrator bm_george x1.05; character lines in their own voices.
# Writes audio/line_XX.wav, audio/vo.wav, audio/lines.json (start, dur per line).
import json, os, shutil, tempfile, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro, EspeakConfig
import espeakng_loader
KIT = os.path.realpath(os.path.join(os.path.dirname(os.path.realpath(__file__)), '..', '..', 'kit'))
data = espeakng_loader.get_data_path()
if len(data) > 100:
    short = os.path.join(tempfile.gettempdir(), 'kokoro-espeak-ng-data')
    if not os.path.exists(os.path.join(short, 'phontab')): shutil.rmtree(short, ignore_errors=True); shutil.copytree(data, short)
    data = short
k = Kokoro(os.path.join(KIT, 'models/kokoro-v1.0.onnx'), os.path.join(KIT, 'models/voices-v1.0.bin'),
           espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data))
L = json.load(open('lines.json')); os.makedirs('audio', exist_ok=True)
out, meta, t, sr = [], [], 0.0, 24000
for i, l in enumerate(L):
    s, sr = k.create(l['t'], voice=l.get('voice', 'bm_george'), speed=l.get('speed', 1.05), lang='en-gb' if l.get('voice', 'bm_george').startswith('b') else 'en-us')
    idx = np.where(np.abs(s) > .01)[0]; s = s[max(0, idx[0] - int(.02 * sr)): idx[-1] + int(.06 * sr)] * l.get('gain', 1.0)
    sf.write(f'audio/line_{i:02d}.wav', s, sr)
    meta.append({'i': i, 'text': l['t'], 'who': l.get('who', 'N'), 'start': round(t, 3), 'dur': round(len(s) / sr, 3)})
    out += [s, np.zeros(int(l['gap'] * sr), dtype=s.dtype)]; t += len(s) / sr + l['gap']
vo = np.concatenate(out); sf.write('audio/vo.wav', vo, sr); json.dump(meta, open('audio/lines.json', 'w'), indent=1)
print(f'total {len(vo)/sr:.2f}s')
for m in meta: print(f"{m['i']:2d} {m['start']:6.2f} {m['dur']:5.2f} {m['text'][:50]}")
