# Video mẫu: "What If Gravity Doubled Every Hour?"

Hoạt hình 3D cel-shading dựng bằng Three.js, giọng đọc Kokoro, ghép bằng FFmpeg.

Chạy trong `src/` theo thứ tự:

1. `npm i three esbuild`; `pip install kokoro-onnx soundfile scipy`; tải `kokoro-v1.0.onnx` và `voices-v1.0.bin` (kokoro-onnx, release `model-files-v1.0`) vào `../models/`
2. `python tts.py`: tạo giọng đọc và `timing.json`
3. `npx esbuild film.js --bundle --outfile=bundle.js`
4. `node render.mjs fr <i> 4` với i = 0..3, chạy song song (cần Playwright + Chromium, font Inter)
5. `python audio.py`, rồi `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.2:LRA=11 -ar 48000 mixn.wav`
6. `python subs.py`: phụ đề `vi.ass`
7. `ffmpeg -framerate 24 -i fr/%05d.jpg -i mixn.wav -vf ass=vi.ass -c:v libx264 -crf 19 -pix_fmt yuv420p -c:a aac out.mp4`

`kit.js` chứa nhân vật, đạo cụ và cách tô; `film.js` chứa các cảnh quay. Mốc thời gian trong `film.js`, `audio.py` và `subs.py` khớp thủ công với giọng đọc, nên đổi kịch bản thì phải chỉnh lại.

## Bản 2 (`src-v2/`): 18 giây, 1080p, 60 fps, 5 bối cảnh

Cùng cách dựng với bản 1, thêm hậu kỳ (`look.js`: viền mực, ánh sáng viền, xóa phông, tia nắng, sương), nhân vật có xương (`people.js`, `face.js`; bốn kiểu nhân vật chính trong `hero.js`, đổi bằng `KIND` trong `film.js`) và bối cảnh (`sets.js`). `film.js` chứa 5 cảnh quay.

Tài nguyên ngoài, đều là CC0 (dùng thương mại được, không cần ghi nguồn), không kèm trong repo. Giải nén vào `../assets/x/`:

- Kenney: `car-kit`, `city-kit-commercial`
- Quaternius: Universal Animation Library, bản Standard, vào `ual1`

Chạy trong `src-v2/`:

1. `python tts.py` tạo `voice.wav`, `timing.json`
2. `npx esbuild film.js --bundle --outfile=bundle.js`
3. `node shot.mjs bundle.js fr render <i> 4 60 18.4` với i = 0..3, chạy song song (khoảng 25 phút trên 4 nhân CPU, không GPU)
4. `python audio.py`, rồi loudnorm như bản 1
5. `python subs.py`, rồi ghép FFmpeg như bản 1 nhưng với `-framerate 60`

Xem thử một thời điểm: `node shot.mjs bundle.js out frame 9.2`
