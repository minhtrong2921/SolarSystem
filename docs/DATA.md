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
- Dải Ngân Hà (`textures/milkyway.jpg`): Deep Star Maps 2020, NASA/Goddard Space Flight Center Scientific Visualization Studio, dựng từ Gaia DR2, Hipparcos-2 và Tycho-2, https://svs.gsfc.nasa.gov/4851. Đã chuyển sang JPG, làm mịn nhẹ; độ sáng và độ tương phản trong trang được chỉnh cho dễ nhìn

## Sự kiện thiên văn

- Giờ các sự kiện (`events.js`) được dò bằng chính bộ tính vị trí của trang. Nhật thực ở Bolonia và Luxor ngày 2/8/2027 lệch không quá 1 giây so với astronomy-engine; nhật thực hình khuyên ở Bolonia ngày 26/1/2028 cũng vậy (khép vòng 16:53:57–16:58:34 UTC, che 83% diện tích). Trái Đất đi ngang Mặt Trời năm 2084 lệch 0,0003° về khoảng cách góc
- Nhật thực toàn phần ở Mũi Né ngày 24/10/1995 lệch không quá 1 giây so với astronomy-engine (04:13:50–04:15:57 UTC). Sao Mộc và Sao Thổ gần nhau nhất lúc 01:26 UTC ngày 15/3/2080, cách 0,103°
- Apophis: quỹ đạo và đường bay quanh ngày 13/4/2029 từ NASA/JPL Horizons (lời giải JPL#220), độ sáng theo công thức H–G (H = 19,09). Vị trí trên trời nhìn từ Bolonia lệch khoảng 0,1° trở xuống so với Horizons. Chấm sáng khi đang chọn được vẽ to hơn thật, hình cầu là tượng trưng
- Mưa sao băng Geminids (`meteors.js`): điểm tỏa, tốc độ 35 km/s, khoảng 150 vệt mỗi giờ lúc cao điểm khi điểm tỏa ở đỉnh đầu, theo số liệu thường dùng của Tổ chức Sao băng Quốc tế (IMO). Từng vệt là ngẫu nhiên, vẽ dày gấp 40 lần thật. Cũng hiện khi đứng trên Trái Đất vào các đêm giữa tháng 12
- Vị trí người đứng trên Trái Đất tính theo hình bầu dục WGS84. Hướng Mặt Trời nhìn từ Trái Đất và Mặt Trăng có tính quang sai 20,5″
- Phần Mặt Trời bị che và bóng Trái Đất trên Mặt Trăng tính từ kích thước và khoảng cách thật
- Khi đang bị che mà nhìn bằng mắt thường, Mặt Trời và Mặt Trăng trên trời được vẽ to hơn thật tới 4,5 lần và bớt chói, để thấy phần khuyết. Ô phóng to và lúc zoom vào vẫn đúng tỉ lệ
- Vành nhật hoa, sắc đỏ của trăng máu, viền đỏ quanh Trái Đất và Sao Mộc, màu trời lúc nhật thực, đuôi và độ sáng của Halley là mô phỏng
- Bóng của Mặt Trăng trên Trái Đất và của các vệ tinh trên Sao Mộc, Sao Thổ tính từng điểm theo phần Mặt Trời bị che khi nhìn từ điểm đó. Lúc 10:07 UTC ngày 2/8/2027, trục bóng cách tâm Trái Đất 0,141 bán kính

## Ảnh thiên thể

- Mặt Trời, Sao Thủy, Sao Kim (mặt đất và mây), Trái Đất (mặt đất, mây, đèn đêm), Mặt Trăng, Sao Hỏa, Sao Mộc, Sao Thổ và vành đai, Sao Hải Vương: [Solar System Scope](https://www.solarsystemscope.com/textures/), giấy phép [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), dựng từ dữ liệu NASA. Đã thu nhỏ còn 1024 x 512 và 4096 x 2048 (`*-4k.jpg`, chỉ tải khi nhìn gần), chỉnh màu trong trang. Theo tác giả, những chỗ chưa có ảnh chụp được vẽ thêm
- Tầng mây Sao Mộc (`jupiter-may.jpg`, `jupiter-may-cao.jpg`, `jupiter-may-cum.webp`, `jupiter-may-troi.jpg`): hình xoáy từ ảnh JunoCam [PIA24041](https://photojournal.jpl.nasa.gov/catalog/PIA24041), dữ liệu ảnh NASA/JPL-Caltech/SwRI/MSSS, xử lý ảnh Kevin M. Gill, giấy phép CC BY; đã cắt, ghép cho lặp được và đổi màu. Màu theo [bản đồ Hubble OPAL 2015](https://science.nasa.gov/?p=467059) (NASA/ESA). Độ cao lấy chỗ sáng làm mây cao, chỉ là ước lượng. Ảnh chụp ở vĩ độ trung bình phía bắc, xoáy được thu nhỏ rất nhiều và chiều cao mây phóng đại để thấy rõ; các cụm mây phồng (`-cum`) và ánh sáng trời trong khe (`-troi`) dựng bằng Blender, là mô phỏng. Mây trôi 120 m/s, gần tốc độ gió thật ở vùng xích đạo (khoảng 100–150 m/s), rồi tua nhanh 4 lần; mây chảy theo xoáy là mô phỏng
- Tầng mây Sao Thổ (`saturn-may.jpg`, `-cao`, `-cum`, `-troi`): hình xoáy từ ảnh tàu Cassini [PIA17145](https://photojournal.jpl.nasa.gov/catalog/PIA17145) (xoáy ở cực bắc), màu theo ảnh màu tự nhiên [PIA09910](https://photojournal.jpl.nasa.gov/catalog/PIA09910), đều của NASA/JPL-Caltech/Space Science Institute; đã cắt, ghép cho lặp được, tăng tương phản. Làm cùng cách với Sao Mộc: độ cao là ước lượng, cụm mây dựng bằng Blender là mô phỏng. Gió 150 m/s là ước lượng (ở xích đạo Sao Thổ gió tới khoảng 500 m/s), tua nhanh 4 lần
- Tầng mây Sao Hải Vương (`neptune-may*`): hình dải mây từ ảnh tàu Voyager 2 [PIA00063](https://photojournal.jpl.nasa.gov/catalog/PIA00063); Sao Thiên Vương (`uranus-may*`): màu theo ảnh Voyager 2 [PIA18182](https://photojournal.jpl.nasa.gov/catalog/PIA18182), ảnh thật gần như trơn nên hình mây mượn từ ảnh Sao Hải Vương [PIA00058](https://photojournal.jpl.nasa.gov/catalog/PIA00058). Đều của NASA/JPL (NASA/JPL-Caltech), đã cắt, ghép cho lặp được; màu được chọn lại cho đậm và hợp màu trời. Làm cùng cách với Sao Mộc. Gió: Sao Hải Vương khoảng 350 m/s về tây, Sao Thiên Vương khoảng 50 m/s, đều là ước lượng cho vĩ độ đang đứng, tua nhanh 4 lần
- Mây Trái Đất là ảnh tĩnh, không phải thời tiết lúc đang xem. Quầng khí quyển, ánh nắng trên biển và rìa sẫm là mô phỏng; quầng trên bản đồ dày hơn thật
- Io, Europa, Ganymede, Callisto (Voyager, Galileo), Enceladus, Tethys, Dione, Rhea, Iapetus (Cassini, Voyager), Triton (Voyager 2), Sao Diêm Vương và Charon (New Horizons): ảnh ghép toàn cầu của [USGS Astrogeology](https://astrogeology.usgs.gov), tải từ planetarymaps.usgs.gov/mosaic. Kinh độ gốc đọc từ đầu file GeoTIFF. Đã thu nhỏ còn 1024 x 512 và 4096 x 2048
- Miranda, Ariel, Umbriel, Titania, Oberon: ảnh ghép Voyager 2, [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources); chỉ khoảng 35–40% bề mặt có ảnh rõ, gần như toàn bộ ở nửa nam
- Phần chưa tàu nào chụp được lấp bằng địa hình mô phỏng cùng tông: khoảng 60–65% ở các vệ tinh Sao Thiên Vương, 39% Triton, 34% Charon, 32% Sao Diêm Vương, 3–5% Europa, Ganymede, Callisto. Mặt sau của Charon chụp từ xa nên được làm dịu và thêm hố mô phỏng
- Chỉ Io, Ganymede và Triton có màu đo từ ảnh (đã giảm độ đậm); các vệ tinh còn lại và Sao Diêm Vương là ảnh xám, màu nhuộm theo độ sáng cho gần màu đã biết
- Mimas: ảnh ghép 1024 x 512 có từ trước. Phobos, Deimos: NASA 3D Resources. Titan, Proteus và các thiên thể nhỏ khác không có ảnh, bề mặt là mô phỏng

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

## Sao Kim

- Mặt đất Sao Kim: phỏng theo ảnh tàu Venera 9, 10, 13, 14 chụp tại chỗ (NSSDC; bản xử lý lại của Don P. Mitchell và Ted Stryk). Hình dạng nền đá, vết nứt, vị trí sỏi, gò đất và chỗ đặt mô hình tàu là mô phỏng; màu chỉnh bằng mắt theo ảnh, màu thật khó xác định vì khí quyển lọc mất ánh sáng xanh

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
- Ảnh mặt đất Coprates (`textures/coprates-near.jpg`, `-far.jpg`): ảnh CTX đi kèm các bản đồ trên (5 m và 24 m mỗi điểm), đã giảm bóng nắng có sẵn; ngoài vùng CTX dùng ảnh Viking. Lớp đá trên vách, gờ đá nhỏ hơn 20 m và đá rải là mô phỏng

## Io

- Hồ dung nham Loki Patera (12,657° N 54,245° Đ): đường bờ (`textures/loki.bin`, khoảng cách tới bờ, ô 500 m) lấy từ độ sáng ảnh ghép Galileo SSI–Voyager 1 km; màu đất (`textures/loki.jpg`) từ ảnh ghép màu Galileo SSI 1 km, đều của USGS Astrogeology. Màu đã tăng sáng, phần đất sát hồ được loang từ vùng bên cạnh
- Cột phun Loki: 19,0° N 305,3° T, cao 148 km, rộng 445 km theo bảng quan sát của Voyager 1 năm 1979 (ảnh ánh sáng thường). Có thể nay đã tắt; hình dạng và độ sáng là mô phỏng
- Chưa có số đo độ cao vách hồ: vách khoảng 20–50 m, đồi xếp lớp, vết nứt nóng đỏ, viền dung nham sát bờ, mảng sương và đá là mô phỏng. Bờ hồ chi tiết dưới 1 km cũng là mô phỏng

## Europa

- Vùng băng vỡ Conamara (8,895° N 85,732° Đ): ảnh ghép Galileo SSI đã gắn tọa độ của USGS Astrogeology, bộ 12ESCHAOS_01 (9 m) và E6ESBRTPLN01 (53 m). Ảnh sáng tối (`textures/conamara-near.jpg`, `conamara-far.jpg`) đã giảm bóng nắng có sẵn
- Độ cao (`textures/conamara.bin`): tự tính từ độ sáng của sườn dốc, giả sử nắng chiếu từ hướng đông, cao khoảng 18° (ảnh gần) và 16° (ảnh xa). Đây là ước tính, không phải số đo; vách cạnh chỗ đứng ra khoảng 60 m
- Phía nam cách chỗ đứng hơn khoảng 10 km không có ảnh 53 m nên lấy đối xứng từ phần có ảnh. Băng vỡ dưới 10 m, mảnh băng, màu vệt nâu đỏ và băng xanh trên vách là mô phỏng, phỏng theo PIA01177, PIA01181, PIA26446

## Enceladus

- Khe nứt Damascus Sulcus (80,036° Nam, 49,096° Đ): địa hình gần từ ảnh PIA11113 (NASA/JPL/Space Science Institute, khoảng 26 m mỗi điểm), tự khớp tọa độ vào ảnh ghép cực nam Cassini ISS 100 m của USGS Astrogeology (tương quan 0,72); chỗ thiếu và vùng xa dùng ảnh ghép 100 m
- Độ cao (`textures/damascus.bin`): chi tiết tự tính từ độ sáng của sườn dốc, giả sử một hướng nắng; dáng lớn (trên khoảng 4 km) từ bản đồ độ cao 200 m của Schenk và McKinnon (2024, doi:10.1016/j.icarus.2023.115827). Độ sâu rãnh được chỉnh về cỡ NASA công bố: rãnh sâu 200–250 m, sống băng cao 100–150 m
- Tia hơi nước và hạt băng: có thật dọc các khe nứt cực nam; số tia, vị trí từng tia, độ sáng và chuyển động là mô phỏng. Gợn tuyết, tảng băng và màu xanh nhạt trong khe là mô phỏng, phỏng theo ảnh Cassini

## Titan

- Mặt đất Titan, nơi tàu Huygens đáp (10,573° N 167,665° Đ): dải sáng tối (`textures/huygens.jpg`) từ ảnh ghép PIA06439 lúc tàu hạ xuống (3,4 m mỗi điểm, đã xóa các chấm đánh dấu đường bay); màu trời, đất và đá cuội so với ảnh PIA07232, PIA08115 (ESA/NASA/JPL/Đại học Arizona). Độ cao (`textures/huygens.bin`) là ước tính từ độ sáng, đồi phía xa, vị trí đá và hình tàu là mô phỏng
- Cồn cát Titan (Fensal): chạy dài song song, sẫm màu, khe giữa sáng hơn theo mô tả từ radar tàu Cassini (NASA/ESA); chiều cao khoảng 100 m và khoảng cách 2,6 km là ước chừng, hình dạng là mô phỏng

## Sao Diêm Vương

- Địa hình và ảnh Sao Diêm Vương (`textures/pluto.bin`, `pluto.jpg`): bản đồ độ cao và ảnh New Horizons 300 m (tháng 7/2017), USGS Astrogeology; đã lọc nhiễu độ cao và giảm bóng nắng có sẵn trong ảnh. Màu theo ảnh màu tự nhiên NASA công bố tháng 7/2018 (True Colors of Pluto). Hố và gợn băng bay hơi phỏng theo PIA20198, PIA20726; kích thước, vị trí từng gợn, vách núi dưới 300 m và các mảnh băng là mô phỏng

## Triton

- Ảnh gốc: ảnh ghép màu toàn cầu Voyager 2, 600 m mỗi điểm (PIA18668) và ảnh ghép chiếu trực giao của Voyager 2, USGS Astrogeology
- Cột phun Mahilani: tọa độ (50,5° Nam, 359,5° Đ) theo danh mục địa danh IAU/USGS; cao khoảng 8 km, vệt khói dài hơn 100 km về phía tây theo ảnh Voyager 2 năm 1989. Chưa rõ nay còn hoạt động không. Mảng sáng tối trên mặt đất (`textures/mahilani.jpg`) theo ảnh; độ cao mặt đất, dáng và chuyển động của khói là mô phỏng
- Địa hình vỏ dưa vùng Bubembe (26,788° Bắc, 325,457° Đ): độ cao (`textures/bubembe.bin`) tự tính từ độ sáng của sườn dốc, nên chỉ gần đúng. Kết quả chênh khoảng ±700 m, trong khoảng ±1 km mà Schenk và cộng sự (2021, doi:10.3390/rs13173476) công bố
- Vệt bụi, sương nitơ, gợn đất, đá và màu chi tiết là mô phỏng

## Titania

- Ảnh gốc: C2684313 của Voyager 2, chụp 24/1/1986, khoảng 2,9 km mỗi điểm, bản đã hiệu chuẩn và nắn hình của NASA PDS (Ring-Moon Systems Node, tập VGISS_7206). Hướng chụp và hướng nắng lấy từ JPL Horizons; vị trí khớp theo ảnh ghép toàn cầu của USGS/Tammy Becker và JPL/Caltech (NASA 3D Resources), so lại với tọa độ Gertrude và Ursula trong danh mục địa danh IAU/USGS
- Độ cao (`textures/gertrude.bin`, `messina.bin`) tự tính từ độ sáng của sườn dốc, coi mặt đất sáng đều, nên chỉ gần đúng. Vách Messina cao khoảng 3–4 km, nằm trong mức tới 6 km mà Beddingfield và cộng sự (2023, doi:10.3847/PSJ/ad0367) nhắc tới. Ở Gertrude, Mặt Trời lúc chụp sát chân trời nên kém chắc hơn; phần phía bắc hai chỗ đứng nằm trong bóng tối lúc chụp, không có dữ liệu
- Hai chỗ đứng gần xích đạo vì vào năm 2026 Mặt Trời ở khoảng 74° Bắc, phía nam vĩ tuyến 16° Nam không có nắng
- Hố nhỏ, gờ vách, đá, mảng sáng trên vách và màu chi tiết là mô phỏng

## Phần còn lại

Địa hình và đá các nơi khác, mây (trừ hình mây lớn của các hành tinh khí), màu trời, độ sáng và Dải Ngân Hà là mô phỏng.

Màu trời, màu nắng, ánh trời hắt xuống đất và sương xa ở Sao Hỏa, Sao Mộc, Sao Thổ, Sao Thiên Vương, Sao Hải Vương tính chung một phép tán xạ theo độ cao Mặt Trời (`AIRS` trong `air.js`), phần dội nhiều lần theo cách của [Hillaire 2020](https://doi.org/10.1111/cgf.14050):

- Bụi Sao Hỏa: cỡ hạt và chiết suất (khoáng sáng lẫn 3% hematit) lấy từ [CosmoScout VR](https://github.com/cosmoscout/cosmoscout-vr/tree/main/plugins/csp-atmospheres) của DLR, theo [Schneegans và cộng sự 2024](https://doi.org/10.1111/cgf.15010); tính tán xạ Mie bằng thư viện [miepython](https://github.com/scottprahl/miepython) rồi rút gọn thành hai thùy. Độ đục 0,55 là mức chọn cho ngày ít bụi, tầm nhìn khoảng 18 km ở hố Gale
- Hành tinh khí: phần khí tính từ chiết suất hydro, trọng lực và áp suất chọn ở chỗ đứng (0,5–1 bar); lớp sương trên mây và độ hút đỏ của mêtan là ước lượng
- Độ phơi sáng tự chỉnh như mắt quen dần với bóng tối, nên cảnh lúc chạng vạng và ban đêm sáng hơn thật
- Sao Kim và Titan: màu chọn theo ảnh tàu đáp, càng về chiều càng tối và ngả đỏ là ước lượng. Ở nơi không có không khí, sao và Dải Ngân Hà được làm mờ khi có nắng, nhưng thật ra mắt sẽ gần như không thấy chúng
- Vân đất vẽ thêm được làm dịu dần theo khoảng cách để xa không gắt như gần

Vân đất (`textures/soil-*.webp`, `far-*.webp`) tạo bằng chương trình: gợn, hố nhỏ và đá vụn rải ngẫu nhiên, hình đá vụn lấy từ mẫu quét của Poly Haven (CC0). Không phải ảnh chụp đất của nơi đó. Ánh sáng hắt từ mặt đất lên đá và vệt nắng ở mép ảnh cũng là mô phỏng; áo phi hành gia được làm dịu lại để không cháy trắng.

## Mô hình 3D

- Phi hành gia, tàu Apollo và Voyager (`models/*.glb`): [NASA 3D Resources](https://github.com/nasa/NASA-3D-Resources). Màu bộ đồ và lớp bọc vàng đã chỉnh cho hợp ánh sáng; khớp tay chân do dự án thêm vào; tàu Apollo chỉ giữ tầng đáp
- Đá trên mặt đất (`models/rocks.bin`, `rocks-map.jpg`, `rocks-nor.jpg`): 8 mẫu của [Poly Haven](https://polyhaven.com/models/rocks), giấy phép CC0 (Moon Rock 02, 03, 04, 07 và Namaqualand Boulder 03, 04, 05, 06), đã giảm số mặt thành 3 mức và bỏ màu gốc để nhuộm theo từng nơi. Đây là đá trên Trái Đất hoặc do tác giả dựng, không phải mẫu đá lấy từ các hành tinh; vị trí, cỡ và hướng từng viên là ngẫu nhiên. Phiến đá lớn ở Sao Kim, sỏi dưới 5 cm và đá cuội Titan vẫn do mã nguồn tạo
- Tảng đá lớn (`models/boulders.bin`, `boulders-map.webp`, `boulders-nor.webp`): 8 mẫu của [Poly Haven](https://polyhaven.com/models/rocks), giấy phép CC0 (Moon Rock 02, 03, 04, 06 và Namaqualand Boulder 03, 04, 05, 06), nhuộm màu theo từng nơi. Vị trí là mô phỏng, vài tảng quanh chỗ đáp được đặt tay cho đẹp
- Xe tự hành Apollo 17 (`models/xe-apollo.glb`), Venera 13 (`models/venera.glb`), Huygens (`models/huygens.glb`): tự dựng bằng Blender. Xe phỏng theo ảnh NASA AS17-134-20476, AS17-137-20979, AS17-147-22526. Venera 13 theo ảnh tàu tự chụp (vành răng cưa, cần đo đất, thước màu, nắp ống kính) và hình dáng chung đã biết; Huygens theo hình dáng chung đã biết. Kích thước gần đúng, bu lông, dây và chỗ bám bụi là mô phỏng
- New Horizons: dựng bằng khối đơn giản trong mã nguồn
- Xe Curiosity: [NASA Science](https://science.nasa.gov/resource/curiosity-rover-3d-model/). Đặt cách điểm đáp 2012 vài mét, hướng xe là ước chừng
- Tiểu hành tinh [Vesta](https://science.nasa.gov/resource/vesta-3d-model/), [Eros](https://science.nasa.gov/resource/eros-3d-model/), [Bennu](https://science.nasa.gov/resource/bennu-3d-model/) và Itokawa: hình dạng và ảnh bề mặt của NASA, màu xám; quỹ đạo từ NASA/JPL Horizons (`minor.js`). Tốc độ quay trên bản đồ không theo thời gian thật
