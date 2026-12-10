import sys
from rembg import remove, new_session
from PIL import Image
sess = new_session(sys.argv[1])
for f in ['cody_ref','longface_ref','girl_ref']:
    im = Image.open(f'assets/ref/{f}.png').convert('RGB')
    m = remove(im, session=sess, only_mask=True, post_process_mask=True)
    m.save(f'build/seg/{f}_{sys.argv[1]}.png')
    print(f, 'ok', flush=True)
