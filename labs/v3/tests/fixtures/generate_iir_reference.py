"""Generate independent SciPy Butterworth reference responses and impulse outputs."""
import json
from pathlib import Path
import numpy as np
from scipy import signal, __version__
cases=[]
for fs,fc in [(48000,3500),(8000,400),(8000,3000)]:
    for mode in ('low','high'):
        for order in (1,2,3,4,7,8,12,16):
            sos=signal.butter(order,fc,btype=mode,fs=fs,output='sos')
            f=np.array([0,fc/3,fc, min(fc*1.5,fs/2), fs/2])
            _,h=signal.sosfreqz(sos,worN=f,fs=fs)
            impulse=np.zeros(128);impulse[0]=1
            cases.append(dict(fs=fs,fc=fc,mode=mode,order=order,f=f.tolist(),mag=np.abs(h).tolist(),impulse=signal.sosfilt(sos,impulse).tolist()))
Path(__file__).with_name('iir-reference.json').write_text(json.dumps(dict(scipy=__version__,cases=cases),indent=2)+'\n')
