import json,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro("../models/kokoro-v1.0.onnx","../models/voices-v1.0.bin")
L=[("intro","What if gravity doubled... every single hour?","Nếu cứ mỗi giờ, trọng lực lại tăng gấp đôi thì sao?",.55),
("phone","Hour one. Everything weighs twice as much. Your phone hits the ground like a brick.","Giờ thứ nhất. Mọi thứ nặng gấp đôi. Điện thoại rơi xuống như cục gạch.",.35),
("jump","You try to jump. And you get... about this high.","Bạn thử nhảy lên. Và chỉ được... chừng này.",.6),
("balls","Hour two. Four times gravity. Your head now feels like four bowling balls, stacked on your neck.","Giờ thứ hai. Trọng lực gấp bốn. Đầu bạn nặng như bốn quả bowling đè lên cổ.",.4),
("pilot","Hour three. Eight times. This is where fighter pilots start to black out. And they have special suits. You have a hoodie.","Giờ thứ ba. Gấp tám. Đến mức này, phi công tiêm kích cũng bắt đầu ngất. Mà họ có đồ bảo hộ. Bạn thì có áo hoodie.",.4),
("trees","Behind you, the trees begin to snap.","Phía sau bạn, cây cối bắt đầu gãy.",.7),
("crater","Hour four. Sixteen times gravity. You now weigh more than a ton.","Giờ thứ tư. Gấp mười sáu. Giờ bạn nặng hơn một tấn.",.5),
("moon","And that's not even the worst part. Because when you look up... the moon is getting closer.","Nhưng đó chưa phải điều tệ nhất. Vì khi bạn nhìn lên... mặt trăng đang tiến lại gần.",2.6)]
t=.35;out=[np.zeros(int(.35*24000))];T=[]
for id,en,vi,gap in L:
    a,sr=k.create(en,voice="am_michael",speed=1.02,lang="en-us")
    T.append(dict(id=id,en=en,vi=vi,s=round(t,3),voice=round(len(a)/sr,3),e=round(t+len(a)/sr+gap,3)))
    out+= [a,np.zeros(int(gap*sr))]; t+=len(a)/sr+int(gap*sr)/sr
T[0]['s0']=0
sf.write("voice.wav",np.concatenate(out),24000);json.dump(T,open("timing.json","w"),ensure_ascii=False,indent=1)
for x in T: print(x['id'],x['s'],x['voice'],x['e'])
