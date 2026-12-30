import json,re
T=json.load(open('timing.json'));f=lambda s:f"{int(s//3600)}:{int(s//60%60):02d}:{s%60:05.2f}"
sil=[(4.6575,5.06),(6.79,7.14),(10.46,10.65),(13.88,14.31),(15.48,16.02),(20.93,21.21),(22.02,22.41),(24.9,25.1),(26.5,26.84),(32.04,32.25),(33.67,34.05),(37.64,38.0),(39.13,39.54)]
vi={'intro':["Nếu cứ mỗi giờ, trọng lực lại tăng gấp đôi thì sao?"],'phone':["Giờ thứ nhất.","Mọi thứ nặng gấp đôi.","Điện thoại rơi xuống như một cục gạch."],'jump':["Bạn thử nhảy lên.","Và chỉ được... chừng này."],'balls':["Giờ thứ hai.","Trọng lực gấp bốn lần.","Đầu bạn giờ nặng như bốn quả bowling chồng lên cổ."],'pilot':["Giờ thứ ba.","Gấp tám lần.","Đến mức này, phi công tiêm kích cũng bắt đầu ngất.","Mà họ còn có đồ bảo hộ.","Còn bạn thì có áo hoodie."],'trees':["Phía sau bạn, cây cối bắt đầu gãy."],'crater':["Giờ thứ tư.","Trọng lực gấp mười sáu lần.","Giờ bạn nặng hơn một tấn."],'moon':["Nhưng đó chưa phải điều tệ nhất.","Vì khi bạn nhìn lên...","mặt trăng đang tiến lại gần."]}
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
    a,b=x['s'],x['s']+x['voice'];c=[s for s in sil if a<s[0]<b];st=[a]+[s[1]-.05 for s in c];en=[s[1]-.05 for s in c]+[b+.25];assert len(st)==len(vi[x['id']]),x['id']
    for s,e,v in zip(st,en,vi[x['id']]):o+=f"Dialogue: 0,{f(s)},{f(e)},V,,0,0,0,,{v}\n"
open('vi.ass','w').write(o)
