import glob
from PIL import Image, ImageDraw
ids = ['egypt','meso','greece','rome','china','indus','maya','inca']
o = Image.new('RGB', (10*264, 8*304), (255,0,255))
for r, i in enumerate(ids):
    for k in range(10):
        f = f'build/sp-{i}-{k}.jpg'
        if glob.glob(f):
            im = Image.open(f); ImageDraw.Draw(im).text((8,8), f'{i} {k+1}', fill=(255,255,0)); o.paste(im, (k*264, r*304))
o.crop((0,0,2640,1216)).save('build/sp1.jpg', quality=82); o.crop((0,1216,2640,2432)).save('build/sp2.jpg', quality=82)
