# Nguồn dữ liệu

Tài liệu này ghi rõ từng phần của SolarSystem lấy từ đâu, và phần nào là mô phỏng. Quay lại [README](../README.md).

## Vị trí thiên thể và bầu trời

- Quỹ đạo Phobos, Deimos, Charon và các vệ tinh của Sao Thổ, Sao Thiên Vương, Sao Hải Vương: NASA/JPL Horizons, khớp cho giai đoạn 2000–2100 (ngoài khoảng này sẽ kém chính xác dần)
- Hành tinh, Mặt Trăng, vệ tinh Galileo: thư viện astronomy-engine
- Góc tự quay trên Bản đồ hệ: trục và kinh tuyến gốc của hành tinh theo astronomy-engine, vệ tinh luôn quay một mặt về hành tinh mẹ. Tua quá nhanh thì mọi thiên thể cùng quay chậm lại theo một tỉ lệ cho đỡ nhấp nháy, nên nhanh chậm so với nhau vẫn đúng; dừng thì về đúng góc thật. Không theo góc thật: tiểu hành tinh, hành tinh lùn (trừ Sao Diêm Vương), Triton và các vệ tinh Sao Thiên Vương. Mây Sao Mộc trôi, nên vị trí Vết Đỏ Lớn không theo ngày
- Giờ địa phương trên mỗi hành tinh, vệ tinh: chia một ngày đêm của nơi đó (từ trưa tới trưa) thành 24 phần, 12:00 là giữa trưa, nên một "giờ" ở mỗi nơi dài ngắn khác nhau. Trái Đất vẫn dùng giờ thường. Độ dài ngày được so lại với astronomy-engine; Sao Hải Vương 15,97 giờ. Vòng tự quay của Ceres, Haumea, Makemake, Eris là số đo đã công bố
- Hành tinh lùn, tiểu hành tinh, sao chổi, tàu vũ trụ: NASA/JPL Horizons
- Vành đai Kuiper và vành đai tiểu hành tinh: NASA/JPL Small-Body Database. Khi xem gần, mỗi tảng đá nằm đúng vị trí một vật thể thật, còn hình dáng, màu, tốc độ quay là mô phỏng (mẫu đá Poly Haven). Đá được phóng to rất nhiều, ngoài đời các vật này cách nhau hàng triệu km
- Tỉ lệ trên Bản đồ hệ: khoảng cách tới Mặt Trời đúng tỉ lệ, kích thước các thiên thể đúng tỉ lệ với nhau nhưng được phóng to 43 lần so với khoảng cách. Vật nhỏ hơn 7 km vẽ như 7 km. Nhìn từ xa thì hành tinh được vẽ to ít nhất vài điểm ảnh. Vệ tinh được kéo lại gần hành tinh mẹ, giữ đúng thứ tự gần xa
- Sao: danh mục Hipparcos, qua gói d3-celestial. Sao mờ tới cấp 8 nằm trong `textures/stars.bin`. Màu xanh thẫm của trời đêm Trái Đất, độ nhấp nháy và cỡ chấm sao là mô phỏng, chỉnh cho giống ảnh chụp đêm; ngoài đời mắt thường chỉ thấy tới khoảng cấp 6
- Dải Ngân Hà (`textures/milkyway.jpg`): Deep Star Maps 2020, NASA/Goddard Space Flight Center Scientific Visualization Studio, dựng từ Gaia DR2, Hipparcos-2 và Tycho-2, https://svs.gsfc.nasa.gov/4851. Đã chuyển sang JPG, làm mịn nhẹ, làm tròn hạt sao gần hai cực trời cho khỏi thành tia; độ sáng và độ tương phản trong trang được chỉnh cho dễ nhìn

## Sự kiện thiên văn

- Giờ các sự kiện (`events.js`) được dò bằng chính bộ tính vị trí của trang. Nhật thực ở Bolonia và Luxor ngày 2/8/2027 lệch không quá 1 giây so với astronomy-engine; nhật thực hình khuyên ở Bolonia ngày 26/1/2028 cũng vậy (khép vòng 16:53:57–16:58:34 UTC, che 83% diện tích). Trái Đất đi ngang Mặt Trời năm 2084 lệch 0,0003° về khoảng cách góc
- Nhật thực toàn phần ở Mũi Né ngày 24/10/1995 lệch không quá 1 giây so với astronomy-engine (04:13:50–04:15:57 UTC). Sao Mộc và Sao Thổ gần nhau nhất lúc 01:26 UTC ngày 15/3/2080, cách 0,103°
- Apophis: quỹ đạo và đường bay quanh ngày 13/4/2029 từ NASA/JPL Horizons (lời giải JPL#220), độ sáng theo công thức H–G (H = 19,09). Vị trí trên trời nhìn từ Bolonia lệch khoảng 0,1° trở xuống so với Horizons. Chấm sáng khi đang chọn được vẽ to hơn thật, hình cầu là tượng trưng
- Mưa sao băng Geminids (`meteors.js`): điểm tỏa, tốc độ 35 km/s, khoảng 150 vệt mỗi giờ lúc cao điểm khi điểm tỏa ở đỉnh đầu, theo số liệu thường dùng của Tổ chức Sao băng Quốc tế (IMO). Từng vệt là ngẫu nhiên, vẽ dày gấp 40 lần thật. Cũng hiện khi đứng trên Trái Đất vào các đêm giữa tháng 12
- Vị trí người đứng trên Trái Đất tính theo hình bầu dục WGS84. Hướng Mặt Trời nhìn từ Trái Đất và Mặt Trăng có tính quang sai 20,5″
- Phần Mặt Trời bị che và bóng Trái Đất trên Mặt Trăng tính từ kích thước và khoảng cách thật
- Khi đang bị che mà nhìn bằng mắt thường, Mặt Trời và Mặt Trăng trên trời được vẽ to hơn thật tới 4,5 lần và bớt chói, để thấy phần khuyết. Ô phóng to và lúc zoom vào vẫn đúng tỉ lệ
- Sao Hỏa che Mặt Trời ở Phobos: mỗi vòng 7,65 giờ một lần, lâu nhất 54 phút. Quanh hai mùa chí của Sao Hỏa, Mặt Trời lệch quá xa mặt phẳng quỹ đạo nên không bị che, chẳng hạn từ giữa tháng 2 tới đầu tháng 7/2027 và từ giữa tháng 1 tới đầu tháng 5/2028. Khi đó nút sự kiện tự nhảy tới lần che kế tiếp
- Vành nhật hoa, sắc đỏ của trăng máu, viền đỏ quanh Trái Đất, Sao Hỏa và Sao Mộc, màu trời lúc nhật thực, đuôi và độ sáng của Halley là mô phỏng
- Bóng của Mặt Trăng trên Trái Đất và của các vệ tinh trên Sao Mộc, Sao Thổ tính từng điểm theo phần Mặt Trời bị che khi nhìn từ điểm đó. Lúc 10:07 UTC ngày 2/8/2027, trục bóng cách tâm Trái Đất 0,141 bán kính

## Ảnh thiên thể

- Mặt Trời (`textures/sun-vung.jpg`, `sun-vung-4k.jpg`, vẽ trong `sun.js`):
  - Vết đen: ghép từ 28 ảnh SDO/HMI của NASA, mỗi ngày một ảnh lúc 12:00 UTC từ 6/5 đến 2/6/2024 (loại `HMIIF`, đã bỏ độ tối ở rìa, [kho ảnh SDO](https://sdo.gsfc.nasa.gov/assets/img/browse/)), tức trọn vòng quay Carrington 2284, có cả nhóm AR 3664. Vết đen trên trang là của tháng 5/2024, không phải của lúc đang xem
  - Vùng sáng và nơi mọc lưỡi lửa: theo [bản đồ từ trường HMI](http://jsoc.stanford.edu/data/hmi/synoptic/) cùng vòng quay (JSOC, Đại học Stanford)
  - Màu trắng: theo [NASA Goddard](https://science.gsfc.nasa.gov/attic/eclipse2017.gsfc.nasa.gov/what-color-sun.html); màu vàng cam thường thấy là do khí quyển Trái Đất hoặc do tô màu
  - Độ tối ở rìa: I = 0,30 + 0,93 μ − 0,23 μ² ở 550 nm (Allen's Astrophysical Quantities, dẫn theo [Wikipedia](https://en.wikipedia.org/wiki/Limb_darkening)). Vết đen 3.700 K, quanh nó 5.700 K, kiểu ô khí và vùng sáng rõ nhất ở rìa: [NASA Marshall](https://solarscience.msfc.nasa.gov/feature1.shtml). Vòng quay 609,12 giờ: [NASA NSSDC](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html). Nhiệt độ trên thẻ, viền đỏ và nhật hoa trắng: [NASA Science](https://science.nasa.gov/sun/facts/)
  - Mô phỏng: ô khí to hơn thật chừng 7 lần (thật khoảng 1.000 km) và sôi nhanh hơn thật nhiều (thật chừng 20 phút mỗi ô); sắc vàng ở rìa và khe tối đậm hơn thật; hình lưỡi lửa, luồng nhật hoa. Các vụ bùng nổ (lóe sáng, phun plasma, vỏ nhật hoa nở ra) có thật ngoài đời nhưng trên trang xảy ra ngẫu nhiên, vài giây một lần và chỉ kéo dài 11 giây (thật: vài phút tới vài giờ); nơi nổ là một vùng hoạt động trên bản đồ, hoặc ở rìa trên cùng vĩ độ với nó. Lưỡi lửa, nhật hoa được vẽ sáng để thấy cùng lúc với mặt đĩa, thật ra chỉ thấy lúc nhật thực hoặc qua kính lọc riêng
  - Đứng ở nơi khác Trái Đất mà zoom vào Mặt Trời thì hình bớt chói như có kính lọc. Nhìn từ Trái Đất vẫn là đĩa trắng trơn
- Sao Thủy, Sao Kim (mặt đất và mây), Trái Đất (mặt đất, mây, đèn đêm), Mặt Trăng, Sao Hỏa, Sao Mộc, Sao Thổ và vành đai, Sao Hải Vương: [Solar System Scope](https://www.solarsystemscope.com/textures/), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), dựng từ dữ liệu NASA. Đã thu nhỏ còn 1024 x 512 và 4096 x 2048 (`*-4k.jpg`, chỉ tải khi nhìn gần), chỉnh màu trong trang. Theo tác giả, những chỗ chưa có ảnh chụp được vẽ thêm. Riêng Sao Hỏa nhìn gần dùng nguồn ở dòng dưới
- Sao Hỏa nhìn gần (`mars-4k.jpg`): [ảnh ghép màu Viking](https://planetarymaps.usgs.gov/mosaic/Mars_Viking_ClrMosaic_global_925m.tif) 925 m mỗi điểm của USGS Astrogeology, thu về 4096 x 2048 (khoảng 5,2 km mỗi điểm ở xích đạo), làm nét nhẹ và chỉnh màu cho giống ảnh Solar System Scope; sát hai cực vẫn là ảnh Solar System Scope. Bóng của hố và hẻm tính từ bản đồ độ cao MOLA (`mars-cao.webp`, xem phần độ cao bên dưới); dùng cả trên bản đồ hệ và khi nhìn từ mặt đất của vệ tinh
- Tầng mây Sao Mộc (`jupiter-may.jpg`, `jupiter-may-cao.jpg`, `jupiter-may-cum.webp`, `jupiter-may-troi.jpg`): hình xoáy từ ảnh JunoCam [PIA24041](https://photojournal.jpl.nasa.gov/catalog/PIA24041), dữ liệu ảnh NASA/JPL-Caltech/SwRI/MSSS, xử lý ảnh Kevin M. Gill, giấy phép CC BY; đã cắt, ghép cho lặp được và đổi màu. Màu theo [bản đồ Hubble OPAL 2015](https://science.nasa.gov/?p=467059) (NASA/ESA). Độ cao lấy chỗ sáng làm mây cao, chỉ là ước lượng. Ảnh chụp ở vĩ độ trung bình phía bắc, xoáy được thu nhỏ rất nhiều và chiều cao mây phóng đại để thấy rõ; các cụm mây phồng (`-cum`) và ánh sáng trời trong khe (`-troi`) dựng bằng Blender, là mô phỏng. Mây trôi 120 m/s, gần tốc độ gió thật ở vùng xích đạo (khoảng 100–150 m/s), rồi tua nhanh 4 lần; mây chảy theo xoáy là mô phỏng
- Tầng mây Sao Thổ (`saturn-may.jpg`, `-cao`, `-cum`, `-troi`): hình xoáy từ ảnh tàu Cassini [PIA17145](https://photojournal.jpl.nasa.gov/catalog/PIA17145) (xoáy ở cực bắc), màu theo ảnh màu tự nhiên [PIA09910](https://photojournal.jpl.nasa.gov/catalog/PIA09910), đều của NASA/JPL-Caltech/Space Science Institute; đã cắt, ghép cho lặp được, tăng tương phản. Làm cùng cách với Sao Mộc: độ cao là ước lượng, cụm mây dựng bằng Blender là mô phỏng. Gió 150 m/s là ước lượng (ở xích đạo Sao Thổ gió tới khoảng 500 m/s), tua nhanh 4 lần
- Tầng mây Sao Hải Vương (`neptune-may*`): hình dải mây từ ảnh tàu Voyager 2 [PIA00063](https://photojournal.jpl.nasa.gov/catalog/PIA00063); Sao Thiên Vương (`uranus-may*`): màu theo ảnh Voyager 2 [PIA18182](https://photojournal.jpl.nasa.gov/catalog/PIA18182), ảnh thật gần như trơn nên hình mây mượn từ ảnh Sao Hải Vương [PIA00058](https://photojournal.jpl.nasa.gov/catalog/PIA00058). Đều của NASA/JPL (NASA/JPL-Caltech), đã cắt, ghép cho lặp được; màu được chọn lại cho đậm và hợp màu trời. Làm cùng cách với Sao Mộc. Gió: Sao Hải Vương khoảng 350 m/s về tây, Sao Thiên Vương khoảng 50 m/s, đều là ước lượng cho vĩ độ đang đứng, tua nhanh 4 lần
- Mây Trái Đất là ảnh tĩnh, không phải thời tiết lúc đang xem. Quầng khí quyển, ánh nắng trên biển và rìa sẫm là mô phỏng; quầng trên bản đồ dày hơn thật
- Io, Europa, Ganymede, Callisto (Voyager, Galileo), Enceladus, Tethys, Dione, Rhea, Iapetus (Cassini, Voyager), Triton (Voyager 2), Sao Diêm Vương và Charon (New Horizons): ảnh ghép toàn cầu của [USGS Astrogeology](https://astrogeology.usgs.gov), tải từ planetarymaps.usgs.gov/mosaic. Kinh độ gốc đọc từ đầu file GeoTIFF. Đã thu nhỏ còn 1024 x 512 và 4096 x 2048
- Miranda, Ariel, Umbriel, Titania, Oberon: ảnh ghép Voyager 2, [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources); chỉ khoảng 35–40% bề mặt có ảnh rõ, gần như toàn bộ ở nửa nam
- Phần chưa tàu nào chụp được lấp bằng địa hình mô phỏng cùng tông: khoảng 60–65% ở các vệ tinh Sao Thiên Vương, 39% Triton, 34% Charon, 32% Sao Diêm Vương, 3–5% Europa, Ganymede, Callisto. Mặt sau của Charon chụp từ xa nên được làm dịu và thêm hố mô phỏng
- Mặt Sao Diêm Vương luôn quay về Charon (`pluto-globe.jpg`, `pluto-globe-4k.jpg`): New Horizons bay ngang ở phía bên kia, mặt này chỉ chụp từ xa nên ảnh gốc nhòe ([Stern và cộng sự, Pluto's Far Side](https://arxiv.org/abs/1910.08833)). Mảng sáng tối lớn, rộng từ khoảng 100 km trở lên, giữ theo ảnh thật; hố, rãnh, vân nhỏ và viền răng cưa của mảng tối là mô phỏng, ghép từ những vùng đã chụp nét ở phía bên kia, chọn chỗ có độ sáng gần giống. Phần ghép này, kể cả vùng cực nam chưa có ảnh, chiếm khoảng 57% bề mặt và gần hết phần nhìn thấy từ Charon
- Chỉ Io, Ganymede và Triton có màu đo từ ảnh (đã giảm độ đậm); các vệ tinh còn lại và Sao Diêm Vương là ảnh xám, màu nhuộm theo độ sáng cho gần màu đã biết
- Mimas: ảnh ghép 1024 x 512 có từ trước. Phobos, Deimos: NASA 3D Resources. Titan, Proteus và các thiên thể nhỏ khác không có ảnh, bề mặt là mô phỏng. Đây là quả cầu nhìn từ xa; mặt đất ở chỗ đáp ghi riêng trong các mục dưới

## Độ cao toàn cầu

Các file `textures/*-cao.webp` làm núi và miệng hố nổi lên, đổ bóng trên quả cầu khi nhìn gần. Cỡ 4096 x 2048 (Sao Kim 2048 x 1024). Đã bỏ phần cao thấp trải rộng để giữ lại núi và miệng hố, rồi phóng cao thêm theo hệ số trong ngoặc.

- Mặt Trăng (x1,25): LOLA trên tàu LRO, bản `ldem_16` của [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720), NASA/Goddard
- Sao Hỏa (x1,5): MOLA trên tàu Mars Global Surveyor, bản MEGDR 1/16 độ, NASA PDS
- Sao Thủy (x1,4): bản đồ độ cao MESSENGER 665 m, bản 2, USGS Astrogeology
- Sao Kim (x3, chỉ dùng trên bản đồ, vì từ mặt đất nơi khác nhìn lên chỉ thấy mây): độ cao radar Magellan 4641 m, bản 2, USGS Astrogeology
- Sao Diêm Vương (x1,3) và Charon (x1): bản đồ độ cao New Horizons 300 m (7/2017), USGS Astrogeology. Chỉ khoảng 46% bề mặt có số đo, phần còn lại độ nổi suy từ ảnh
- Các vệ tinh và mây hành tinh khí: không có số đo, độ nổi suy từ sáng tối của ảnh nên chỗ sẫm màu có thể bị hiểu nhầm là chỗ trũng
- Mô phỏng: độ tương phản giữa phần sáng, trung gian và tối; lớp khí quanh các hành tinh (trừ Trái Đất) tính bằng cách lần theo tia nhìn qua lớp bụi khí có nắng, nên mép sáng, dải chuyển sang tối và ranh giới ngày đêm đến từ phép tính, còn màu bụi, độ dày và độ phơi sáng thì chọn cho dễ nhìn, dày và sáng hơn thật; hào quang ngoài mép là lóa ống kính, độ rộng và độ mạnh tự chọn; lớp khí ở mép sáng theo mức nắng của bề mặt ngay dưới nó, quãng chuyển từ sáng sang tối được làm thoải hơn thật; ở Sao Hỏa và Sao Kim mép được làm sáng lên (công thức Lommel–Seeliger, độ mạnh tự chọn) và hào quang loang vào trong; ở Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương và Titan thì đĩa tối dần về mép như ảnh chụp thật (kiểu Minnaert, độ mạnh tự chọn), dải mây nhạt đi khi gần mép, mây nổi khối suy từ chỗ sáng chỗ tối trong ảnh chứ không phải số đo độ cao, nắng từ vành đai hắt lên phần đêm Sao Thổ và lớp sương tách rời của Titan có thật nhưng độ sáng, độ cao và độ dày là áng chừng; màu của Sao Mộc, Sao Thiên Vương và Sao Hải Vương được chỉnh; riêng Sao Hỏa: độ chênh màu giữa các mảng đất được tăng lên, sườn các khối đất lớn và địa hình gần mép được phóng thêm cho nổi khối; ở trang mở đầu, góc máy so với Mặt Trời là tự chọn

## Nhiệt độ và trọng lực

- Nhiệt độ Sao Hỏa (`textures/mars-temp.bin`): trạm REMS trên tàu Curiosity, Centro de Astrobiología (CAB)/NASA, 2012 đến 8/2026; ngày chưa có số đo thì dùng trung bình cùng mùa
- Nhiệt độ TP. Hồ Chí Minh, Bolonia và Mũi Né: Open-Meteo.com (cần mạng); ngày không có số liệu thì dùng trung bình từng tháng. Mũi Né lấy số của Phan Thiết theo bảng trên Wikipedia tiếng Việt. Nơi khác: ước tính trong `temp.js`
- Nhảy: trọng lực theo NASA Planetary Fact Sheet và GM của JPL; lực nhảy theo cú nhảy của John Young, Apollo 16 (1,17 m/s, cao 0,42 m, 1,45 giây)

## Sao Thủy

- Địa hình Sao Thủy (`textures/raditladi.bin`), lòng chảo Raditladi 26,54° B 120,59° Đ: bản đồ độ cao lập thể 180 m từ ảnh MESSENGER MDIS (Đại học Bang Arizona, NASA PDS), ngoài vùng đó dùng bản đồ toàn cầu 665 m của USGS
- Ảnh mặt đất Sao Thủy (`raditladi-near.jpg`): NASA PIA14847, khoảng 14 m mỗi điểm, đã canh khớp lên bản đồ; phần bị chữ, mũi tên che và phần xa (`raditladi-far.jpg`) dùng ảnh ghép MDIS 166 m của USGS. Đã giảm bóng nắng có sẵn trong ảnh
- Hốc trũng Sao Thủy: vị trí và đường viền theo ảnh PIA14847; độ sâu suy từ sáng tối trong ảnh rồi chỉnh về mức 24–30 m (trung bình đo từ bóng nắng, Blewett và cộng sự 2016 và báo cáo AGU 2014). Màu, đá, hố nhỏ và độ gồ ghề của sườn núi là mô phỏng
- Vách hốc trũng (`bang.js`, `models/thuy.bin`, `thuy-*.webp`), ở chỗ đứng cạnh hốc: tự dựng bằng Blender 4.5. Bản đồ 10 m làm nhòe mép hốc nên sườn được dồn cho dốc hơn quanh chỗ đứng; vách lở, đá vụn và độ dốc đó là mô phỏng

## Sao Kim

- Mặt đất Sao Kim: phỏng theo ảnh tàu Venera 9, 10, 13, 14 chụp tại chỗ (NSSDC; bản xử lý lại của Don P. Mitchell và Ted Stryk). Hình dạng nền đá, vết nứt, vị trí sỏi, gò đất và chỗ đặt mô hình tàu là mô phỏng; màu chỉnh bằng mắt theo ảnh, màu thật khó xác định vì khí quyển lọc mất ánh sáng xanh. Phiến đá và mảnh đá (`models/kim.bin`, `kim-*.webp`) tự dựng bằng Blender 4.5

## Trái Đất

- Màu trời ban ngày và hoàng hôn (`sky.js`): tính từ sự tán xạ ánh sáng của không khí, bụi và ozone; phần ánh sáng tán xạ nhiều lần là ước lượng
- Mây trên trời là mô phỏng, mỗi ngày một kiểu, không phải thời tiết thật. Mây được ẩn vào ban đêm, khi xem sự kiện, lúc nhật thực và khi zoom gần. Nút "Mây trời" để bật tắt
- Mẫu riêng của Bitexco, Landmark 81, IFC One Saigon, Vietcombank, Saigon Centre, Times Square, Hilton, Me Linh Point, Renaissance Riverside và Marina Central (`textures/saigon-towers.bin`): dựng bằng Blender 4.5 từ nền nhà và chiều cao trên OpenStreetMap. Dáng và màu phỏng theo ảnh chụp, riêng Marina Central chỉ gần đúng. Chi tiết nhỏ là ước chừng. Một số số liệu lấy từ nguồn khác: Vietcombank mái 186 m, cột nhọn thêm 20 m ([Wikipedia](https://en.wikipedia.org/wiki/Vietcombank_Tower)); Hilton gồm tháp trên khối đế 10 tầng ([Gensler](https://www.gensler.com/projects/hilton-saigon)); mặt vảy rồng của IFC One ([BM Windows](https://bmwindows.vn/en/dragon-scale-facade-ifc-one-saigon)). Me Linh Point trên bản đồ ghi 60 m, mẫu cao khoảng 80 m theo ảnh
- 137 tòa nhà dễ thấy nhất khác (`textures/saigon-houses.bin`, `saigon-houses.json`): dựng bằng Blender 4.5 từ nền nhà, chiều cao và tên trên OpenStreetMap. Nhà thờ Thủ Thiêm, khách sạn Majestic, Grand Hotel và Bến Nhà Rồng phỏng theo ảnh trên Wikimedia Commons; các tòa còn lại (kiểu cửa, ban công, mái, màu) chỉ là gần đúng. Chiều cao tháp chuông và dãy nhà cạnh nhà thờ, nhà nguyện, Grand Hotel, Majestic, Nhà Rồng và vài nhà thấp được chỉnh theo ảnh hoặc ước chừng. Những nhà còn lại trong thành phố là khối tự động theo bản đồ.
- Cây và cỏ ở TP. Hồ Chí Minh, Bolonia và Mũi Né (`veg.js`, `textures/veg*`, `textures/bark.webp`): mẫu của [Poly Haven](https://polyhaven.com), giấy phép CC0, gồm tree_small_02, jacaranda_tree, island_tree_02, searsia_burchellii, searsia_lucida, grass_medium_01, grass_medium_02, grass_bermuda_01 và ảnh vỏ cây bark_brown_02. Thông tán dù, phi lao và dừa tự dựng bằng Blender. Vài chục cây gần nhất là lưới 3D, xa hơn là ảnh chụp từ 8 hướng của chính cây đó. Mẫu chỉ có dáng gần giống cây địa phương, không đúng loài; loại cây, chiều cao và chỗ mọc của cỏ là mô phỏng
- Ven sông Sài Gòn (`river.js`, `textures/river.bin`, `textures/river.json`): tàu buýt sông, tàu nhà hàng, sà lan, ghe, bến nổi, đèn, ghế đá, lan can và lục bình tự dựng bằng Blender 4.5. Tàu nhà hàng đầu cá phỏng theo ảnh chụp năm 2012 trên Wikimedia Commons (SAIGON RIVER SAIGON VIETNAM JAN 2012); màu và cỡ tàu buýt sông là ước chừng. Số lượng, chỗ đặt, đường chạy và tốc độ đều là mô phỏng, không theo lịch chạy thật
- Bóng nhà: tính từ độ cao mái và hướng Mặt Trời lúc đang xem. Ô lưới 2 m (4 m trên điện thoại) nên mép bóng hơi mềm
- Mặt tiền nhà (`textures/facade.jpg`, `facade-mask.jpg`): 16 kiểu tự dựng và chụp bằng Blender. Kiểu nào gắn vào nhà nào là chọn ngẫu nhiên, không phải mặt tiền thật
- Đèn đêm của nhà (`textures/night-rooms.jpg`): 16 căn phòng sáng đèn tự dựng và chụp bằng Blender. Màu và kiểu đèn của 10 tòa trên, chữ trên nóc, đèn viền tầng và đèn hắt mặt tiền phỏng theo ảnh chụp ban đêm; phòng nào sáng là mô phỏng, không theo giờ. Dãy nhà thấp ven sông được cho đèn hắt vàng, không đúng từng nhà
- Cầu Ba Son (`textures/bridge.bin`, `bridge.json`): tự dựng bằng Blender 4.5, tim cầu theo OpenStreetMap. Nhịp chính 200 m, nhịp sau 115 m, rộng 28 m theo [WSP](https://www.wsp.com/fi-fi/projects/thu-thiem-2-vinokoysisilta); trụ cao 113 m ([Wikipedia](https://en.wikipedia.org/wiki/Ba_Son_Bridge)); 56 dây văng ([Tuổi Trẻ](https://tuoitre.vn/cau-thu-thiem-2-chua-lap-du-day-vang-vi-cho-giai-toa-nha-may-ba-son-20200914120119629.htm)). Dáng trụ, cách chia dây, trụ đỡ, đèn đường phỏng theo ảnh chụp; chỗ đặt trụ và độ cao mặt cầu là ước chừng. Đèn màu ban đêm là mô phỏng, không theo lịch chiếu thật
- Bờ kè sông Sài Gòn (`quay.js`, `textures/quay.bin`, `quay.json`): tự dựng bằng Blender 4.5, chạy theo mép sông trên OpenStreetMap. Kiểu đá, gạch, bậc xuống nước và chỗ đặt bồn hoa là tự nghĩ, không theo bản vẽ thật. Mặt cầu Khánh Hội cũng dựng đơn giản từ tim đường
- Xe cộ (`traffic.js`, `textures/street.bin`, `street.json`, `street-route.json`): ô tô, taxi, xe buýt, xe tải và xe máy tự dựng bằng Blender 4.5, không theo hãng nào. Đường chạy lấy từ OpenStreetMap; số xe, loại xe và tốc độ là mô phỏng, không phải giao thông thật. Có người đứng chắn thì xe dừng, chờ một chút rồi lái vòng sang bên còn trống, bí đường thì lùi; cách né này là tự nghĩ; xe máy ở xa hơn 320 m chỉ còn vẽ đèn
- Vạch kẻ đường (`road.js`): đặt theo tim đường trên OpenStreetMap. Vàng là tim đường hai chiều, trắng là chia làn cùng chiều; đường nào một chiều, có mấy làn là đoán theo bề rộng và đường song song, không phải vạch thật
- Vỉa hè (`road.js`): chạy theo mép đường trên OpenStreetMap, rộng 2,5 m, cao 15 cm; bề rộng, kiểu gạch, dải vàng cho người khiếm thị là tự nghĩ, không theo vỉa hè thật. Các đường có xe chạy được nới ra 9 m hoặc 13 m cho đủ làn, cây sát mép đường được dời ra bó vỉa
- Đồ trên phố (`pho.js`, `textures/props.bin`, `props.json`): trạm xe buýt, biển báo, vạch sang đường, xe bánh mì, xe nước mía, thùng rác và đèn thấp quanh hồ tự dựng bằng Blender 4.5. Chỗ đặt, tuyến trên sơ đồ, tốc độ ghi trên biển và giờ dừng của xe buýt đều là mô phỏng, không phải trạm, biển báo hay hàng quán thật. Biển vẽ gần đúng theo mẫu biển báo Việt Nam. Xe buýt chỉ ghé trạm ở phía Thủ Thiêm; khách chờ, lên cửa trước và xuống cửa giữa cũng là mô phỏng
- Hồ cá (`pond.js`, `textures/pond.bin`, `pond.json`): vị trí và hình dáng là 13 ao nhỏ (dưới 600 m²) có trong OpenStreetMap. Bờ đá, lá súng, thủy trúc, cá koi và độ sâu là tự nghĩ, dựng bằng Blender 4.5; ngoài đời các ao này có thể trông khác hoặc không có cá
- Người đi lại (`people.js`, trong `textures/street.bin`): tự dựng bằng Blender 4.5, không theo người thật nào. Số người, quần áo, đường đi, chỗ ngồi và chỗ câu cá đều là mô phỏng
- Bộ đồ phi hành gia (`models/suit.bin`, `suit*.webp`): giữ dáng của mẫu NASA (`models/astronaut.glb`), thêm nếp vải, đường may, găng, giày, hộp điều khiển, ống dẫn và ba lô bằng Blender 4.5. Cờ Việt Nam trên vai là tự thêm. Kính mũ soi màu trời và mặt đất lúc đó, không soi nhà cửa
- Bờ sông Sài Gòn (`textures/saigon.json`): © những người đóng góp OpenStreetMap, giấy phép ODbL, tải ngày 22/12/2026. Nhà không ghi chiều cao thì ước theo diện tích; cửa sổ, đèn, màu tường, một phần cây, cỏ và lối đi dạo là mô phỏng

### Bolonia, Tây Ban Nha

- Chỗ đứng: đỉnh cồn cát 36,0889° Bắc, 5,7888° Tây, cao 47 m
- Độ cao (`textures/bolonia.bin`): mô hình độ cao 5 m và 25 m; ảnh mặt đất (`bolonia-*.jpg`): ảnh máy bay PNOA. Cả hai của Instituto Geográfico Nacional, Tây Ban Nha, giấy phép CC BY 4.0, đã nắn về hướng bắc thật
- Ngoài 12 km, gồm bờ Morocco: độ cao từ [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) trên AWS (dữ liệu SRTM và các nguồn khác), màu đất là ước chừng
- `textures/bolonia.json`: khoảng 42.000 cây dò từ chỗ sẫm trong ảnh, nên có thể lẫn bụi rậm; 337 nền nhà theo OpenStreetMap
- Loại cây (chủ yếu là thông tán dù) và chiều cao cây, tường và mái nhà, sóng, màu nước, gợn cát là mô phỏng; khi không có dữ liệu thời tiết, nhiệt độ là trung bình từng tháng ở Tarifa gần đó (AEMET, 1981–2010, theo bảng trên Wikipedia)
- Phế tích Baelo Claudia (`models/baelo.glb`, `textures/baelo.json`): dựng bằng Blender. Đường tường, đền, nhà hát, cổng thành, xưởng muối cá theo OpenStreetMap; vị trí cột trong tòa án và cột nào còn cao, cột nào gãy đọc từ bóng nắng trên ảnh máy bay PNOA; độ cao nền theo mô hình độ cao của IGN. Chiều cao tường, đầu cột, tượng Trajan, đá đổ, vách trong nhà và lòng khán đài là mô phỏng
- Vân đá (`textures/da-*.webp`): rustic_stone_wall_02 và sandstone_cracks của [Poly Haven](https://polyhaven.com), giấy phép CC0
- `textures/bolonia-baelo.jpg`: ảnh máy bay PNOA quanh phế tích, 31 cm mỗi điểm, © Instituto Geográfico Nacional, CC BY 4.0

## Đồi cát Mũi Né

- Chỗ đứng: đồi cát bay, 10,9481° B, 108,2945° Đ, cao khoảng 51 m
- Độ cao: [AWS Terrain Tiles](https://registry.opendata.aws/terrain-tiles/), khoảng 30 m mỗi điểm, đã làm mượt; bờ biển dò từ màu ảnh
- Ảnh mặt đất: [EOxCloudless](https://cloudless.eox.at) by [EOX IT Services GmbH](https://eox.at) (Contains modified Copernicus Sentinel data 2016), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), 10 m mỗi điểm, đã giảm độ sáng và độ đậm màu
- Cây đặt ở những chỗ xanh sẫm trong ảnh. Loại cây (phi lao, dừa ở chỗ thấp gần biển, bụi rậm), cỏ, gợn cát, sóng biển là mô phỏng. Cảnh là của năm 2016, không phải năm 1995
- Tàu cá, ghe, thúng, lưới, phao (`models/bien.glb`): tự dựng bằng Blender theo kiểu tàu ở Phan Thiết. Số lượng, chỗ neo, màu sơn, đèn đêm là mô phỏng. Màu cát trong khoảng 60–90 m cạnh mép nước là tô lại, vì ảnh 10 m lẫn màu nước
- Nhà sau dốc (`models/lang2.glb`, mục `n` trong `textures/muine.json`): vị trí, bề ngang, hướng của 167 nền nhà lấy từ [OpenStreetMap](https://www.openstreetmap.org/copyright) (ODbL); nhà lớn được chia thành nhiều căn. Kiểu nhà, số tầng (phần lớn), màu tường là mô phỏng, không phải hình thật của các khu nghỉ ở đó
- Làng chài, quán lá, giàn phơi cá, cột điện (`models/lang.glb`) và hàng dừa nghiêng (`models/dua.glb`): tự dựng bằng Blender, đặt trên dải đất bằng sau bãi. Chỗ này ngoài đời không có làng như vậy
- Người (`models/nguoi.glb`, `nguoi.bin`, `nguoi.json`): thân người từ [Human Base Meshes](https://www.blender.org/download/demo-files/) của Blender Studio (CC0); quần áo, nón, tóc, đồ gánh, khớp và động tác tự dựng. Không theo người thật nào. Cách kéo lưới, gánh cá, chèo thúng là mô phỏng theo việc thường thấy ở bãi biển miền Trung

## Mặt Trăng

- Địa hình Mặt Trăng (`textures/apollo17.bin`): bản đồ độ cao Apollo 17 1,5 m (LROC NAC, Haase và cộng sự), xa hơn dùng LOLA 118 m; độ sáng từ Clementine 750 nm; đều lấy từ USGS Astrogeology
- Ảnh mặt đất Mặt Trăng (`textures/apollo17-near.jpg`, `-mid.jpg`, `-far.jpg`): LROC NAC 25 cm (M168000580R) và 50 cm; chỗ tàu đáp và xe tự hành trong ảnh đã xóa để đặt mô hình 3D (`models/`) vào
- Màu đất Mặt Trăng: so với ảnh AS17-147-22526. Đá che khoảng 1% mặt đất theo USGS Professional Paper 1080; tỷ lệ các cỡ, vị trí và hình dáng là mô phỏng

## Sao Hỏa

- Địa hình Sao Hỏa (`textures/gale.bin`): bản đồ độ cao MSL Gale 1 m và HRSC/MOLA 200 m, độ sáng mặt đất từ ảnh Viking; đều của USGS Astrogeology
- Ảnh mặt đất Sao Hỏa (`textures/gale-near.jpg`, `gale-mid.jpg`, `gale-far.jpg`): MSL Gale Orthophoto Mosaic 25 cm (ảnh HiRISE), USGS Astrogeology; lấy ±256 m ở 0,25 m, ±2 km ở 2 m, ±8 km ở 16 m mỗi điểm ảnh
- Màu đất và trời Sao Hỏa: lấy mẫu từ bản "Natural Color" đã hiệu chuẩn trong ảnh PIA16800 của Curiosity; màu hoàng hôn từ PIA19400 (NASA/JPL-Caltech/MSSS)
- Đá Sao Hỏa: số viên theo cỡ tính bằng công thức của Golombek (NASA/JPL), đá che 5% mặt đất theo ước tính cho hố Gale khi chọn chỗ đáp Curiosity (hội thảo MSL lần 4, 2010); dưới 10 cm là ngoại suy. Vị trí và hình dáng từng viên là mô phỏng
- Hẻm Coprates, Valles Marineris (13,701° N 293,612° Đ), độ cao (`textures/coprates.bin`): bản đồ lập thể CTX 20 m của USGS (G07_020879–G09_021657, D14_032694–D14_032549, F22_044351–F23_044839), xa hơn dùng HRSC/MOLA 200 m; đã lọc nhiễu ở chỗ phẳng và vá ô thiếu
- Ảnh mặt đất Coprates (`textures/coprates-near.jpg`, `-far.jpg`): ảnh CTX đi kèm các bản đồ trên (5 m và 24 m mỗi điểm), đã giảm bóng nắng có sẵn; ngoài vùng CTX dùng ảnh Viking. Lớp đá trên vách, gờ đá nhỏ hơn 20 m và đá rải là mô phỏng. Vách phân lớp (`bang.js`, `models/hem.bin`, `hem-*.webp`) tự dựng bằng Blender 4.5, đặt theo các tầng cách nhau khoảng 62 m do dự án tự chọn, không theo vị trí lớp đá thật

### Hố Jezero

- Chỗ đáp: 18,4585° Bắc, 77,4073° Đông, chân vách châu thổ sông cổ. Đất ở đây dốc và nhiều chỗ lộ nền đá sáng
- Ảnh gần: [ảnh ghép HiRISE 25 cm của USGS](https://doi.org/10.5066/P9QJDP48) làm cho hệ dẫn đường đáp của Mars 2020 (`JEZ_hirise_soc_007_orthoMosaic_25cm_Ortho_blend120.tif`), lấy ±512 m ở 0,25 m và ±2,46 km ở 1,6 m mỗi điểm ảnh. Nắng lúc chụp ở hướng tây (268°), cao khoảng 42°
- Độ cao: [bản đồ HiRISE 1 m](https://astrogeology.usgs.gov/search/map/mars_2020_terrain_relative_navigation_hirise_dtm_mosaic) của USGS (các mảnh C, DL, W), xa hơn dùng bản đồ CTX 20 m và ảnh CTX 5 m của nhóm chọn chỗ đáp ở JPL (cùng kho, thư mục `CTX/ScienceInvestigationMaps_JPL`). Phần cách hơn 23 km về phía tây không có số đo, trang kéo dài từ mép, nằm khuất sau vành hố
- Gợn nhỏ hơn khoảng 9 m (gợn cát, bậc đá) suy từ sáng tối trong ảnh 25 cm, nên chỗ nằm thì đúng, còn chiều cao chỉ gần đúng. Độ sáng riêng của đất là phần còn lại sau khi chia cho phần sáng do dốc
- `textures/jezero.bin`: năm lớp độ cao ô 0,5, 2, 12, 40 và 150 m, danh sách tảng đá, gờ đá, phiến đá; `-near.jpg` 25 cm, `-mid.jpg` 1,6 m, `-far.jpg` 20 m mỗi điểm ảnh (hướng mặt đất và độ sáng); `-hz.webp`: góc núi che theo 32 hướng; `-dat.jpg`, `-da.jpg`: vân sỏi 2,4 m và vân nền đá nứt 5 m, lặp lại, là mô phỏng
- Tảng đá: chương trình dò được 994 tảng từ 1 m trở lên trong vòng 512 m, theo chiều dài bóng nắng; có thể nhầm vài chỗ. Tảng nằm trùng gờ đá hoặc vệt bánh xe thì bỏ. Hình dạng, và tảng nào là đá phân lớp, tảng nào là đá xám, là mô phỏng
- Gờ đá: đặt ở chỗ mép vách gãy dốc trong bản đồ độ cao, hơn 400 đoạn trong vòng 950 m. Có gờ đá ở mép châu thổ là thật ([PIA24684](https://images.nasa.gov/details/PIA24684)), còn từng khối, từng lớp là mô phỏng. Tảng rơi dưới chân gờ và phiến đá ở chỗ nền sáng cũng là mô phỏng, phỏng theo ảnh xe chụp ở gần đó ([PIA25325](https://images.nasa.gov/details/PIA25325), [PIA25339](https://images.nasa.gov/details/PIA25339)). Mẫu dựng bằng Blender 4.5 (`models/jezero.bin`, `jezero-*.webp`)
- Xe Perseverance: chỗ đậu, hướng đầu xe và đường chạy cuối ngày sol 535 (22/8/2022) lấy từ [danh sách điểm dừng của NASA](https://mars.nasa.gov/mmgis-maps/M20/Layers/json/M20_waypoints.json). Trực thăng Ingenuity: chỗ đậu sau chuyến bay 40 (19/1/2023, tới 27/1/2023), theo tọa độ chuyến bay của NASA và [nhật ký bay](https://science.nasa.gov/wp-content/uploads/2024/06/ingenuity-helicopter-flight-log.pdf); hướng quay của trực thăng là tự chọn. Hai chỗ cách nhau 24 m
- Vệt bánh xe: đi đúng đường xe chạy; bề ngang bánh và khoảng cách hai bên theo kích thước xe, hoa vân là mô phỏng
- Màu đất, trời: chỉnh cho gần với bản màu tự nhiên trong PIA24684, chỉ gần đúng. Nhiệt độ hiện trên trang vẫn là số đo ở hố Gale

## Phobos

- Hình dáng (`textures/stickney.bin`, `monolith.bin`): mô hình `phobos512.bds` của [NASA NAIF](https://naif.jpl.nasa.gov/pub/naif/generic_kernels/dsk/satellites/), 3,1 triệu tam giác, khoảng 30 m mỗi ô. Đây là mô hình của Robert Gaskell, dựng từ ảnh Viking Orbiter 1 và Phobos 2 (theo [NASA PDS](https://sbn.psi.edu/pds/resource/phobosshape.html)). Phần mịn hơn, 5 m ở hố Stickney và 1,5 m quanh Monolith, tự tính từ độ sáng của sườn dốc trong các ảnh dưới đây nên chỉ gần đúng
- Ảnh mặt đất (`*-near.jpg`, `*-far.jpg`): HiRISE PSP_007769_9010 (chỗ Stickney) và PSP_007769_9015 (chỗ Monolith), chụp 23/3/2008, khoảng 6–7 m mỗi điểm, bản màu PIA10368 và PIA10369. Hướng máy tự khớp theo mô hình ở trên, còn lệch khoảng 20 m. Chỗ HiRISE không thấy ở Stickney thì lấy độ sáng từ ảnh khảm Viking 5 m của USGS Astrogeology. Màu đã giảm bớt vì ảnh gốc được tăng màu
- Chỗ đứng Stickney ở 1,0° Bắc, 71,3° Tây; Monolith ở 15,0° Bắc, 14,4° Tây. Mỗi chỗ có một khung phẳng riêng, "lên" là ngược hướng trọng lực tại đó
- Monolith: đo trên ảnh MOC SP2-55103 của Mars Global Surveyor (12/9/1998, khoảng 1,4 m mỗi điểm). Mặt sáng rộng khoảng 22 m; bóng dài khoảng 82 m, tính ra tảng cao khoảng 26 m. Một số nơi ghi rộng 85 m, cao 90 m; hai số này gần với chiều dài bóng hơn là cỡ tảng đá
- 231 tảng đá quanh Monolith do chương trình tự dò trên cùng ảnh đó theo cặp mặt sáng và bóng tối, nên có thể sót hoặc nhầm vài tảng. Ở Stickney đá là mô phỏng: phần lớn rải ngẫu nhiên, khoảng 40 tảng quanh chỗ đáp được đặt tay
- Vân đất (`phobos-dat.jpg` ô 4,4 m có sỏi và cục đất, `phobos-vua.jpg` ô 52 m có hố nhỏ và đá) là mô phỏng, lặp lại ở nhiều cỡ, to nhất là ô 2,7 km
- Đồi xa nhìn từ chỗ đáp Stickney là bờ bên kia của hố, cách 5–9 km. Dáng đồi và mảng sáng tối lớn theo mô hình và ảnh ở trên; các hố rộng dưới vài trăm mét và khoảng 190 tảng đá rộng 19–56 m trên đó là mô phỏng
- Mẫu Monolith và tám mẫu đá văng (`bang.js`, `models/phobos.bin`, `phobos-*.webp`): tự dựng bằng Blender 4.5. Ảnh chỉ cho biết bề rộng, chiều cao và chỗ đứng của Monolith; hình dạng, vết nứt và đá vụn dưới chân là mô phỏng
- Trọng lực 0,0052 m/s² (Stickney) và 0,0040 m/s² (Monolith): tính từ hình dáng theo Willner và cộng sự (2014, doi:10.1016/j.pss.2013.12.006) với mật độ đều, cộng lực kéo của Sao Hỏa và lực do tự quay. Phụt khí để hạ xuống là do dự án thêm vào cho đỡ phải chờ
- Góc núi che nắng (`*-hz.webp`) tính sẵn từ địa hình theo 32 hướng

## Deimos

- Ảnh gốc: 423B61 và 423B62 của Viking Orbiter 2, chụp 15/10/1977 ([NSSDC](https://nssdc.gsfc.nasa.gov/imgcat/html/object_page/vo2_423b61.html)), 1,12 m và 0,98 m mỗi điểm, mỗi ảnh rộng chừng 1,3–1,4 km. Bản dùng để dựng là ảnh gốc trong [kho PDS](https://pds-imaging.jpl.nasa.gov), đã bỏ dòng hỏng và chấm định vị của máy ảnh. Hai ảnh phủ khoảng nửa ô vuông 2 km quanh chỗ đáp. Lúc chụp Mặt Trời cao khoảng 20° ở phía tây nam
- Dáng chung của vệ tinh: mô hình của Ernst và cộng sự (2023, [doi:10.1186/s40623-023-01814-7](https://doi.org/10.1186/s40623-023-01814-7)), lưới 20 m, 3,1 triệu mặt, tải từ [trang chia sẻ của SBMT](https://sbmt.jhuapl.edu/shared-files/)
- Vị trí vùng ảnh trên vệ tinh chỉ gần đúng. Kho ảnh không ghi tọa độ, NSSDC chỉ ghi gần xích đạo. Tự tính theo quỹ đạo tàu của [NASA NAIF](https://naif.jpl.nasa.gov) và các mảng sáng tối thì ra khoảng 48° Bắc, 8° Tây, nhưng không chỉ có một lời giải, nên có thể lệch 1–2 km hoặc hơn. Vì thế độ cao Sao Hỏa trên trời cũng chỉ gần đúng
- Độ cao chi tiết (`textures/viking.bin`) tính từ sáng tối trong ảnh, phủ lên lưới 20 m. Hố trước mặt rộng 100 m, sâu khoảng 10 m
- 101 tảng đá lấy vị trí và cỡ từ hai ảnh: 24 tảng gần chỗ đáp đọc bằng mắt, còn lại do chương trình tự dò nên có thể sót hoặc nhầm. Tảng lớn nhất ở gần (rộng khoảng 9 m) nằm đúng chỗ một tảng thật. Hình dạng, vết nứt của các tảng (`models/deimos.bin`, `deimos-*.webp`, tự dựng bằng Blender 4.5) là mô phỏng
- Sao Hỏa đứng gần yên ở phía nam đông nam, cao khoảng 29° và rộng 16,6°, hơn 30 lần Mặt Trăng nhìn từ Trái Đất. "Lên" là ngược hướng trọng lực tại chỗ đứng (59,1° Bắc, 20,0° Tây), khác tọa độ chỗ đứng vì vệ tinh méo
- Trọng lực 0,0024 m/s²: tính từ hình dáng với mật độ đều, cộng lực kéo của Sao Hỏa và lực do tự quay
- Mô phỏng: đất ngoài vùng ảnh (hố rải theo mật độ đếm trên ảnh), đá nhỏ, mọi chi tiết dưới 2 m, màu đất

## Io

- Hồ dung nham Loki Patera (12,657° N 54,245° Đ): đường bờ (`textures/loki.bin`, khoảng cách tới bờ, ô 500 m) lấy từ độ sáng ảnh ghép Galileo SSI–Voyager 1 km; màu đất (`textures/loki.jpg`) từ ảnh ghép màu Galileo SSI 1 km, đều của USGS Astrogeology. Màu đã tăng sáng, phần đất sát hồ được loang từ vùng bên cạnh
- Cột phun Loki: 19,0° N 305,3° T, cao 148 km, rộng 445 km theo bảng quan sát của Voyager 1 năm 1979 (ảnh ánh sáng thường). Có thể nay đã tắt; hình dạng và độ sáng là mô phỏng
- Chưa có số đo độ cao vách hồ: vách khoảng 20–50 m, đồi xếp lớp, vết nứt nóng đỏ, viền dung nham sát bờ, mảng sương và đá là mô phỏng. Bờ hồ chi tiết dưới 1 km cũng là mô phỏng
- Mép hồ (`bang.js`, `models/loki.bin`, `loki-*.webp`): gờ dung nham nguội, tấm vỏ vênh và nón phun nhỏ tự dựng bằng Blender 4.5, phỏng theo hồ dung nham trên Trái Đất. Chưa có ảnh nào chụp gần Loki, nên hình dáng, số lượng, chỗ đặt và ánh đỏ hắt lên vách đều là mô phỏng. Ngoài đời không thể đi trên mặt hồ như trong này

## Europa

- Vùng băng vỡ Conamara (8,895° N 85,732° Đ): ảnh ghép Galileo SSI đã gắn tọa độ của USGS Astrogeology, bộ 12ESCHAOS_01 (9 m) và E6ESBRTPLN01 (53 m). Ảnh sáng tối (`textures/conamara-near.jpg`, `conamara-far.jpg`) đã giảm bóng nắng có sẵn
- Độ cao (`textures/conamara.bin`): tự tính từ độ sáng của sườn dốc, giả sử nắng chiếu từ hướng đông, cao khoảng 18° (ảnh gần) và 16° (ảnh xa). Đây là ước tính, không phải số đo; vách cạnh chỗ đứng ra khoảng 60 m
- Phía nam cách chỗ đứng hơn khoảng 10 km không có ảnh 53 m nên lấy đối xứng từ phần có ảnh. Băng vỡ dưới 10 m, mảnh băng, màu vệt nâu đỏ và băng xanh trên vách là mô phỏng, phỏng theo PIA01177, PIA01181, PIA26446
- Tảng băng (`models/bang.bin`, `bang-*.webp`), dùng chung cho Europa, Enceladus và Sao Diêm Vương: 8 mẫu, mỗi mẫu 3 mức chi tiết, tự dựng bằng Blender 4.5. Hình dáng, cỡ, mật độ, độ trong và lớp sương phủ là mô phỏng, chưa có ảnh nào chụp gần băng ở ba nơi này

## Ganymede

- Chỗ đứng ở 15,66° Nam, 50,24° Đông, đáy một rãnh trong vùng Harpagia Sulcus, nơi tàu Galileo bay sát ngày 20/5/2000 (chuyến G28). NASA giới thiệu vùng này ở [PIA02581](https://science.nasa.gov/photojournal/not-so-smooth-bright-terrain-of-harpagia-sulcus/) và ghi đây là ảnh nét nhất từng chụp Ganymede
- Sao Mộc luôn đứng gần yên một chỗ, vì Ganymede quay một vòng quanh mình vừa bằng một vòng quanh Sao Mộc. Theo chương trình, trong một ngày Ganymede nó cao 37,6–38,2°, ở hướng tây, hơi chếch về bắc, và rộng 7,7°, hơn 14 lần Mặt Trăng nhìn từ Trái Đất
- Ảnh gần: khung C0552443500, 513, 526 và 539 của máy ảnh SSI (loạt 28GSSMOOTH01), khoảng 16 m mỗi điểm ảnh. Vùng xa: khung C0552445100 và 113 (loạt 28GSSMOOTH02), 116 m mỗi điểm ảnh. Tải từ [kho PDS](https://opus.pds-rings.seti.org) (bộ GO_0023)
- Độ cao (`textures/harpagia.bin`) là kết quả tự đo. Khung lớn đo từ hai góc chụp: ảnh gần nhìn từ phía đông, ảnh rộng nhìn từ phía tây, nên điểm cao bị đẩy về hai phía ngược nhau. Phần nhỏ hơn tính từ sáng tối và bóng nắng, lúc chụp Mặt Trời cao 23,8°. Hai cách lệch nhau thường khoảng 35 m, một phần mười số chỗ lệch hơn 95 m
- Vách phía tây chỗ đứng cao hơn đáy rãnh khoảng 400–460 m, dốc nhất khoảng 27° tính từ chỗ đứng lên đỉnh. Đây là chỗ dốc hơn hẳn phần còn lại: trong ảnh gần, chênh cao trong mỗi ô 1 km có trung vị khoảng 140 m. NASA nêu mức khoảng 200 m cho vùng sáng kế bên, ở [PIA02579](https://science.nasa.gov/photojournal/bright-dark-boundary-and-topographical-model/)
- Vị trí tuyệt đối có thể sai tới khoảng 9 km: hai loạt ảnh lệch nhau chừng đó khi đặt theo tọa độ ghi trong file. Chỗ đứng lấy theo loạt ảnh gần
- Khoảng 4,5% diện tích ảnh gần nằm trong bóng lúc chụp, gồm mặt vách cạnh chỗ đứng. Độ dốc và hình dáng mặt vách ở đó là mô phỏng, chỉ đỉnh vách và mép bóng là đo được
- Mô phỏng: rãnh lở trên vách, gồ ghề dưới 30 m, hố nhỏ, chỗ nào lộ băng và chỗ nào phủ bụi, sương giá ở mặt quay về nam, vết nứt trên băng (`harpagia-nut.jpg`), màu đất. Ngoài khung ảnh rộng thì các rãnh được kéo dài theo hướng có sẵn, ra tới 97 km
- Chồng phiến băng cao khoảng 35 m và tám mẫu phiến nhỏ (`models/gany.bin`, `gany-*.webp`) tự dựng bằng Blender 4.5, rải 330 phiến dưới chân dốc. Ảnh không đủ nét để thấy tảng nào cỡ này, nên chỗ đặt, cỡ và hình dạng đều là mô phỏng
- Góc núi che nắng (`harpagia-hz.webp`) tính sẵn từ địa hình theo 32 hướng

## Dione

- Chỗ đứng ở 9,18° Nam, 82,16° Tây, đáy hẻm Petelia Fossae, một dải hẻm đứt gãy dài khoảng 225 km ([USGS](https://planetarynames.wr.usgs.gov)). Hẻm nằm ở nửa phía trước của Dione. Các vệt vách băng sáng nổi tiếng nằm ở nửa phía sau, xem [PIA06162](https://www.jpl.nasa.gov/images/pia06162-diones-surprise/)
- Sao Thổ luôn đứng gần yên một chỗ ở phía đông, cao 8,1–8,6° và rộng 18,4°, hơn 35 lần Mặt Trăng nhìn từ Trái Đất. Dione bay gần đúng trong mặt phẳng vành nên vành chỉ còn một vệt mảnh, dựng gần thẳng đứng vì chỗ này nằm gần xích đạo
- Hướng quay: điểm ngay dưới Sao Thổ ở kinh độ 0,74° Tây, trung bình của 848 giá trị năm 2025–2027 lấy từ [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/). Kinh độ trong ảnh và trong chương trình cùng theo hệ này
- Ảnh: khung W1649311339 (7/4/2010, máy ảnh góc rộng của Cassini, 51–73 m mỗi điểm quanh chỗ đáp, Mặt Trời cao 19,5° ở phía đông), N1649311339 chụp cùng lúc (máy ảnh góc hẹp, 10–15 m, chỉ phủ cao nguyên cách 5–14 km về phía tây) và N1711604864 (28/3/2012, 265 m mỗi điểm, nắng từ phía tây). Khung rộng phủ kín trong vòng 20 km quanh chỗ đáp, 87% trong 30 km, 33% trong 60 km; phần còn lại theo khung 265 m. Tải từ [kho PDS](https://pds-rings.seti.org)
- Vị trí máy ảnh lấy từ JPL Horizons và nhãn ảnh, tọa độ góc ảnh tính lại lệch 0,02–0,03° so với nhãn, tức 200–300 m
- Độ cao (`textures/petelia.bin`) là kết quả tự đo từ sáng tối và bóng nắng, dáng lớn hơn khoảng 6 km thì đo từ chỗ lệch nhau giữa hai góc chụp năm 2010 và 2012. Hai bản dựng riêng từ hai ảnh có nắng ngược phía nhau khớp nhau với hệ số tương quan 0,83: hẻm sâu khoảng 600–680 m theo ảnh 2010 và khoảng 520 m theo ảnh 2012. Bản dùng trong trang ghép cả hai
- Vách phía đông nhìn từ chỗ đứng cao khoảng 600–850 m so với đáy trước mặt, mép vách cách 3–5 km. Mặt vách nằm trong bóng trên ảnh 2010 và chỉ có ảnh 265 m chụp lúc có nắng, nên chỉ mép trên, chân vách và độ dốc chung (khoảng 28°) là đo được. Dải băng dốc phía trên và sườn lở thoải phía dưới được dựng thêm, giữ nguyên chiều cao và bề ngang. Tính chung, khoảng 15% diện tích trong vòng 3 km quanh chỗ đứng nằm trong bóng lúc chụp
- Mô phỏng: khối băng nứt trên vách, vệt trượt, gồ ghề và mọi chi tiết dưới 100 m, hố nhỏ, độ sáng của băng mới lộ, màu đất. Vết nứt dùng lại ảnh `harpagia-nut.jpg`. Ngoài khung ảnh, quá khoảng 60 km, địa hình là mặt phẳng cong theo Dione
- Khối băng gãy khúc cao khoảng 25 m và tám mẫu tảng nhỏ (`models/dion.bin`, `dion-*.webp`) tự dựng bằng Blender 4.5, rải 520 tảng quanh chỗ đáp và dọc chân vách. Ảnh không đủ nét để thấy tảng nào cỡ này, nên chỗ đặt, cỡ và hình dạng đều là mô phỏng
- Góc núi che nắng (`petelia-hz.webp`) tính sẵn từ địa hình theo 32 hướng

## Rhea, Tethys, Iapetus

Cách làm chung cho ba nơi:

- Ảnh gốc của máy ảnh ISS trên tàu Cassini, đã hiệu chỉnh độ sáng, tải từ [kho PDS](https://opus.pds-rings.seti.org). Hướng máy ảnh và vị trí tàu lấy từ bảng chỉ mục của kho, riêng Tethys lấy vị trí tàu từ [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/)
- Tọa độ chỗ đứng tính từ ảnh. Bản đồ toàn cầu của USGS đặt cùng địa hình lệch đi: Rhea khoảng 15 km về phía nam, Tethys khoảng 20 km về phía tây, Iapetus khoảng 4 km. Chưa rõ bên nào đúng hơn. Lệch chừng đó thì vị trí Sao Thổ trên trời đổi chưa tới 3°
- Độ cao là kết quả tự đo từ ảnh, chưa đối chiếu với số đo độ cao nào khác
- Ở Rhea và Tethys, hố và gờ rộng dưới khoảng 500 m được nhân độ nổi lên 1,6 và 1,5 lần để bù phần ảnh làm dịu; từ 2 km trở lên gần như giữ nguyên
- Mô phỏng: vệt lở, bậc băng nứt trên vách, gò thấp cao vài mét tới hơn chục mét, hố nhỏ, sương và bụi trên băng, màu đất. Hố rải thêm rộng tới 1,3 km ở xa; trong ô rộng 8 km trước mặt chỗ đứng thì rộng nhất 180 m ở Rhea, 420 m ở Tethys, 1,1 km ở Iapetus. Vết nứt dùng lại ảnh `harpagia-nut.jpg`. Quá khoảng 60 km địa hình là mặt phẳng cong theo vệ tinh
- Mỗi nơi có một khối băng lớn và tám mẫu tảng nhỏ (`models/rhea*`, `tethys*`, `iapetus*`), tự dựng bằng Blender 4.5, rải 520 tảng quanh chỗ đáp và dọc chân vách. Ảnh không đủ nét để thấy tảng nào cỡ này, nên chỗ đặt, cỡ và hình dạng đều là mô phỏng. Khối lớn ở Rhea cao khoảng 39 m, nứt đôi; ở Tethys khoảng 25 m, bị đập lõm một bên; ở Iapetus khoảng 33 m, chân bị khoét
- Hướng quay: điểm ngay dưới Sao Thổ ở kinh độ 2,79° Tây trên Rhea, 0,76° Tây trên Tethys, 2,70° Tây trên Iapetus, mỗi số là trung bình của 848 giá trị năm 2025–2027 từ JPL Horizons
- Góc núi che nắng (`*-hz.webp`) tính sẵn từ địa hình theo 32 hướng

Rhea:

- Chỗ đứng ở 4,59° Bắc, 55,10° Tây, trong hố va chạm Xowalaci rộng 60 km ([USGS](https://planetarynames.wr.usgs.gov)), sát chân vách đông bắc
- Sao Thổ luôn đứng gần yên một chỗ ở phía đông, cao 37,4–37,6° và rộng khoảng 13,1°, tức 25 lần Mặt Trăng nhìn từ Trái Đất. Rhea bay gần đúng trong mặt phẳng vành nên vành chỉ còn một vệt mảnh
- Ảnh chụp ngày 30/8/2007: N1567129584 (máy ảnh góc hẹp, 38–39 m mỗi điểm) phủ kín trong vòng 10 km quanh chỗ đứng, 74% trong 20 km; W1567129584 chụp cùng lúc (góc rộng, 382–385 m) phủ kín trong 60 km; W1567128492 chụp trước đó 18 phút từ góc khác. Lúc chụp Mặt Trời cao khoảng 15° ở phía tây, hơi chếch nam
- Độ cao (`textures/xowalaci.bin`): dáng lớn đo từ hai ảnh góc rộng, 9.297 trong 9.300 ô khớp được, hệ số tương quan chung 0,84. Phần nhỏ hơn tính từ sáng tối và bóng nắng
- Nhìn từ chỗ đứng, mép vách cao hơn khoảng 3.330 m ở hướng 70°, cách 7,8 km, và 4.630 m ở hướng 60°, cách 9,7 km. Khoảng 5% diện tích trong vòng 5 km nằm trong bóng lúc chụp, chỗ đó dựng lại

Tethys:

- Chỗ đứng ở 43,92° Nam, 54,99° Tây, đáy một hẻm chưa có tên trong [bảng tên của USGS](https://planetarynames.wr.usgs.gov). Hẻm lớn Ithaca Chasma nằm xa hơn về phía đông
- Sao Thổ ở phía đông bắc, cao 24,8° và rộng 23,6°, khoảng 44 lần Mặt Trăng nhìn từ Trái Đất, vành gần đúng cạnh
- Ảnh chụp ngày 24/9/2005: W1506222533 (góc rộng, 208–213 m mỗi điểm) phủ kín trong vòng 40 km; N1506222533 chụp cùng lúc (góc hẹp, 21 m) chỉ phủ một mảnh từ mép trên sườn phía đông trở ra, cách chỗ đứng 4–5 km. Vì vậy chỗ đứng và hai sườn chỉ có ảnh 210 m. Lúc chụp Mặt Trời cao khoảng 45° ở phía đông, hơi chếch bắc
- Độ cao (`textures/hemnam.bin`) chỉ tính từ sáng tối và bóng nắng, không có cặp ảnh hai góc đủ nét, nên kém chắc hơn Rhea. Sườn đông cao hơn chỗ đứng khoảng 1.400–1.500 m ở cách 4,4 km, sườn tây khoảng 930–1.220 m ở cách 2,8–3,9 km

Iapetus:

- Chỗ đứng ở 6,17° Bắc, 298,97° Tây (61,03° Đông), đáy hố va chạm Samson rộng 33 km ([USGS](https://planetarynames.wr.usgs.gov)), trong vùng chuyển tiếp giữa nửa đen và nửa trắng
- Sao Thổ ở phía tây, cao 23–29° và rộng khoảng 1,9°, gần 4 lần Mặt Trăng nhìn từ Trái Đất. Quỹ đạo Iapetus nghiêng so với mặt phẳng vành nên từ đây thấy vành mở ra. Một ngày dài khoảng 80 ngày Trái Đất
- Ảnh chụp ngày 10/9/2007: N1568137291 (142–257 m mỗi điểm quanh chỗ đứng) và N1568159640 chụp sau đó hơn 6 giờ (455–717 m). Lúc chụp Mặt Trời chỉ cao khoảng 11° ở phía đông nên vách và một phần đáy phía đông nằm trong bóng
- Độ cao (`textures/samson.bin`): khung hố dựng theo mép vách đọc từ ảnh, chiều sâu theo bóng nắng và hai góc chụp. Hai góc chỉ lệch nhau khoảng 6° nên chiều cao kém chắc hơn Rhea. Vách tây nam trước mặt cao khoảng 2.330–2.500 m, mép cách 5,5–7,3 km. Vách và phần đáy phía đông, chiều cao cụm đỉnh giữa hố là mô phỏng
- Mảng đen trắng lấy theo ảnh. Ranh giới giữa hai màu được làm rách thêm trong phạm vi vài trăm mét, vì ảnh không đủ nét để thấy

## Mimas

- Chỗ đứng ở 11,69° Bắc, 96,50° Tây, trên mép đông bắc hố Herschel ([USGS](https://planetarynames.wr.usgs.gov)), rộng gần 140 km. Chỗ thứ hai cách đó 2 km, trên sườn trong, nhìn ra ngọn núi giữa hố cách khoảng 67 km
- Ảnh máy ảnh góc hẹp của Cassini chụp ngày 13/2/2010, tải từ [kho PDS](https://opus.pds-rings.seti.org): N1644778567 (117–134 m mỗi điểm quanh chỗ đứng) và N1644780986 chụp sau đó 40 phút từ góc khác (191–218 m). Lúc chụp Mặt Trời cao 47–58° ở phía tây. Nhãn ảnh dùng kinh tuyến cũ, lệch 4,00°; tọa độ ở đây theo hệ hiện hành. Mimas được tính là khối bầu dục 207,8 × 196,7 × 190,6 km
- Độ cao (`textures/herschel.bin`): dáng lớn đo từ hai góc chụp, 8.270 trong 9.844 ô khớp được; phần nhỏ hơn tính từ sáng tối và bóng nắng. Đáy hố thấp hơn mép khoảng 10–11 km. Hố và gờ rộng dưới khoảng 500 m được nhân độ nổi lên 1,5 lần để bù phần ảnh làm dịu. Kết quả là tự đo, chưa đối chiếu với số đo nào khác
- Nửa hố phía xa nằm ngoài vùng đo, dựng lại theo mặt cắt của nửa phía gần. Ngọn núi giữa hố cao khoảng 6 km so với đáy, đỉnh và sườn sau của nó cũng là dựng lại
- Sao Thổ ở phía đông, rộng 37–39°, khoảng 73 lần Mặt Trăng nhìn từ Trái Đất. Tâm Sao Thổ thấp hơn đường ngang tầm mắt 7–12°, nên chỉ khoảng một phần ba đĩa nhô lên khỏi chân trời. Vành nhìn gần đúng cạnh
- Hướng quay: điểm ngay dưới Sao Thổ ở kinh độ 2,95° Đông, theo [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/) vào năm tàu chụp ảnh. Mô hình quay trong Horizons trôi dần theo năm nên không dùng số của năm 2026
- Mô phỏng: vệt lở, bậc băng trên vách, hố nhỏ, sương và bụi trên băng, màu đất, mọi chi tiết dưới 250 m. Hố rải thêm rộng tới khoảng 340 m ở chỗ có ảnh nét, ngoài đó tới 1,3 km. Vết nứt dùng lại ảnh `harpagia-nut.jpg`
- Khối băng ba ngọn cao khoảng 41 m và tám mẫu tảng nhỏ (`models/mimas.bin`, `mimas-*.webp`) tự dựng bằng Blender 4.5, rải 520 tảng. Ảnh không đủ nét để thấy tảng nào cỡ này, nên chỗ đặt, cỡ và hình dạng đều là mô phỏng

## Callisto

Rừng tháp băng:

- Chỗ đứng ở 13,10° Bắc, 116,85° Tây, phía nam bồn va chạm Asgard, nơi tàu Galileo bay sát ngày 25/5/2001 (chuyến C30). NASA giới thiệu vùng này ở [PIA03455](https://science.nasa.gov/photojournal/callisto-close-up-with-jagged-hills/) và [bài báo của JPL](https://www.jpl.nasa.gov/news/galileos-flyby-reveals-callistos-bizarre-landscape/): tháp cao khoảng 80–100 m, có thể là vật chất văng ra từ một vụ va chạm lớn hàng tỷ năm trước, băng mòn dần còn bụi sẫm trượt xuống chỗ thấp. Đó là cách giải thích của nhóm Galileo, chưa ai kiểm chứng tận nơi
- Ảnh gốc: khung C0605145213 và C0605145214 của máy ảnh SSI, tải từ [kho PDS](https://opus.pds-rings.seti.org) (bộ GO_0023), chụp cách 764 km, 7,76 m mỗi điểm ảnh. Lúc chụp Mặt Trời chỉ cao 9,7° nên bóng dài và dễ đo
- Vị trí tháp (`textures/thapbang.bin`): 702 tháp đo từ ảnh trên. Chiều cao tính từ chiều dài bóng thấy được, bề rộng bắc–nam đo thẳng trên ảnh. Trung vị 62 m, 261 tháp từ 80 m trở lên. Khoảng ba phần mười số tháp đo ra cao hơn 90 m, có tháp tới 212 m; phần lớn có lẽ do bóng các tháp chồng lên nhau, nên phần trên 85 m được nén lại, cao nhất còn 104 m, cho khớp với mức 80–100 m NASA nêu. Vì vậy chiều cao các tháp cao chỉ là ước lượng
- Khung ảnh phủ quanh chỗ đứng khoảng 1,6–2,2 km về phía bắc, 4 km về phía nam và tây, 12 km về phía đông. Ngoài khung rải thêm 4.347 tháp ngẫu nhiên cùng cỡ, ra tới 14,5 km. Trong vòng 1,5 km quanh chỗ đứng chỉ có một tháp nhỏ là rải thêm, nằm ở chỗ ảnh bị hụt
- Hình dáng tháp (`models/thap.bin`, `thap-*.webp`): chín mẫu tự dựng bằng Blender 4.5, mỗi mẫu năm mức chi tiết. Ảnh không đủ nét để thấy hình dáng từng tháp, nên gờ, rãnh, vách nứt, bề rộng đông–tây, bụi ở chân và băng vỡ đều là mô phỏng
- Mặt đất: gò và hố nông gần chỗ đứng (cao thấp không quá 3,8 m) suy từ sáng tối trong ảnh nên chỉ gần đúng; hố nhỏ, sỏi và màu đất là mô phỏng. Không có số đo độ cao nào khác cho vùng này
- Bóng của tháp (`callisto.js`): ba ảnh độ sâu nhìn từ phía Mặt Trời, phủ 900 m, 4,2 km và 15 km quanh người
- Sao Mộc luôn nằm dưới chân trời khoảng 26° ở chỗ này nên không thấy được. Muốn thấy thì sang vách Valhalla

Vách Valhalla:

- Chỗ đứng ở 37,57° Bắc, 34,32° Tây, trên mép một vách đứt gãy ở vòng ngoài Valhalla. NASA giới thiệu đúng vách này ở [PIA00561](https://science.nasa.gov/photojournal/callisto-scarp-mosaic/): các vòng đứt gãy của Valhalla rộng khoảng 4.000 km, được cho là dấu vết một vụ va chạm lớn thời Callisto còn trẻ
- Sao Mộc luôn đứng gần yên một chỗ, vì Callisto quay một vòng quanh mình vừa bằng một vòng quanh Sao Mộc. Theo chương trình, trong một ngày Callisto nó cao 40,4–41,3°, ở hướng đông nam và rộng 4,3°, khoảng 8 lần Mặt Trăng nhìn từ Trái Đất
- Ảnh gần: khung C0368317753, 754, 756, 757, 760 và 761 của máy ảnh SSI (loạt C3CSVALPLN01), chụp ngày 4/11/1996, tải từ [kho PDS](https://opus.pds-rings.seti.org). Tàu nhìn chếch nên mỗi điểm ảnh phủ khoảng 46 × 90 m mặt đất
- Độ cao (`textures/valhalla.bin`): lúc chụp Mặt Trời chỉ cao 6,95° nên vách đổ bóng dài 4–8 km. Chiều cao vách tính từ chiều dài bóng, chỗ có nắng tính từ độ sáng của sườn dốc. Trong vòng 1 km quanh chỗ đứng, vách cao khoảng 500–1.000 m, trung vị 710 m. Đây là kết quả tự đo, chưa so được với số đo nào khác
- Sườn vách và phần lớn đáy vực nằm trong bóng lúc chụp nên không ai thấy: độ dốc sườn, rãnh lở và đáy vực là mô phỏng. Các đỉnh núi nhô khỏi bóng ở giữa vực là có thật
- Vùng xa ngoài ảnh gần, tới khoảng 97 km: khung C0401510413 và C0401510414 (loạt C9CSVALHAL01), chụp ngày 25/6/1997, 619 m mỗi điểm ảnh; độ cao chỉ suy từ sáng tối
- Gò băng: 4.808 gò đặt theo các chấm sáng nhô cao trong ảnh gần, thêm 700 gò ở xa theo ảnh rộng. Trung vị 46 m, cao nhất 187 m, tính từ ảnh nên chỉ gần đúng. Hình dáng dùng lại chín mẫu tháp băng ở trên, thêm độ nghiêng, nên là mô phỏng
- Chi tiết dưới 40 m, băng vỡ, hố nhỏ, sỏi và màu đất là mô phỏng

## Enceladus

- Khe nứt Damascus Sulcus (80,036° Nam, 49,096° Đ): địa hình gần từ ảnh PIA11113 (NASA/JPL/Space Science Institute, khoảng 26 m mỗi điểm), tự khớp tọa độ vào ảnh ghép cực nam Cassini ISS 100 m của USGS Astrogeology (tương quan 0,72); chỗ thiếu và vùng xa dùng ảnh ghép 100 m
- Độ cao (`textures/damascus.bin`): chi tiết tự tính từ độ sáng của sườn dốc, giả sử một hướng nắng; dáng lớn (trên khoảng 4 km) từ bản đồ độ cao 200 m của Schenk và McKinnon (2024, doi:10.1016/j.icarus.2023.115827). Độ sâu rãnh được chỉnh về cỡ NASA công bố: rãnh sâu 200–250 m, sống băng cao 100–150 m
- Tia hơi nước và hạt băng: có thật dọc các khe nứt cực nam; số tia, vị trí từng tia, độ sáng và chuyển động là mô phỏng. Gợn tuyết, tảng băng và màu xanh nhạt trong khe là mô phỏng, phỏng theo ảnh Cassini
- Miệng khe phun (`bang.js`, `models/khe.bin`, `khe-*.webp`): đặt ở đáy khe theo bản đồ độ cao trên, vách băng và gờ sương tự dựng bằng Blender 4.5. Ảnh Cassini không đủ nét để thấy miệng khe, nên bề rộng khoảng 7 m, sâu 15 m, dài 170 m, hình vách, băng vỡ và hạt băng bay lên là mô phỏng

## Titan

- Mặt đất Titan, nơi tàu Huygens đáp (10,573° N 167,665° Đ): dải sáng tối (`textures/huygens.jpg`) từ ảnh ghép PIA06439 lúc tàu hạ xuống (3,4 m mỗi điểm, đã xóa các chấm đánh dấu đường bay); màu trời, đất và đá cuội so với ảnh PIA07232, PIA08115 (ESA/NASA/JPL/Đại học Arizona). Độ cao (`textures/huygens.bin`) là ước tính từ độ sáng, đồi phía xa, vị trí đá và hình tàu là mô phỏng. Đá cuội (`models/cuoi.bin`, `cuoi-*.webp`) tự dựng bằng Blender 4.5
- Cồn cát Titan (Fensal): chạy dài song song, sẫm màu, khe giữa sáng hơn theo mô tả từ radar tàu Cassini (NASA/ESA); chiều cao khoảng 100 m và khoảng cách 2,6 km là ước chừng, hình dạng là mô phỏng

## Sao Diêm Vương

- Địa hình và ảnh Sao Diêm Vương (`textures/pluto.bin`, `pluto.jpg`): bản đồ độ cao và ảnh New Horizons 300 m (tháng 7/2017), USGS Astrogeology; đã lọc nhiễu độ cao và giảm bóng nắng có sẵn trong ảnh. Màu theo ảnh màu tự nhiên NASA công bố tháng 7/2018 (True Colors of Pluto). Hố và gợn băng bay hơi phỏng theo PIA20198, PIA20726; kích thước, vị trí từng gợn, vách núi dưới 300 m và các mảnh băng là mô phỏng

## Charon

- Hình dáng hai hẻm (`textures/mandjet.bin`, `serenity.bin`): bản đồ độ cao toàn cầu 300 m [Charon_NewHorizons_Global_DEM_300m_Jul2017](https://planetarymaps.usgs.gov/mosaic/Charon_NewHorizons_Global_DEM_300m_Jul2017_16bit.tif) của USGS Astrogeology. Mảng sáng tối lấy từ [ảnh ghép 300 m](https://planetarymaps.usgs.gov/mosaic/Charon_NewHorizons_Global_Mosaic_300m_Jul2017_8bit.tif) cùng nguồn, đã giảm bóng nắng có sẵn
- Chỗ đứng Mandjet ở 6,47° Bắc, 61,90° Tây; Serenity ở 17,64° Bắc, 10,16° Đông. Theo bản đồ trên, chỗ cao nhất ở phía nam mỗi chỗ đứng cao hơn khoảng 6,4 km; từ chỗ đứng chỉ thấy phần dưới, cao hơn 3 km ở Mandjet và khoảng 4 km ở Serenity. [Mandjet](https://planetarynames.wr.usgs.gov/Feature/15733) là tên chính thức, Serenity là tên nhóm New Horizons tạm đặt
- Phần tự thêm: sống núi và rãnh lở trên vách (mô phỏng hạt trượt theo sườn dốc), bậc đá, gò, hố nhỏ. Trên vách, phần này làm độ cao lệch so với bản đồ gốc trung bình khoảng 80 m ở Mandjet và 110 m ở Serenity, chỗ nhiều nhất hơn 400 m; ở nền thoải lệch khoảng 35 m
- Hố nhỏ rải thưa vì New Horizons thấy Charon có ít hố dưới 13 km (Singer và cộng sự 2019, [Science 363, 955](https://arxiv.org/abs/1902.10795))
- Tảng băng (`bang.js`, `models/charon.bin`, `charon-*.webp`): tảng lớn cao khoảng 39 m và tám mẫu nhỏ, tự dựng bằng Blender 4.5. Đặt ở đây vì New Horizons thấy năm vụ lở lớn trong hẻm Serenity (Beddingfield và cộng sự 2020, [Icarus 335, 113383](https://ui.adsabs.harvard.edu/abs/2020Icar..33513383B)); ảnh không đủ nét để thấy tảng nào cỡ này, nên chỗ đặt, cỡ và hình dạng đều là mô phỏng
- Hẻm nứt ra do đại dương ngầm đông lại là giả thuyết [NASA nêu](https://science.nasa.gov/photojournal/plutos-hulk-like-moon-charon-a-possible-ancient-ocean/), vẫn còn [ý kiến khác](https://arxiv.org/abs/1603.00875)
- Góc núi che nắng (`*-hz.webp`) tính sẵn từ địa hình theo 32 hướng

## Triton

- Ảnh gốc: ảnh ghép màu toàn cầu Voyager 2, 600 m mỗi điểm (PIA18668) và ảnh ghép chiếu trực giao của Voyager 2, USGS Astrogeology
- Cột phun Mahilani: tọa độ (50,5° Nam, 359,5° Đ) theo danh mục địa danh IAU/USGS; cao khoảng 8 km, vệt khói dài hơn 100 km về phía tây theo ảnh Voyager 2 năm 1989. Chưa rõ nay còn hoạt động không. Mảng sáng tối trên mặt đất (`textures/mahilani.jpg`) theo ảnh; độ cao mặt đất, dáng và chuyển động của khói là mô phỏng
- Địa hình vỏ dưa vùng Bubembe (26,788° Bắc, 325,457° Đ): độ cao (`textures/bubembe.bin`) tự tính từ độ sáng của sườn dốc, nên chỉ gần đúng. Kết quả chênh khoảng ±700 m, trong khoảng ±1 km mà Schenk và cộng sự (2021, doi:10.3390/rs13173476) công bố
- Miệng cột phun (`bang.js`, `models/triton.bin`, `triton-*.webp`): tự dựng bằng Blender 4.5 theo giả thuyết nắng xuyên qua lớp băng nitơ trong, làm nitơ bên dưới bay hơi rồi phá vỡ mặt băng. Ảnh Voyager 2 không đủ nét để thấy miệng cột phun, nên hố rộng khoảng 34 m, sâu khoảng 20 m, vách xếp lớp, rãnh tỏa tia, tấm băng vỡ và lượng bụi đều là mô phỏng. Bụi rải về phía tây theo hướng vệt khói trong ảnh
- Vệt bụi, sương nitơ, gợn đất, tảng băng và màu chi tiết là mô phỏng

## Miranda

- Ảnh gốc: tám ảnh cận cảnh C2684608–C2684629 của Voyager 2, chụp 24/1/1986, 280–390 m mỗi điểm, bản đã hiệu chuẩn và nắn hình của NASA PDS (Ring-Moon Systems Node, tập VGISS_7206). Vị trí tàu và Mặt Trời lấy từ OPUS; hướng máy khớp với ảnh ghép toàn cầu của USGS (NASA 3D Resources)
- Vách Verona Rupes chỉ có trong một ảnh (C2684617), chụp xiên khoảng 65–75°. Chiều cao tính từ độ lệch giữa mép vách và chân vách theo hướng nhìn: khoảng 9–11 km, dốc trung bình khoảng 48–51°. Các nguồn khác đưa ra từ 5 tới 20 km. Đường mép vách (bảng `VR` trong `heightFn`) đọc từ ảnh này
- Độ cao khối đất phía tây đo bằng ảnh nổi từ hai ảnh C2684617 và C2684629 tại 41 điểm: phần lớn cao hơn mặt ellipsoid 1,5–4 km. Mép vách lấy +5 km, thềm phía đông −5 km là ước lượng, nên vị trí theo hướng bắc nam có thể lệch vài km
- Chỗ đứng 3,25° Nam, 343,4° Đông nằm ở mỏm bắc của vách, sát rìa bóng tối lúc Voyager chụp. Chọn ở đây vì cuối năm 2026 Mặt Trời ở khoảng 78° Bắc, phía nam vĩ tuyến 12° Nam không có nắng. Đoạn vách phía bắc chỗ đứng không có ảnh
- Mặt đất cong theo bán kính 235,8 km. Độ cao Mặt Trời và bóng núi ở xa tính riêng cho từng chỗ (`horizonMap`), chỉ xét hướng bắc ±10° vì nắng những năm này chỉ tới từ đó
- Rãnh trên vách phỏng theo các vệt chạy dọc thấy trong ảnh Voyager 2. Rãnh, dãy khối nghiêng ở thềm phía đông, hố, đá, bậc gãy dưới chân vách (`models/verona.bin`, `verona-*.webp`, tự dựng bằng Blender 4.5) là mô phỏng

## Titania

- Ảnh gốc: C2684313 của Voyager 2, chụp 24/1/1986, khoảng 2,9 km mỗi điểm, bản đã hiệu chuẩn và nắn hình của NASA PDS (Ring-Moon Systems Node, tập VGISS_7206). Hướng chụp và hướng nắng lấy từ JPL Horizons; vị trí khớp theo ảnh ghép toàn cầu của USGS/Tammy Becker và JPL/Caltech (NASA 3D Resources), so lại với tọa độ Gertrude và Ursula trong danh mục địa danh IAU/USGS
- Độ cao (`textures/gertrude.bin`, `messina.bin`) tự tính từ độ sáng của sườn dốc, coi mặt đất sáng đều, nên chỉ gần đúng. Vách Messina cao khoảng 3–4 km, nằm trong mức tới 6 km mà Beddingfield và cộng sự (2023, doi:10.3847/PSJ/ad0367) nhắc tới. Ở Gertrude, Mặt Trời lúc chụp sát chân trời nên kém chắc hơn; phần phía bắc hai chỗ đứng nằm trong bóng tối lúc chụp, không có dữ liệu
- Vách băng ở hẻm Messina (`bang.js`, `models/nut.bin`, `nut-*.webp`): tự dựng bằng Blender 4.5. Bản đồ 2,9 km mỗi điểm không cho thấy vách nào ở cỡ này, nên các bậc đứt gãy cao 34–100 m, cách nhau khoảng 820 m quanh chỗ đứng đều là mô phỏng, phỏng theo cách các hẻm nứt khác sụt thành bậc. Màu băng lẫn bụi xám và chỗ băng sáng ở vách theo ảnh Voyager 2; hình dạng cột băng và tảng lở là mô phỏng. Chỗ đứng chọn ở sườn đông nam vì mùa này nắng chỉ tới từ phía bắc, thấp dưới 10°
- Hai chỗ đứng gần xích đạo vì vào năm 2026 Mặt Trời ở khoảng 74° Bắc, phía nam vĩ tuyến 16° Nam không có nắng
- Hố nhỏ, gờ vách, đá, mảng sáng trên vách và màu chi tiết là mô phỏng

## Ariel, Umbriel, Oberon, Proteus

Bốn vệ tinh này chỉ có Voyager 2 bay ngang một lần, ảnh nét nhất từ 1 tới 5 km mỗi điểm. Vì vậy phần thật là vị trí, bề rộng và chiều sâu gần đúng của các khe, hố lớn; mọi thứ nhìn rõ quanh chân đều là mô phỏng.

Cách làm chung:

- Ảnh gốc của Voyager 2, bản đã hiệu chuẩn và nắn hình trong [kho PDS](https://opus.pds-rings.seti.org) (tập VGISS_7206 và VGISS_8207). Vị trí tàu và hướng nắng lấy từ [JPL Horizons](https://ssd.jpl.nasa.gov/horizons/); hướng máy ảnh tự khớp theo mép đĩa và ảnh ghép toàn cầu của USGS (NASA 3D Resources). Proteus không có ảnh ghép nên khớp theo khối bầu dục 218 × 208 × 201 km
- Ba vệ tinh của Sao Thiên Vương: vào năm 2026 Mặt Trời ở khoảng 74° Bắc, còn lúc Voyager chụp thì ở 82° Nam. Chỗ đứng phải nằm sát xích đạo mới vừa có ảnh vừa có nắng. Vì vậy nắng ở đây luôn thấp và tới từ phía bắc: cao nhất 6° ở Ariel, 8° ở Umbriel, 15° ở Oberon
- Hành tinh mẹ luôn đứng gần yên một chỗ trên trời: Ariel thấy Sao Thiên Vương cao 13–14°, rộng 15,4°; Umbriel thấy nó sát chân trời, tâm thấp hơn đường ngang tầm mắt khoảng 4°, rộng 11°; Oberon cao 28°, rộng 5°; Proteus thấy Sao Hải Vương cao 42°, rộng 24°
- Mô phỏng: bậc và rãnh trên vách, vệt lở, sương và bụi, màu đất, độ gồ ghề của mặt đất, và các hố va chạm rải thêm quanh đó, rộng tới 13 km (Proteus tới 16 km). Vết nứt dùng lại ảnh `harpagia-nut.jpg`
- Mỗi nơi có một khối lớn cao 23–28 m và tám mẫu tảng nhỏ (`models/ariel*`, `umbriel*`, `oberon*`, `proteus*`), tự dựng bằng Blender 4.5, rải 520 tảng; tất cả là mô phỏng
- Trọng lực của Ariel, Umbriel, Oberon tính từ khối lượng theo Jacobson (2014) và bán kính. Khối lượng Proteus chưa đo được chính xác nên 0,07 m/s² là ước tính

Ariel:

- Chỗ đứng ở 9,58° Nam, 284,44° Đông, trên gờ giữa hai khe nứt chạy theo hướng bắc nam. Khe trước mặt rộng 8–9 km, chưa có tên trong [bảng tên của USGS](https://planetarynames.wr.usgs.gov)
- Ảnh: C2684533, C2684535, C2684537, C2684539, ngày 24/1/1986, 1,0 km mỗi điểm. Lúc chụp Mặt Trời ở đây chỉ cao 2° từ phía nam, ranh giới ngày đêm nằm cách khoảng 24 km về phía bắc
- Khe và gờ (`textures/ariel.bin`) đặt theo chỗ tối và chỗ sáng trong ảnh. Đáy khe nằm trọn trong bóng, muốn vậy khe phải sâu ít nhất khoảng 1,8 km, nên lấy khoảng 2 km. Cách chỗ đứng hơn 8 km về phía bắc, khe được kéo dài thêm theo hướng cũ rồi nhạt dần

Umbriel:

- Chỗ đứng ở 7,92° Nam, 266,94° Đông, trên mép tây hố Wunda, rộng 131 km (USGS)
- Ảnh: C2684006, ngày 24/1/1986, 4,4 km mỗi điểm. Wunda nằm sát mép đĩa nên bị nhìn rất xiên
- Vòng sáng trong lòng hố: khớp trên ảnh được bán kính 35–58 km, sáng gấp khoảng hai lần nền. Sori và cộng sự (2017, [A Wunda-full world?](https://experts.arizona.edu/en/publications/a-wunda-full-world-carbon-dioxide-ice-deposits-on-umbriel-and-oth-2/)) cho rằng đó là băng CO2 đọng lại
- Độ sâu hố (khoảng 5 km), ngọn núi giữa hố (cao khoảng 2,5 km) và từng mảng sương băng là mô phỏng (`textures/wunda.bin`)

Oberon:

- Chỗ đứng ở 0,71° Nam, 62,39° Đông, trong lòng một hố va chạm rộng khoảng 90 km, tâm ở khoảng 0,9° Nam, 65,5° Đông. Hố chưa có tên trong bảng của USGS
- Ảnh: C2683625, ngày 24/1/1986, 5,2 km mỗi điểm
- Độ sâu khoảng 4 km (`textures/oberon.bin`), tính từ bóng dài 20–27 km khi Mặt Trời cao 9–12°. Vách phía tây trước mặt cao hơn chỗ đứng khoảng 1.800 m; bậc vách và gò giữa hố là mô phỏng

Proteus:

- Chỗ đứng ở 24,65° Nam, 42,33° Tây, trên mép tây hố Pharos
- Ảnh: C1138920, ngày 25/8/1989, 1,1 km mỗi điểm, rất nhiễu. Tâm hố đo trên ảnh khớp với tọa độ đã công bố, khoảng 10° Nam, 8° Tây
- [Pharos](https://en.wikipedia.org/wiki/Pharos_(crater)) rộng 230–260 km và sâu 10–15 km theo số đã công bố; bản trong trang (`textures/pharos.bin`) sâu khoảng 11–12 km. Bậc vách và đáy hố là mô phỏng. Mặt đất cong theo bán kính 206 km, chưa tính phần méo của vệ tinh

## Hành tinh lùn Ceres

- Chỗ đứng: 19,485° Bắc, 239,178° Đông, trên mép đông bắc của gò phủ muối nằm ngay phía tây vòm Cerealia, trong hõm giữa hố Occator
- Ảnh gần: [ảnh ghép Cerealia Facula PIA21924](https://science.nasa.gov/photojournal/mosaic-of-cerealia-facula-in-occator-crater/) của tàu Dawn, NASA/JPL-Caltech/UCLA/MPS/DLR/IDA/PSI, 3,3 × 3,5 m mỗi điểm ảnh. Khoảng 14% diện tích trong ảnh ghép chỉ có ảnh 35 m: giữ phần sáng tối thô, vân nhỏ mượn của vùng nét bên cạnh
- Ảnh xa: ảnh ghép 35 m của tàu Dawn trên [Ceres Trek](https://trek.nasa.gov/ceres/), lấy ở mức 45 m mỗi điểm ảnh
- Độ cao: mô hình hình dạng ô 100 m của nhóm trọng lực JPL (`dawn_ceres_grv_m100_*`, [kho SPICE của NAIF](https://naif.jpl.nasa.gov/pub/naif/pds/data/dawn-m_a-spice-6-v1.0/dawnsp_1000/data/dsk/)). Mô hình này nhiễu ở vùng muối trắng nên độ cao của vòm và gò lấy thêm từ hai cặp ảnh nổi [PIA22866](https://images.nasa.gov/details/PIA22866) và [PIA22862](https://images.nasa.gov/details/PIA22862); dốc nhỏ hơn 100 m suy từ sáng tối và chiều dài bóng nắng trong ảnh ghép (nắng cao khoảng 55°)
- `textures/cerealia.bin`: ba lớp độ cao ô 2, 10 và 140 m; `cerealia-near.jpg` 3,2 m và `cerealia-far.jpg` 22 m mỗi điểm ảnh (hướng mặt đất và độ sáng); `cerealia-hz.webp`: góc núi che theo 32 hướng
- Tảng muối: 150 tảng đặt vào các đốm sáng nhỏ trong ảnh, cỡ chỉ ước chừng. Đá dưới chân vách và 90 tảng nhỏ quanh chỗ đứng là mô phỏng. Hình dạng dựng bằng Blender 4.5 (`models/ceres.bin`, `ceres-*.webp`)
- Vân nứt trên mặt muối nhìn gần mượn ảnh vân của Ganymede (`harpagia-nut.jpg`), là mô phỏng. Hố rộng 90–700 m ngoài tầm ảnh nét cũng là mô phỏng
- Quả cầu ở trang mở đầu và trên bản đồ (`textures/ceres.jpg`, `ceres-4k.jpg`): cũng ảnh ghép Ceres Trek đó, thu về 4096 × 2048 rồi cân lại độ sáng giữa xích đạo và hai cực. Từ 78° Bắc và 72° Nam trở về cực, lúc chụp gần như không có nắng nên lấp bằng vùng kề, là mô phỏng
- Tự quay: cực ở xích kinh 291,418°, xích vĩ 66,764°, một vòng 9,074 giờ, theo bảng của Hội Thiên văn Quốc tế. Trọng lực 0,284 m/s²

## Tiểu hành tinh Bennu

- Chỗ đứng: 55,95° Bắc, 41,8° Đông, giữa hố Hokioi rộng khoảng 20 m, đúng chỗ tay robot của tàu OSIRIS-REx chạm xuống ngày 20/10/2020 (điểm lấy mẫu Nightingale). "Lên" là hướng vuông góc với mặt hố trong vòng 9 m (44,5° Bắc, 47,8° Đông). Trọng lực thật cộng lực ly tâm kéo chếch khoảng 24° về phía nam so với hướng đó; trang bỏ qua phần chếch này
- Hình dáng: lưới của máy đo laser OLA, nhóm OSIRIS-REx Altimetry Working Group (Barnouin, Daly, Seabrook và cộng sự), trong [kho SPICE của NAIF](https://naif.jpl.nasa.gov/pub/naif/pds/pds4/orex/orex_spice/spice_kernels/dsk/). Trong vòng 25 m: `bennu_l_00050mm_alt_ptm_5595n04217_v021.bds`, ô 5 cm, 4,2 triệu mặt rút còn 800.000. Xa hơn: `bennu_g_00400mm_alt_ptm_0000n00000_v021.bds`, ô 40 cm, 17,9 triệu mặt cả tiểu hành tinh, giữ phần nhìn thấy được từ độ cao 45 m và rút còn 420.000 mặt. Lưới là lưới ba chiều nên gầm đá và vách dựng đứng cũng đúng hình
- Ảnh: bản đồ 5 cm mỗi điểm ảnh của cả Bennu, NASA/Goddard/University of Arizona ([USGS](https://astrogeology.usgs.gov/search/map/bennu_osiris_rex_ocams_global_pan_mosaic_5cm)). Phần sáng tối do nắng đã trừ đi bằng cách chiếu lại nắng lên lưới; chỗ nằm trong bóng thì lấp theo xung quanh. Độ dốc nhỏ ngoài vùng 5 cm suy từ sáng tối trong ảnh
- `textures/bennu.bin`: hai lưới trên cùng hai lớp độ cao để đi lại; `bennu-near.jpg` 5 cm và `bennu-far.jpg` 20 cm mỗi điểm ảnh
- Mô phỏng: vân mặt đá và đá dăm lặp lại (`bennu-da.jpg`, `bennu-dam.jpg`, tự tính), sỏi rời từ 2 đến 24 cm (`models/bennu.bin`, `bennu-*.webp`, tự dựng bằng Blender 4.5), màu xám hơi xanh
- Số liệu mặt đất đo năm 2019 nên chưa có vết lõm sau cú chạm lấy mẫu
- Trọng lực 0,000073 m/s² tính từ GM = 4,892 m³/s² và tốc độ quay. Vận tốc thoát khoảng 0,2 m/s nên cú nhảy dừng ở độ cao 45 m
- Tự quay: cực ở xích kinh 85,459°, xích vĩ −60,365°, một vòng 4,296 giờ và nhanh dần (`bennu_v17.tpc` của nhóm OSIRIS-REx)
- Nhiệt độ: ước tính từ khoảng cách và độ cao Mặt Trời, theo khoảng nhiệt độ của Rozitis và cộng sự (2020, [doi:10.1126/sciadv.abc3699](https://doi.org/10.1126/sciadv.abc3699))

## Sao chổi 67P

- Chỗ đứng: bãi bụi Hapi ở chỗ thắt giữa hai khối, trước vách Hathor cao khoảng 900 m. "Lên" là ngược hướng trọng lực tại chỗ đứng (75,6° Bắc, 335,8° Đông), khác tọa độ chỗ đứng vì sao chổi méo
- Hình dáng: mô hình SPG của DLR, 4 triệu mặt (`ROS_CG_M004_OSPGDLR_N_V1.OBJ` trong [kho SPICE của ESA](https://spiftp.esac.esa.int/data/SPICE/ROSETTA/kernels/dsk/)), Preusker và cộng sự (2015, [doi:10.1051/0004-6361/201526349](https://doi.org/10.1051/0004-6361/201526349))
- Nhân sao chổi ở trang mở đầu (`models/cg67p.bin`): mô hình trên rút còn 62 nghìn mặt, độ dốc nhỏ lấy theo mô hình gốc; màu xám nâu và đốm sáng tối là mô phỏng, quầng khí và đuôi không vẽ ở cảnh này
- Ảnh: 24 ảnh máy OSIRIS góc hẹp, chụp từ 28/8 đến 3/10/2014, 0,35–1,07 m mỗi điểm ([PDS](https://pdssbn.astro.umd.edu/holdings/ro-c-osinac-5-prl-67p-m06-geo-v1.0/), bộ m06, m07, m08). Nguồn ảnh: ESA/Rosetta/MPS for OSIRIS Team MPS/UPD/LAM/IAA/SSO/INTA/UPM/DASP/IDA
- Vách (`textures/hathor.bin`, `hathor-nor.jpg`): lưới 170.000 mặt rút từ mô hình trên, giữ cả chỗ dựng đứng và nhô ra ngoài. Chi tiết nhỏ hơn vài mét là độ dốc tính từ sáng tối trong ảnh, đã trừ phần sáng tối do hình dáng lớn. Ảnh phủ 92% diện tích vách nhìn thấy từ bãi; 8% còn lại, chủ yếu là mặt quay lưng về phía nắng, dùng vân mô phỏng
- Mặt bãi (`textures/hapi.bin`, `hapi-near.jpg`, `hapi-far.jpg`): độ cao theo mô hình, vân đất từ khoảng 1 m trở lên theo ảnh
- 283 tảng đá: 93 tảng đo tay trên ảnh (gồm tảng lớn nhất cạnh chỗ đáp, dài khoảng 46 m), 190 tảng do chương trình tự dò nên có thể sót hoặc nhầm. Hình dạng, vết nứt của các tảng (`models/cg67.bin`, `cg67-*.webp`, tự dựng bằng Blender 4.5) là mô phỏng
- Tia bụi khí: năm 2014 phần lớn khí và bụi của 67P phun lên từ Hapi (Sierks và cộng sự 2015, [doi:10.1126/science.aaa1044](https://doi.org/10.1126/science.aaa1044); Lara và cộng sự 2015, [doi:10.1051/0004-6361/201526103](https://doi.org/10.1051/0004-6361/201526103)). Vị trí từng tia, hình dáng và chuyển động trong trang là mô phỏng; độ đậm tăng khi sao chổi tới gần Mặt Trời
- Trọng lực 0,00017 m/s²: cộng lực hút của từng ô 50 m trong mô hình với mật độ đều, có cả lực ly tâm. Vận tốc thoát chỉ khoảng 1 m/s nên cú nhảy trong trang được giảm còn 0,5 m/s và dừng ở độ cao 85 m
- Tự quay: cực ở xích kinh 69,54°, xích vĩ 64,11°, chu kỳ 12,055 giờ đo sau lần tới gần Mặt Trời năm 2015. Mỗi lần tới gần Mặt Trời chu kỳ lại đổi, nên giờ trong ngày chỉ là ước chừng, còn mùa thì đúng
- Nhiệt độ: ước tính từ khoảng cách và độ cao Mặt Trời, mốc nóng nhất khoảng 230 K theo máy VIRTIS, chỗ khuất nắng khoảng 90 K theo tàu Philae

## Phần còn lại

Địa hình và đá các nơi khác, mây (trừ hình mây lớn của các hành tinh khí), màu trời, độ sáng và Dải Ngân Hà là mô phỏng.

Màu trời, màu nắng, ánh trời hắt xuống đất và sương xa ở Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương tính chung một phép tán xạ theo độ cao Mặt Trời (`AIRS` trong `air.js`), phần dội nhiều lần theo cách của [Hillaire 2020](https://doi.org/10.1111/cgf.14050):

- Bụi Sao Hỏa: cỡ hạt và chiết suất (khoáng sáng lẫn 3% hematit) lấy từ [CosmoScout VR](https://github.com/cosmoscout/cosmoscout-vr/tree/main/plugins/csp-atmospheres) của DLR, theo [Schneegans và cộng sự 2024](https://doi.org/10.1111/cgf.15010); tính tán xạ Mie bằng thư viện [miepython](https://github.com/scottprahl/miepython) rồi rút gọn thành hai thùy. Độ đục 0,55 là mức chọn cho ngày ít bụi, tầm nhìn khoảng 18 km ở hố Gale
- Hành tinh khí: phần khí tính từ chiết suất hydro, trọng lực và áp suất chọn ở chỗ đứng (0,5–1 bar); lớp sương trên mây và độ hút đỏ của mêtan là ước lượng
- Độ phơi sáng tự chỉnh như mắt quen dần với bóng tối, nên cảnh lúc chạng vạng và ban đêm sáng hơn thật. Ở các vệ tinh và thiên thể nhỏ, độ phơi sáng chọn riêng từng nơi: băng trắng thì khép bớt, đất sẫm thì mở thêm, nên không so được độ sáng thật giữa hai nơi qua màn hình
- Sao Kim và Titan: màu chọn theo ảnh tàu đáp, càng về chiều càng tối và ngả đỏ là ước lượng. Ở nơi không có không khí, sao và Dải Ngân Hà được làm mờ khi có nắng, nhưng thật ra mắt sẽ gần như không thấy chúng
- Vân đất vẽ thêm được làm dịu dần theo khoảng cách để xa không gắt như gần

Vân đất ở Sao Thủy, Sao Kim, Mặt Trăng, Sao Hỏa, Io, Europa, Enceladus, Titan, Titania, Triton và Sao Diêm Vương (`textures/soil-*.webp`, `far-*.webp`) tạo sẵn bằng chương trình: gợn, hố nhỏ và đá vụn rải ngẫu nhiên, hình đá vụn lấy từ mẫu quét của Poly Haven (CC0). Không phải ảnh chụp đất của nơi đó. Ánh sáng hắt từ mặt đất lên đá và vệt nắng ở mép ảnh cũng là mô phỏng; áo phi hành gia được làm dịu lại để không cháy trắng.

Vân đất gần chỗ đứng ở các vệ tinh, tiểu hành tinh và sao chổi còn lại (hố nhỏ, gờ, sỏi, gợn cát, rãnh nhỏ trên sườn) cũng là mô phỏng: trang tự tính ra ảnh vân khi đáp xuống (`pitTex`, `gritTex`, `ripTex` trong `app.js`) rồi phủ lên địa hình và ảnh thật, không lấy từ số đo nào.

## Mô hình 3D

- Phi hành gia, tàu Apollo và Voyager (`models/*.glb`): [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources). Màu bộ đồ và lớp bọc vàng đã chỉnh cho hợp ánh sáng; khớp tay chân do dự án thêm vào; tàu Apollo chỉ giữ tầng đáp
- Đá trên mặt đất (`models/rocks.bin`, `rocks-map.jpg`, `rocks-nor.jpg`): 8 mẫu của [Poly Haven](https://polyhaven.com/models/rocks), giấy phép CC0 (Moon Rock 02, 03, 04, 07 và Namaqualand Boulder 03, 04, 05, 06), đã giảm số mặt thành 3 mức và bỏ màu gốc để nhuộm theo từng nơi. Đây là đá trên Trái Đất hoặc do tác giả dựng, không phải mẫu đá lấy từ các hành tinh; vị trí, cỡ và hướng từng viên là ngẫu nhiên. Đá ở Sao Kim, đá cuội Titan và tảng băng ở các vệ tinh băng là mẫu riêng dựng bằng Blender; sỏi dưới 5 cm vẫn do mã nguồn tạo
- Đá ở xa (`rockfar.js`) dùng cùng công thức số viên và cỡ như đá ở gần, thấy tới khoảng 1,3 km với tảng lớn nhất; nơi quá dày thì giới hạn số viên nên tầm ngắn hơn. Vân đất từ khoảng 10 m trở ra (`gritTex` trong `app.js`) là hoa văn mô phỏng lặp lại, không phải ảnh chụp
- Tảng đá lớn (`models/boulders.bin`, `boulders-map.webp`, `boulders-nor.webp`): 8 mẫu của [Poly Haven](https://polyhaven.com/models/rocks), giấy phép CC0 (Moon Rock 02, 03, 04, 06 và Namaqualand Boulder 03, 04, 05, 06), nhuộm màu theo từng nơi. Vị trí là mô phỏng, vài tảng quanh chỗ đáp được đặt tay cho đẹp
- Xe tự hành Apollo 17 (`models/xe-apollo.glb`), Venera 13 (`models/venera.glb`), Huygens (`models/huygens.glb`): tự dựng bằng Blender. Xe phỏng theo ảnh NASA AS17-134-20476, AS17-137-20979, AS17-147-22526. Venera 13 theo ảnh tàu tự chụp (vành răng cưa, cần đo đất, thước màu, nắp ống kính) và hình dáng chung đã biết; Huygens theo hình dáng chung đã biết. Kích thước gần đúng, bu lông, dây và chỗ bám bụi là mô phỏng
- New Horizons: dựng bằng khối đơn giản trong mã nguồn
- Xe Curiosity: [NASA Science](https://science.nasa.gov/resource/curiosity-rover-3d-model/). Đặt cách điểm đáp 2012 vài mét, hướng xe là ước chừng
- Xe Perseverance và trực thăng Ingenuity (`models/perseverance.glb`): [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources), đúng cỡ thật, đã giảm còn 87 nghìn mặt và gộp vật liệu; cột camera dựng lên, tay máy gập lại. Lớp bụi mỏng trên mặt ngửa do dự án thêm vào
- Tiểu hành tinh [Vesta](https://science.nasa.gov/resource/vesta-3d-model/), [Eros](https://science.nasa.gov/resource/eros-3d-model/), [Bennu](https://science.nasa.gov/resource/bennu-3d-model/) và Itokawa: hình dạng và ảnh bề mặt của NASA, màu xám; quỹ đạo từ NASA/JPL Horizons (`minor.js`). Trên bản đồ chỉ Bennu quay đúng giờ, ba vật kia quay cho có
