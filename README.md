# SolarSystem

**Đứng trên một hành tinh khác và nhìn lên bầu trời, ngay trong trình duyệt.**

### [▶ Mở SolarSystem](https://minhtrong2921.github.io/SolarSystem/)

SolarSystem là mô hình 3D của Hệ Mặt Trời. Bạn đáp xuống 16 hành tinh và vệ tinh, đi bộ trên mặt đất trong vai phi hành gia, và thấy Mặt Trời, các hành tinh, các ngôi sao ở đúng vị trí và kích thước của chúng theo thời gian. Nhiều nơi đáp được dựng từ ảnh và số đo của các tàu thăm dò.

*An interactive 3D Solar System in the browser: land on 16 worlds, walk around, and look up at an accurate sky. The interface is in Vietnamese. [Try it live](https://minhtrong2921.github.io/SolarSystem/).*

![Sao Thủy: lòng chảo Raditladi](docs/images/mercury.jpg)

| | |
|:---:|:---:|
| ![Bản đồ Hệ Mặt Trời](docs/images/map.jpg)<br>**Bản đồ Hệ Mặt Trời** | ![Sao Hỏa](docs/images/mars.jpg)<br>**Sao Hỏa**, hố Gale |
| ![Mặt Trăng](docs/images/moon.jpg)<br>**Mặt Trăng**, nơi Apollo 17 đáp | ![Titan](docs/images/titan.jpg)<br>**Titan**, nơi tàu Huygens đáp |
| ![Sao Diêm Vương](docs/images/pluto.jpg)<br>**Sao Diêm Vương**, đồng bằng Sputnik | ![Sao Thổ](docs/images/saturn.jpg)<br>**Sao Thổ**, vành đai nhìn từ tầng mây |
| ![Sao Kim](docs/images/venus.jpg)<br>**Sao Kim**, nơi tàu Venera 13 đáp | ![Trái Đất](docs/images/earth.jpg)<br>**Trái Đất**, bờ sông Sài Gòn |

## Tính năng

- **Trang mở đầu:** chọn một trong 16 nơi đáp ngay trên cảnh 3D đang chạy, kéo chuột trái để xoay hành tinh theo hướng kéo, kéo chuột phải (hoặc hai ngón) để bay vòng quanh, xem vài số liệu của nơi đó lúc này rồi hạ cánh. Mục Toàn hệ cho thấy các hành tinh chạy trên quỹ đạo, bấm vào hành tinh nào là bay tới đó. Nút `‹` ở góc trái hoặc nút Quay lại của trình duyệt đưa về trang này.
- **Bầu trời theo thời gian:** tua nhanh, kéo thanh giờ, hoặc chọn "Nhảy tới" bình minh, trưa, hoàng hôn, đêm. Trời, nắng và mặt đất đổi màu cùng nhau theo giờ. Mặt Trời to nhỏ đúng theo khoảng cách ở từng nơi.
- **Sự kiện thiên văn:** bấm một nút để tới đúng nơi, đúng lúc có nhật thực toàn phần, nhật thực hình khuyên, trăng máu, bóng Mặt Trăng quét trên Trái Đất, tiểu hành tinh Apophis bay sát Trái Đất, mưa sao băng Geminids, sao chổi Halley trở lại và nhiều cảnh khác. Khi nhìn bằng mắt thường, một ô phóng to tự hiện để thấy Mặt Trời hoặc Mặt Trăng bị che tới đâu.
- **Đi bộ và nhảy:** góc nhìn thứ nhất hoặc thứ ba, lực hút theo từng thiên thể nên nhảy trên Mặt Trăng cao hơn hẳn Trái Đất.
- **Hành tinh khí:** lơ lửng trên biển mây 3D của Sao Mộc, Sao Thổ, Sao Thiên Vương và Sao Hải Vương.
- **Bản đồ Hệ Mặt Trời:** hành tinh, vệ tinh, hành tinh lùn, tiểu hành tinh có hình dạng thật, sao chổi, tàu vũ trụ, vành đai tiểu hành tinh và vành đai Kuiper. Bấm hoặc lăn chuột vào vành đai để bay vào giữa các tảng đá. Khoảng cách và kích thước đúng tỉ lệ, riêng kích thước được phóng to 43 lần cho dễ thấy. Bấm vào thiên thể để bay tới.
- **Nhiệt độ tại chỗ:** số đo thật ở Sao Hỏa và TP. Hồ Chí Minh, ước tính ở những nơi khác.

## Bắt đầu

Cách nhanh nhất là mở [bản chạy sẵn trên web](https://minhtrong2921.github.io/SolarSystem/), không cần cài gì. Phần dưới dành cho khi bạn muốn chạy trên máy mình.

Cần một trình duyệt hỗ trợ WebGL 2 và kết nối Internet, vì thư viện và phông chữ tải từ CDN. Không có bước build.

```bash
git clone https://github.com/minhtrong2921/SolarSystem.git
cd SolarSystem
npm start
```

Mở http://localhost:5500. Lệnh `npm start` cần [Node.js](https://nodejs.org). Nếu dùng VS Code, bạn có thể cài extension **Live Server**, bấm chuột phải vào `index.html` rồi chọn **Open with Live Server**.

> [!IMPORTANT]
> Đừng mở `index.html` bằng cách bấm đúp. Trình duyệt chặn module JavaScript khi chạy từ `file://`, nên trang sẽ dừng ở màn hình tải.

## Điều khiển

| Trên mặt đất | |
|---|---|
| `W` `A` `S` `D` hoặc `↑` `←` `↓` `→` | Đi; khi đi tới, máy quay từ từ về sau lưng |
| Giữ chuột phải rồi rê | Xoay góc nhìn |
| Cuộn chuột | Ngước lên trời: phóng to, thu nhỏ bầu trời. Nhìn ngang hoặc xuống: kéo máy quay lại gần, ra xa; cuộn sát vào thì sang góc nhìn thứ nhất, cuộn tiếp thì phóng to |
| Bấm chuột trái vào thiên thể | Chọn thiên thể |
| `Shift` | Khóa chuột: rê là xoay, không cần giữ nút; `Shift` hoặc `Esc` để thoát |
| `C` hoặc gõ đúp `W` | Chạy; `C` bật tắt, đứng yên thì tự tắt |
| `Space` | Nhảy |
| `E` hoặc nút "Ngồi ghế" | Ngồi ghế đá ven sông Sài Gòn khi ở gần ghế; bấm lại hoặc bấm phím đi để đứng dậy |
| `V` | Đổi góc nhìn thứ nhất / thứ ba |
| `R` | Về chỗ hạ cánh |
| `F` | Toàn màn hình, ẩn hết nút và chú thích; `F` hoặc `Esc` để thoát |
| `M` `K` `T` `H` `I` | Mở nhanh: bản đồ, sự kiện, chọn thiên thể, hiển thị, thông tin |
| `Z` | Zoom vào thiên thể đang chọn, bấm lại để về mắt thường |
| `P`, `,` và `.` | Dừng hoặc chạy thời gian, giảm và tăng tốc độ |

| Trên bản đồ | |
|---|---|
| Bấm vào thiên thể | Bay tới xem gần |
| Kéo chuột | Xoay bản đồ |
| Cuộn chuột hoặc `↑` `↓` | Phóng to, thu nhỏ |
| `Esc` | Về toàn hệ |
| `F` | Toàn màn hình, ẩn hết nút và chú thích |
| `M` `K` `H` `I` `P` `,` `.` | Như trên mặt đất; `M` để về mặt đất |

Trên điện thoại: kéo để nhìn quanh, chụm hai ngón để zoom, cần tròn bên trái để đi, nút **Nhảy** bên phải. Các lớp hiển thị, thông tin và nút ẩn giao diện nằm trong nút Hiển thị ở góc phải trên. Máy cảm ứng tự dùng ảnh nhẹ hơn và giảm độ nét khi khung hình chậm.

## Thật tới đâu

| Nơi đáp | Dựng từ | Mô phỏng |
|---|---|---|
| Sao Thủy | Độ cao và ảnh tàu MESSENGER | Đá, hố nhỏ; độ sâu hốc trũng là ước tính |
| Sao Kim | Phỏng theo ảnh các tàu Venera | Hình dạng cụ thể của nền đá |
| Trái Đất | Bản đồ OpenStreetMap; Bitexco, Landmark 81 và 8 tòa khác có mẫu 3D riêng | Mặt tiền nhà, cây cỏ, tàu thuyền, đèn đường, chiều cao phần lớn nhà thấp |
| Mặt Trăng | Độ cao và ảnh tàu LRO | Vị trí từng viên đá |
| Sao Hỏa | Độ cao và ảnh vệ tinh hố Gale, hẻm Valles Marineris | Vị trí từng viên đá |
| Titan | Ảnh tàu Huygens | Độ cao, vị trí đá, cồn cát |
| Sao Diêm Vương | Độ cao và ảnh tàu New Horizons | Chi tiết nhỏ hơn 300 m |
| Io | Hình bờ hồ dung nham Loki và màu đất (1 km mỗi điểm ảnh), kích thước cột phun năm 1979 | Độ cao vách, vết nứt nóng, đồi, đá |
| Europa | Hình phiến băng, rãnh và vách ở Conamara theo ảnh Galileo (9 m và 53 m mỗi điểm ảnh) | Độ cao tính từ bóng nắng nên chỉ gần đúng; mảnh băng, màu chi tiết |
| Enceladus | Khe nứt Damascus theo ảnh Cassini (26 m mỗi điểm ảnh), dáng địa hình lớn theo bản đồ độ cao 200 m | Độ sâu tính từ bóng nắng, chỉnh theo số đo NASA; vị trí từng tia phun, tảng băng |
| Triton | Mảng sáng tối và địa hình vỏ dưa theo ảnh Voyager 2 (600 m mỗi điểm ảnh), vị trí và chiều cao cột phun Mahilani năm 1989 | Độ cao vùng vỏ dưa tính từ bóng nắng nên chỉ gần đúng; độ cao quanh cột phun, dáng cột khói, đá |
| Titania | Vách hố Gertrude và hẻm Messina theo ảnh Voyager 2 (2,9 km mỗi điểm ảnh) | Độ cao tính từ bóng nắng nên chỉ gần đúng; mọi chi tiết dưới 3 km, hố nhỏ, đá |
| Các hành tinh khí | – | Mây; màu trời tính từ sự tán xạ của khí, độ dày sương là ước lượng |

Trên quả cầu nhìn từ xa, núi và miệng hố của Mặt Trăng, Sao Hỏa, Sao Thủy, Sao Kim (trên bản đồ), Sao Diêm Vương và Charon nổi theo số đo độ cao thật, phóng cao thêm 1 đến 3 lần cho dễ thấy (Sao Hỏa còn nhiều hơn ở gần mép và ở các khối đất lớn). Các vệ tinh khác không có số đo toàn cầu nên độ nổi suy từ ảnh. Mép sáng của hành tinh có khí quyển được tính từ nắng đi qua lớp bụi khí, nhưng độ dày và màu bụi là tự chọn. Độ tương phản sáng tối, hào quang ngoài mép, vân đất, tảng đá lớn và vệt nắng ở mép ảnh là chỉnh cho đẹp, không phải số đo.

Vị trí hành tinh và vệ tinh lớn tính bằng astronomy-engine; các vệ tinh khác, hành tinh lùn, tiểu hành tinh, sao chổi và tàu vũ trụ dùng dữ liệu NASA/JPL Horizons, khớp cho giai đoạn 2000–2100. Trên bản đồ, khoảng cách và kích thước đúng tỉ lệ, riêng kích thước được phóng to 43 lần và vệ tinh được kéo lại gần hành tinh cho dễ nhìn. Nguồn chi tiết của từng phần nằm trong [docs/DATA.md](docs/DATA.md).

## Cấu trúc

Dự án viết bằng JavaScript thuần, [Three.js](https://threejs.org) 0.170 và GLSL.

| File | Nội dung |
|---|---|
| `index.html` | Giao diện và CSS |
| `app.js` | Dựng hình, shader, địa hình, điều khiển |
| `home.js` | Trang mở đầu: dải nơi đáp, tên và số liệu, sự kiện sắp tới |
| `quotes.js` | Câu trích trên màn chờ |
| `ephem.js` | Vị trí thiên thể và hướng nhìn của người quan sát |
| `minor.js`, `craft.js` | Quỹ đạo hành tinh lùn, tiểu hành tinh, sao chổi; đường bay tàu vũ trụ |
| `belt.js` | Xem gần vành đai: đá 3D đặt đúng vị trí các tiểu hành tinh thật |
| `trail.js` | Vệt chuyển động của các hành tinh trên bản đồ |
| `meteors.js` | Sao băng (mô phỏng) theo mùa mưa sao băng thật |
| `events.js` | Danh sách sự kiện thiên văn: nơi, giờ, hướng nhìn |
| `clouds.js` | Biển mây của các hành tinh khí |
| `sky.js` | Bầu trời Trái Đất: màu trời, hoàng hôn và mây |
| `air.js` | Bầu trời Sao Hỏa và các hành tinh khí: màu trời, hoàng hôn, màu nắng và ánh trời hắt xuống đất |
| `city.js`, `coast.js` | Bờ sông Sài Gòn; rừng thông và làng ở Bolonia, Tây Ban Nha |
| `lang.js`, `models/lang.glb`, `lang2.glb`, `dua.glb`, `nguoi.glb` | Làng chài, nhà sau dốc, hàng dừa và người ở bãi biển Mũi Né, dựng bằng Blender |
| `bien.js`, `models/baelo.glb`, `models/bien.glb` | Phế tích La Mã Baelo Claudia; tàu cá, ghe, thúng ở biển Mũi Né, dựng bằng Blender |
| `models.js`, `models/` | Mẫu 3D của NASA: phi hành gia, tầng đáp Apollo, Voyager, xe Curiosity, bốn tiểu hành tinh; mẫu đá của Poly Haven |
| `veg.js`, `textures/veg*` | Cây và cỏ ở TP. Hồ Chí Minh, Bolonia và Mũi Né, dựng bằng Blender |
| `glow.js` | Quầng sáng quanh Mặt Trời và đèn, vệt nắng hắt vào từ mép ảnh |
| `relief.js`, `textures/soil-*.webp`, `far-*.webp` | Bóng núi đồi đổ dài khi nắng thấp, vân đất nhiều cỡ |
| `boulder.js`, `models/boulders*` | Tảng đá lớn 1 đến 5 m trên mặt đất |
| `river.js`, `textures/river.*` | Tàu thuyền, đèn đường, ghế đá và lan can ven sông Sài Gòn, dựng bằng Blender |
| `textures/saigon-towers.bin`, `textures/night-rooms.jpg` | 10 tòa nhà có mẫu riêng và cửa sổ sáng đèn ban đêm, dựng bằng Blender |
| `textures/saigon-houses.*` | 137 tòa nhà quanh sông Sài Gòn, dựng bằng Blender |
| `textures/bridge.*` | Cầu Ba Son, dựng bằng Blender |
| `quay.js`, `textures/quay.*` | Bờ kè đá, bậc xuống nước và lối đi lát gạch ven sông Sài Gòn, dựng bằng Blender |
| `traffic.js`, `textures/street*` | Xe cộ chạy trên cầu Ba Son và các đường ven sông, bồn hoa, dựng bằng Blender |
| `pho.js`, `textures/props.*` | Trạm xe buýt, biển báo, xe bánh mì, xe nước mía, thùng rác và đèn quanh hồ, dựng bằng Blender |
| `pond.js`, `textures/pond.*` | Hồ cá koi có bờ đá, lá súng và thủy trúc ở TP.HCM, dựng bằng Blender |
| `people.js` | Người đi bộ, chạy bộ, ngồi ghế và câu cá ở TP.HCM, dựng bằng Blender |
| `road.js` | Vạch kẻ đường, vỉa hè, đi bộ lên cầu, chặn không đi xuyên xe, lan can, trụ cầu và ghế |
| `models/suit*` | Bộ đồ phi hành gia, làm thêm chi tiết bằng Blender |
| `astronaut.js`, `lander.js` | Dáng đi của phi hành gia; mẫu khối dự phòng (phi hành gia, Venera 13, Huygens, Apollo 17) khi không tải được `models/` |
| `temp.js` | Nhiệt độ theo thời gian |
| `data.js` | Danh mục sao và ảnh thiên thể |
| `textures/*-cao.webp` | Độ cao toàn cầu của Mặt Trăng, Sao Hỏa, Sao Thủy, Sao Kim, Sao Diêm Vương, Charon; chỉ tải khi nhìn gần |
| `textures/` | Ảnh, bản đồ độ cao, dữ liệu vành đai |

### Muốn chỉnh sửa

| Muốn đổi | Tìm |
|---|---|
| Nơi đáp, màu đất, màu trời | `SITE` trong `app.js` |
| Hình dạng mặt đất | `heightFn` trong `app.js` |
| Di chuyển, trọng lực | `walk`, `GRAV` trong `app.js` |
| Shader bầu trời | `dome` trong `app.js` |
| Xem gần trên bản đồ, vệ tinh | `focus`, `moveCam`, `drawMoons` trong `app.js` |
| Bán kính, quỹ đạo vệ tinh | `BODY`, `EL` trong `ephem.js` |
| Mây hành tinh khí | `LOOK`, `DECK`, `PHOTO` trong `clouds.js`; `shape`, `dens` là mây dự phòng khi ảnh không tải được |
| Màu trời, mây Trái Đất | `solve`, `MARCH` trong `sky.js`; độ dày mây: `cover`, `cirrus` trong `app.js` |
| Màu trời Sao Hỏa, hành tinh khí | `AIRS` trong `air.js`; tầm nhìn trên mặt đất: `haze` trong `SITE` |

## Ghi công

- Ảnh và dữ liệu hành tinh: NASA, JPL, USGS Astrogeology, ESA, Đại học Arizona, Đại học Bang Arizona
- Địa hình và ảnh Bolonia: © [Instituto Geográfico Nacional](https://www.ign.es) (Tây Ban Nha), giấy phép CC BY 4.0
- Mẫu đá, cây và cỏ: [Poly Haven](https://polyhaven.com/models), giấy phép CC0
- Bản đồ TP. Hồ Chí Minh, nhà và phế tích ở Bolonia, nhà ở Mũi Né: © những người đóng góp [OpenStreetMap](https://www.openstreetmap.org/copyright), giấy phép ODbL
- Thân người ở bãi biển Mũi Né: Human Base Meshes, Blender Studio, CC0
- Nhiệt độ Sao Hỏa: trạm REMS, Centro de Astrobiología (CAB)/NASA. Nhiệt độ TP. Hồ Chí Minh: [Open-Meteo](https://open-meteo.com)
- Ảnh Mặt Trời, các hành tinh và Mặt Trăng: [Solar System Scope](https://www.solarsystemscope.com/textures/), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), đã thu nhỏ và chỉnh màu
- Tầng mây Sao Mộc: ảnh JunoCam [PIA24041](https://photojournal.jpl.nasa.gov/catalog/PIA24041), NASA/JPL-Caltech/SwRI/MSSS, xử lý ảnh Kevin M. Gill, giấy phép CC BY (đã cắt ghép và đổi màu theo ảnh Hubble của NASA/ESA)
- Tầng mây Sao Thổ: ảnh tàu Cassini [PIA17145](https://photojournal.jpl.nasa.gov/catalog/PIA17145) và [PIA09910](https://photojournal.jpl.nasa.gov/catalog/PIA09910), NASA/JPL-Caltech/Space Science Institute (đã cắt ghép và đổi màu)
- Tầng mây Sao Thiên Vương và Sao Hải Vương: ảnh tàu Voyager 2 [PIA18182](https://photojournal.jpl.nasa.gov/catalog/PIA18182), [PIA00058](https://photojournal.jpl.nasa.gov/catalog/PIA00058), [PIA00063](https://photojournal.jpl.nasa.gov/catalog/PIA00063), NASA/JPL-Caltech (đã cắt ghép và đổi màu)
- Ảnh các vệ tinh và Sao Diêm Vương: USGS Astrogeology, NASA/JPL (Voyager, Galileo, Cassini, New Horizons)
- Danh mục sao: Hipparcos, qua d3-celestial
- Dải Ngân Hà: [Deep Star Maps 2020](https://svs.gsfc.nasa.gov/4851), NASA/Goddard Space Flight Center Scientific Visualization Studio, dữ liệu Gaia DR2: ESA/Gaia/DPAC
- Thư viện: [Three.js](https://threejs.org), [astronomy-engine](https://github.com/cosinekitty/astronomy)

Đây là dự án cá nhân, không thuộc và không được NASA hay ESA bảo trợ.
