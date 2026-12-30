import json
T=json.load(open('timing.json'));f=lambda s:f"0:{int(s//60):02d}:{s%60:05.2f}"
vi={'street':["Nếu trọng lực cứ tăng gấp đôi...","sau mỗi giờ thì sao?"],'ramen':["Giờ thứ nhất.","Bữa trưa của bạn nặng gấp đôi."],'rain':["Giờ thứ hai.","Ô tô bắt đầu lún xuống mặt đường."],'forest':["Giờ thứ ba.","Cây gãy như que diêm."],'moon':["Và đến giờ thứ tư...","mặt trăng bắt đầu rơi."]}
o="""[Script Info]
PlayResX: 1920
PlayResY: 1080
[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: V,Inter,54,&H00FFFFFF,&H00FFFFFF,&H002B1317,&H00000000,1,0,0,0,100,100,0,0,1,5,0,2,120,120,48,1
[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
for x in T:
    a,b=x['s'],x['s']+x['v'];p=x['pauses'][0];o+=''.join(f"Dialogue: 0,{f(s)},{f(e)},V,,0,0,0,,{v}\n" for s,e,v in[(a,p[1]-.05,vi[x['id']][0]),(p[1]-.05,b+.2,vi[x['id']][1])])
open('vi.ass','w').write(o)
