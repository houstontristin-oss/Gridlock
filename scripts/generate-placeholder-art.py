"""Create original 32×48 prototype sprites. No external art.
Requires Pillow only if regenerating; checked-in PNGs need no Python.
"""
from pathlib import Path
from PIL import Image, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public/assets/sprites'
OUT.mkdir(parents=True,exist_ok=True)
def sprite():
    im=Image.new('RGBA',(32,48)); return im,ImageDraw.Draw(im)
def box(d,xy,c):d.rectangle(xy,fill=c)
def poly(d,pts,c):d.polygon(pts,fill=c)
def ground(d,c='#9fae7c'):
    box(d,(2,36,29,44),c);box(d,(3,44,28,45),'#687b57')
    box(d,(4,42,29,44),'#52654f75')
def windows(d,x,y):
    box(d,(x,y,x+4,y+5),'#394f52');box(d,(x+1,y+1,x+3,y+3),'#a6d0d2')
def save(im,name):im.save(OUT/(name+'.png'))
im,d=sprite();ground(d)
box(d,(5,23,26,42),'#625749');box(d,(6,24,25,41),'#e5c49a')
box(d,(6,36,25,41),'#c3a17c');box(d,(22,12,25,26),'#85604f');box(d,(21,11,26,12),'#624f45')
poly(d,[(3,24),(16,10),(29,24),(29,27),(3,27)],'#6e4650')
poly(d,[(4,23),(16,11),(28,23)],'#b66c5b')
for y in [18,21,24]:
    delta=y-12;box(d,(16-delta,y,16+delta,y),'#934f50')
box(d,(3,26,29,28),'#674d49');windows(d,8,31);windows(d,20,31)
box(d,(14,33,18,41),'#6d5547');box(d,(17,37,17,37),'#e4bd79')
box(d,(13,43,19,45),'#c3b6a0');save(im,'cottage')

im,d=sprite();ground(d,'#98a6a4')
box(d,(3,20,28,43),'#526264');box(d,(4,21,27,42),'#d7ded0')
box(d,(3,17,28,23),'#506f72');box(d,(4,16,27,19),'#7da3a1')
box(d,(7,21,24,25),'#e3d7a4');box(d,(9,22,22,23),'#81956d')
for i in range(6):box(d,(4+i*4,26,7+i*4,29),'#a75f50' if i%2==0 else '#f1d9ae')
box(d,(3,30,28,31),'#8d6c58')
for x in (6,13):windows(d,x,33)
box(d,(21,32,25,43),'#526d71');box(d,(22,34,24,37),'#b3d4d1');box(d,(3,44,28,45),'#b0b8ac')
save(im,'market')

im,d=sprite();ground(d,'#aeaa94')
box(d,(4,26,28,43),'#5d5c5b');box(d,(5,28,27,42),'#b5b0a6')
poly(d,[(3,28),(3,18),(13,25),(13,18),(23,25),(28,25),(28,28)],'#7b8887')
box(d,(3,28,28,29),'#575f60');box(d,(24,10,28,25),'#87796b');box(d,(23,9,29,11),'#625e5c')
windows(d,7,32);windows(d,14,32);box(d,(21,33,26,42),'#686c6d')
for y in range(34,42,2):box(d,(22,y,25,y),'#949a97')
save(im,'workshop')

im,d=sprite();ground(d,'#a8a18e')
box(d,(3,23,28,43),'#65605b');box(d,(4,24,27,42),'#a4a4a0')
box(d,(4,20,27,24),'#747b78');box(d,(5,19,26,21),'#9da39c')
box(d,(6,11,10,21),'#788081');box(d,(5,10,11,12),'#555f60')
box(d,(21,9,26,21),'#8c7770');box(d,(20,8,27,10),'#625b58')
box(d,(9,26,22,39),'#565d59');poly(d,[(16,27),(11,34),(16,34),(14,39),(21,31),(16,31),(19,27)],'#e3c16a')
save(im,'power')

im,d=sprite();ground(d,'#9ea9a7')
for x in (7,23):
    box(d,(x,24,x+2,42),'#5b737b');box(d,(x+1,25,x+1,41),'#aac0c3')
poly(d,[(8,31),(24,39),(24,41),(8,33)],'#718991');poly(d,[(24,31),(8,39),(8,41),(24,33)],'#536972')
box(d,(5,11,28,25),'#536b7c');box(d,(6,12,27,24),'#8caeba')
box(d,(8,9,25,12),'#a7c8cc');box(d,(10,7,23,9),'#bcd9d9');box(d,(7,15,25,16),'#b7d2d5')
box(d,(7,24,26,26),'#526e81');box(d,(15,26,17,42),'#71949d')
save(im,'water')

im,d=sprite();ground(d,'#a6bc88');box(d,(3,41,28,44),'#d0bd8c')
for x,y in [(8,19),(21,14),(19,26)]:
    box(d,(x-1,y+7,x+1,y+20),'#715c43')
    box(d,(x-5,y+2,x+5,y+11),'#395d49');box(d,(x-4,y,x+4,y+9),'#55845c')
    box(d,(x-3,y,x+2,y+3),'#7aa56c');box(d,(x-6,y+5,x-3,y+8),'#699660')
box(d,(5,35,12,37),'#a17955');box(d,(5,38,12,38),'#685a4c')
save(im,'park')
# reference board, nearest-neighbor at an exact integer scale.
board=Image.new('RGB',(570,345),'#e8ebdd');dr=ImageDraw.Draw(board)
names=['cottage','market','workshop','power','water','park']
dr.text((15,12),'GRIDLOCK / GREENFIELD / 32 x 48 sprite silhouettes',fill='#253c34')
for i,name in enumerate(names):
    x=15+(i%3)*185;y=38+(i//3)*150
    dr.rectangle((x,y,x+175,y+135),fill='#ccd8b8',outline='#8b9d7f')
    src=Image.open(OUT/(name+'.png'))
    # actual sprite 2×; no interpolation.
    large=src.resize((64,96),Image.Resampling.NEAREST)
    dr.rectangle((x+56,y+34,x+119,y+97),outline='#687b57',width=1)
    board.paste(large,(x+56,y+2),large)
    dr.text((x+8,y+111),name.upper(),fill='#253c34')
    dr.text((x+8,y+123),'32x48 / 1 tile',fill='#566854')
board.save(ROOT/'docs/GREENFIELD_REFERENCE.png')
