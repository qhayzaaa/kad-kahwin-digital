"""Build an outline font from the page-two Bismillah reference.
The output is a vector phrase glyph (U+E002), not an embedded bitmap.
"""
from PIL import Image, ImageFont
from pathlib import Path
import struct as s
import sys

source, destination = map(Path, sys.argv[1:3])
im = Image.open(source).convert('L')
# Supersample the scan for smooth vector contours, never embed its pixels.
im = im.resize((im.width * 4, im.height * 4), Image.Resampling.LANCZOS)
pixels = {(x,y) for y in range(im.height) for x in range(im.width) if im.getpixel((x,y)) < 145}
x0, y0 = min(x for x,y in pixels), min(y for x,y in pixels)
x1, y1 = max(x for x,y in pixels)+1, max(y for x,y in pixels)+1
edges = {}
def edge(a,b): edges.setdefault(a,[]).append(b)
for x,y in pixels:
    if (x,y-1) not in pixels: edge((x,y),(x+1,y))
    if (x+1,y) not in pixels: edge((x+1,y),(x+1,y+1))
    if (x,y+1) not in pixels: edge((x+1,y+1),(x,y+1))
    if (x-1,y) not in pixels: edge((x,y+1),(x,y))
contours=[]
scale = 850/(y1-y0)
while edges:
    start=next(iter(edges)); current=start; points=[]
    while True:
        points.append(current)
        next_point=edges[current].pop()
        if not edges[current]: del edges[current]
        current=next_point
        if current==start: break
    # Remove collinear points without altering the source silhouette.
    clean=[]
    for i,p in enumerate(points):
        a,b=points[i-1],points[(i+1)%len(points)]
        if (p[0]-a[0])*(b[1]-p[1]) != (p[1]-a[1])*(b[0]-p[0]): clean.append(p)
    # Fit longer segments before using TrueType quadratic controls. This
    # removes bitmap staircase corners while preserving thin strokes/dots.
    def simplify_open(seq, tolerance=1.1):
        if len(seq)<3: return seq
        a,b=seq[0],seq[-1]
        dx,dy=b[0]-a[0],b[1]-a[1]
        length=(dx*dx+dy*dy)**.5
        distances=[abs(dx*(a[1]-q[1])-(a[0]-q[0])*dy)/length if length else ((q[0]-a[0])**2+(q[1]-a[1])**2)**.5 for q in seq[1:-1]]
        far=max(distances,default=0)
        if far<=tolerance: return [a,b]
        at=distances.index(far)+1
        return simplify_open(seq[:at+1],tolerance)[:-1]+simplify_open(seq[at:],tolerance)
    if len(clean)>8:
        middle=len(clean)//2
        clean=simplify_open(clean[:middle+1])[:-1]+simplify_open(clean[middle:]+[clean[0]])[:-1]
    if len(clean)>=3:
        contours.append([(round((x-x0)*scale)+30,round((y1-y)*scale)+75) for x,y in reversed(clean)])
points=[p for c in contours for p in c]
width=round((x1-x0)*scale)+60
bbox=(min(x for x,y in points),min(y for x,y in points),max(x for x,y in points),max(y for x,y in points))
pack=lambda fmt,*v:s.pack('>'+fmt,*v)
ends=[]; total=0
for c in contours: total+=len(c); ends.append(total-1)
glyph=pack('hhhhh',len(contours),*bbox)+pack('H'*len(ends),*ends)+pack('H',0)+bytes([0])*total
for axis in (0,1):
    previous=0
    for p in points:
        glyph+=pack('h',p[axis]-previous); previous=p[axis]
pad=lambda data:data+b'\0'*((-len(data))%4)
glyph=pad(glyph)
notdef=pad(pack('hhhhh',0,0,0,0,0))
glyf=notdef+glyph
head=pack('IIIIHHQQhhhhHHhhh',0x10000,0x10000,0,0x5F0F3CF5,3,1000,0,0,*bbox,0,8,2,1,0)
hhea=pack('IhhhH',0x10000,1000,0,0,width)+pack('hhh',0,0,width)+pack('hhh',1,0,0)+pack('hhhh',0,0,0,0)+pack('hH',0,2)
maxp=pack('I',0x10000)+pack('H'*14,2,total,len(contours),0,0,1,0,0,0,0,0,0,0,0)
hmtx=pack('HHHH',500,0,width,0)
loca=pack('III',0,len(notdef),len(glyf))
fmt4=pack('HHHHHHH',4,32,0,4,4,1,0)+pack('HHH',0xE002,0xFFFF,0)+pack('HH',0xE002,0xFFFF)+pack('HH',(1-0xE002)&65535,1)+pack('HH',0,0)
cmap=pack('HH',0,2)+pack('HHI',0,3,20)+pack('HHI',3,1,20)+fmt4
names={1:'Bismillah PageTwo Reference',2:'Regular',3:'BismillahPageTwoReference-Regular-1',4:'Bismillah PageTwo Reference Regular',5:'Version 1.0',6:'BismillahPageTwoReference-Regular'}
records=b''; strings=b''
for name_id,value in names.items():
    encoded=value.encode('utf-16-be'); records+=pack('HHHHHH',3,1,0x409,name_id,len(encoded),len(strings)); strings+=encoded
name=pack('HHH',0,len(names),6+12*len(names))+records+strings
post=pack('IIhhIIIII',0x30000,0,-75,50,0,0,0,0,0)
os2=pack('HhHHH',0,min(width,32767),400,5,0)+pack('h'*11,650,600,0,75,650,600,0,350,50,300,0)+bytes(10)+pack('IIII',0,0,8,0)+b'USER'+pack('HHHhhhHH',64,0xE002,0xE002,1000,0,0,1000,0)
tables={'OS/2':os2,'cmap':cmap,'glyf':glyf,'head':head,'hhea':hhea,'hmtx':hmtx,'loca':loca,'maxp':maxp,'name':name,'post':post}
def checksum(data):
    data=pad(data); return sum(s.unpack('>'+'I'*(len(data)//4),data))&0xFFFFFFFF
count=len(tables); power=2**(count.bit_length()-1)
header=pack('IHHHH',0x10000,count,power*16,power.bit_length()-1,count*16-power*16)
offset=12+count*16; records=b''; body=b''; offsets={}
for tag,data in sorted(tables.items()):
    offsets[tag]=offset
    records+=tag.encode('ascii')+pack('III',checksum(data),offset,len(data))
    padded=pad(data); body+=padded; offset+=len(padded)
font=bytearray(header+records+body)
adjustment=(0xB1B0AFBA-checksum(font))&0xFFFFFFFF
font[offsets['head']+8:offsets['head']+12]=pack('I',adjustment)
destination.write_bytes(font)
assert checksum(font)==0xB1B0AFBA
loaded=ImageFont.truetype(str(destination),60)
assert loaded.getbbox('\ue002')[2]>100
print(f'PASS: outline font built and loaded by FreeType; {len(contours)} contours, {total} points, {len(font)} bytes; glyph advance {width}/1000 em')
