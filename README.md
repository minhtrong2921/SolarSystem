# SolarSystem

Đứng trên một hành tinh hoặc vệ tinh trong Hệ Mặt Trời và nhìn lên bầu trời. Với hành tinh khí thì lơ lửng trên biển mây. Đi bộ trên mặt đất với phi hành gia: phím mũi tên hoặc W A S D để đi, kéo chuột để xoay, Shift để chạy, Space để nhảy, V đổi góc nhìn, R về chỗ hạ cánh. Trên Bản đồ hệ: mũi tên lên xuống để phóng to thu nhỏ, kéo chuột để xoay. Dùng JavaScript, Three.js và GLSL.

## Chạy

Cần Internet, vì Three.js, astronomy-engine và phông chữ tải từ CDN.
Không mở `index.html` bằng cách bấm đúp: trình duyệt chặn module JavaScript khi chạy từ `file://`.

**Cách 1: Live Server.** Cài extension Live Server trong VS Code, bấm chuột phải vào `index.html`, chọn **Open with Live Server**.

**Cách 2: Node.js.** Mở Terminal, chạy `npm start`, rồi vào http://localhost:5500

## Các file

| File | Nội dung |
|---|---|
| `index.html` | Giao diện và CSS |
| `app.js` | Dựng hình, shader, địa hình, điều khiển |
| `clouds.js` | Biển mây 3D của Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương |
| `textures/` | Ảnh Sao Thủy, Sao Kim (radar), Mimas, Tethys, Dione, Iapetus; `stars.bin`: 36 nghìn sao mờ (cấp 6–8) cho Bản đồ hệ; `kuiper.bin`, `asteroids.bin`, `trojans.bin`: quỹ đạo các vật thể trong các vành đai và nhóm Troy |
| `minor.js` | Quỹ đạo 4 hành tinh lùn và 5 sao chổi, 2000–2100 |
| `craft.js` | Đường bay Voyager 1, 2, New Horizons, James Webb |
| `ephem.js` | Tính vị trí thiên thể và hướng nhìn của người quan sát |
| `astronaut.js` | Mô hình phi hành gia và dáng đi |
| `city.js` | Dựng bờ sông Sài Gòn: nhà, sông, cầu Ba Son, cây, cỏ. Dữ liệu ở `textures/saigon.json` |
| `lander.js` | Mô hình tầng đáp và xe tự hành Apollo 17, tàu Venera 13 |
| `temp.js` | Nhiệt độ theo thời gian ở từng nơi |
| `data.js` | Dữ liệu sao và ảnh bề mặt (1,9 MB, không cần sửa) |

## Muốn sửa gì thì tìm ở đâu

- Nơi hạ cánh, màu đất, màu trời, độ cao núi: `SITE` trong `app.js`
- Hình dạng mặt đất: `heightFn` trong `app.js`
- Màu mây hành tinh khí: `cloud`, `band` trong `SITE`; hình dạng mây: `shape` và `dens` trong `clouds.js`
- Đi bộ, chạy, nhảy, máy quay sau lưng: `walk` và `me`; trọng lực từng nơi: `GRAV`; mặt đất dời theo người: `follow` trong `app.js`
- Shader bầu trời: `dome` trong `app.js`
- Vệ tinh trên Bản đồ hệ: `drawMoons` trong `app.js`
- Bấm vào thiên thể để zoom: `focus` và `moveCam`; mô hình tàu vũ trụ: `craftModel`
- Bán kính, quỹ đạo vệ tinh: `BODY` và `EL` trong `ephem.js`
- Đặt thiên thể lên bầu trời đúng kích thước: `drawLand` trong `app.js`

## Nguồn dữ liệu

- Quỹ đạo Phobos, Deimos, Charon và các vệ tinh của Sao Thổ, Sao Thiên Vương, Sao Hải Vương: NASA/JPL Horizons, khớp cho giai đoạn 2000–2100 (ngoài khoảng này sẽ kém chính xác dần)
- Hành tinh, Mặt Trăng, vệ tinh Galileo: thư viện astronomy-engine
- Hành tinh lùn, sao chổi, tàu vũ trụ: NASA/JPL Horizons
- Ảnh Sao Thủy: USGS, tàu MESSENGER; ảnh radar Sao Kim: NASA 3D Resources
- Vành đai Kuiper và vành đai tiểu hành tinh: NASA/JPL Small-Body Database
- Sao: danh mục Hipparcos, qua gói d3-celestial
- Ảnh bề mặt: NASA 3D Resources; Trái Đất và Mặt Trăng lấy từ ví dụ của Three.js

- Nhiệt độ Sao Hỏa (`textures/mars-temp.bin`): trạm REMS trên tàu Curiosity, Centro de Astrobiología (CAB)/NASA, 2012 đến 8/2026; ngày chưa có số đo thì dùng trung bình cùng mùa
- Nhiệt độ TP. Hồ Chí Minh: Open-Meteo.com (cần mạng). Nơi khác: ước tính trong `temp.js`
- Nhảy: trọng lực theo NASA Planetary Fact Sheet và GM của JPL; lực nhảy theo cú nhảy của John Young, Apollo 16 (1,17 m/s, cao 0,42 m, 1,45 giây)
- Địa hình Sao Hỏa (`textures/gale.bin`): bản đồ độ cao MSL Gale 1 m và HRSC/MOLA 200 m, độ sáng mặt đất từ ảnh Viking; đều của USGS Astrogeology
- Ảnh mặt đất Sao Hỏa (`textures/gale-near.jpg`, `gale-mid.jpg`, `gale-far.jpg`): MSL Gale Orthophoto Mosaic 25 cm (ảnh HiRISE), USGS Astrogeology; lấy ±256 m ở 0,25 m, ±2 km ở 2 m, ±8 km ở 16 m mỗi điểm ảnh
- Màu đất và trời Sao Hỏa: lấy mẫu từ bản "Natural Color" đã hiệu chuẩn trong ảnh PIA16800 của Curiosity; màu hoàng hôn từ PIA19400 (NASA/JPL-Caltech/MSSS)
- Đá Sao Hỏa: số viên theo cỡ tính bằng công thức của Golombek (NASA/JPL), đá che 5% mặt đất theo ước tính cho hố Gale khi chọn chỗ đáp Curiosity (hội thảo MSL lần 4, 2010); dưới 10 cm là ngoại suy. Vị trí và hình dáng từng viên là mô phỏng
- Địa hình Mặt Trăng (`textures/apollo17.bin`): bản đồ độ cao Apollo 17 1,5 m (LROC NAC, Haase và cộng sự), xa hơn dùng LOLA 118 m; độ sáng từ Clementine 750 nm; đều lấy từ USGS Astrogeology
- Ảnh mặt đất Mặt Trăng (`textures/apollo17-near.jpg`, `-mid.jpg`, `-far.jpg`): LROC NAC 25 cm (M168000580R) và 50 cm; chỗ tàu đáp và xe tự hành trong ảnh đã xóa để đặt mô hình 3D (`lander.js`) vào
- Màu đất Mặt Trăng: so với ảnh AS17-147-22526. Đá che khoảng 1% mặt đất theo USGS Professional Paper 1080; tỷ lệ các cỡ, vị trí và hình dáng là mô phỏng
- Địa hình Sao Thủy (`textures/raditladi.bin`), lòng chảo Raditladi 26,54° B 120,59° Đ: bản đồ độ cao lập thể 180 m từ ảnh MESSENGER MDIS (Đại học Bang Arizona, NASA PDS), ngoài vùng đó dùng bản đồ toàn cầu 665 m của USGS
- Ảnh mặt đất Sao Thủy (`raditladi-near.jpg`): NASA PIA14847, khoảng 14 m mỗi điểm, đã canh khớp lên bản đồ; phần bị chữ, mũi tên che và phần xa (`raditladi-far.jpg`) dùng ảnh ghép MDIS 166 m của USGS. Đã giảm bóng nắng có sẵn trong ảnh
- Hốc trũng Sao Thủy: vị trí và đường viền theo ảnh PIA14847; độ sâu suy từ sáng tối trong ảnh rồi chỉnh về mức 24–30 m (trung bình đo từ bóng nắng, Blewett và cộng sự 2016 và báo cáo AGU 2014). Màu, đá, hố nhỏ và độ gồ ghề của sườn núi là mô phỏng
- Mặt đất Titan, nơi tàu Huygens đáp (10,573° N 167,665° Đ): dải sáng tối (`textures/huygens.jpg`) từ ảnh ghép PIA06439 lúc tàu hạ xuống (3,4 m mỗi điểm, đã xóa các chấm đánh dấu đường bay); màu trời, đất và đá cuội so với ảnh PIA07232, PIA08115 (ESA/NASA/JPL/Đại học Arizona). Độ cao (`textures/huygens.bin`) là ước tính từ độ sáng, đồi phía xa, vị trí đá và hình tàu là mô phỏng
- Cồn cát Titan (Fensal): chạy dài song song, sẫm màu, khe giữa sáng hơn theo mô tả từ radar tàu Cassini (NASA/ESA); chiều cao khoảng 100 m và khoảng cách 2,6 km là ước chừng, hình dạng là mô phỏng
- Địa hình và ảnh Sao Diêm Vương (`textures/pluto.bin`, `pluto.jpg`): bản đồ độ cao và ảnh New Horizons 300 m (tháng 7/2017), USGS Astrogeology; đã lọc nhiễu độ cao và giảm bóng nắng có sẵn trong ảnh. Màu theo ảnh màu tự nhiên NASA công bố tháng 7/2018 (True Colors of Pluto). Hố và gợn băng bay hơi phỏng theo PIA20198, PIA20726; kích thước, vị trí từng gợn, vách núi dưới 300 m và các mảnh băng là mô phỏng
- Bờ sông Sài Gòn (`textures/saigon.json`): © những người đóng góp OpenStreetMap, giấy phép ODbL, tải ngày 22/12/2026. Nhà không ghi chiều cao thì ước theo diện tích; cửa sổ, đèn, màu tường, một phần cây, cỏ, lối đi dạo, độ cao mặt cầu và số dây văng là mô phỏng. Trụ cầu Ba Son cao 113 m nghiêng về phía Thủ Thiêm theo báo Tuổi Trẻ
- Mặt đất Sao Kim: phỏng theo ảnh tàu Venera 9, 10, 13, 14 chụp tại chỗ (NSSDC; bản xử lý lại của Don P. Mitchell và Ted Stryk). Hình dạng nền đá, vết nứt, vị trí sỏi, gò đất và chỗ đặt mô hình tàu là mô phỏng; màu chỉnh bằng mắt theo ảnh, màu thật khó xác định vì khí quyển lọc mất ánh sáng xanh

Địa hình và đá các nơi khác, mây, màu trời, độ sáng và Dải Ngân Hà là mô phỏng.
