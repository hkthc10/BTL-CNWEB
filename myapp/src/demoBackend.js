import { ROLES, getRoleLabel } from './utils/roles';

const PRODUCTS_KEY = 'cnweb_demo_products_v3';
const USERS_KEY = 'cnweb_demo_users_v3';
const REVIEWS_KEY = 'cnweb_demo_reviews_v3';
const INQUIRIES_KEY = 'cnweb_demo_inquiries_v3';
const SUBSCRIBERS_KEY = 'cnweb_demo_subscribers_v3';

function createProductSvg(title, subtitle, tag, color1, color2) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
    <defs>
      <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="600" fill="url(#g)"/>
    <circle cx="670" cy="110" r="145" fill="rgba(255,255,255,0.09)"/>
    <circle cx="120" cy="510" r="175" fill="rgba(255,255,255,0.06)"/>
    <rect x="65" y="65" width="670" height="470" rx="28" fill="rgba(15,23,42,0.24)" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    <rect x="290" y="165" width="220" height="38" rx="19" fill="rgba(255,255,255,0.16)"/>
    <text x="400" y="190" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="16" font-weight="600">${tag}</text>
    <text x="400" y="290" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="38" font-weight="700">${title}</text>
    <text x="400" y="345" text-anchor="middle" fill="rgba(255,255,255,0.88)" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="20">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const DEFAULT_PRODUCTS = [
  {
    id: '1',
    name: 'Laptop UltraBook Pro 14',
    image: createProductSvg('UltraBook Pro 14', 'OLED 2.8K 120Hz • Pin 16 giờ', 'LAPTOP', '#1d4ed8', '#0f172a'),
    description:
      'Thiết kế vỏ nhôm nguyên khối siêu nhẹ 1.2kg, trang bị vi xử lý thế hệ mới, RAM 16GB LPDDR5X, SSD NVMe 512GB và màn hình OLED 120Hz sắc nét.\nPhù hợp cho lập trình, thiết kế đồ họa nhẹ và làm việc di động cả ngày.',
    category: 'Laptop',
    brand: 'NovaTech',
    price: 26990000,
    specs:
      'Màn hình: 14 inch OLED 2.8K, 120Hz, 100% DCI-P3\nVi xử lý: Intel Core Ultra 7\nRAM / SSD: 16GB LPDDR5X / 512GB NVMe\nTrọng lượng: 1.2 kg\nThời lượng pin: 16 giờ (sạc nhanh USB-C 65W)',
    buyUrl: 'https://www.google.com/search?q=Laptop+UltraBook+Pro+14',
    sponsored: true,
    views: 542,
    clicks: 78,
    createdAt: '2026-12-06T10:30:00.000Z',
  },
  {
    id: '2',
    name: 'Tai nghe Chống Ồn Studio ANC',
    image: createProductSvg('Studio ANC', 'Chống ồn -45dB • Bluetooth 5.4', 'ÂM THANH', '#7c3aed', '#1e1b4b'),
    description:
      'Công nghệ chống ồn chủ động thích ứng giảm tới 45dB tạp âm môi trường, driver 40mm Hi-Res mang lại dải âm cân bằng và chi tiết.\nThời lượng pin lên đến 40 giờ, hỗ trợ sạc nhanh 10 phút nghe nhạc 5 giờ.',
    category: 'Âm thanh',
    brand: 'SoundCore',
    price: 3490000,
    specs:
      'Chống ồn: ANC thích ứng -45dB\nDriver: 40mm Hi-Res Audio\nKết nối: Bluetooth 5.4 + Jack 3.5mm\nThời lượng pin: 40 giờ (bật ANC)\nTrọng lượng: 248g',
    buyUrl: 'https://www.google.com/search?q=Tai+nghe+Chong+On+Studio+ANC',
    sponsored: false,
    views: 418,
    clicks: 52,
    createdAt: '2026-12-05T14:15:00.000Z',
  },
  {
    id: '3',
    name: 'Bàn phím Cơ Không Dây K75',
    image: createProductSvg('Mechanical K75', 'Layout 75% • Hot-swap • 3 Chế độ', 'PHỤ KIỆN', '#0f766e', '#042f2e'),
    description:
      'Bàn phím cơ gasket-mount gõ êm, hỗ trợ kết nối 3 chế độ (Bluetooth 5.1, 2.4GHz, USB-C), keycap PBT Double-shot bền màu và đèn nền RGB tùy chỉnh.',
    category: 'Phụ kiện',
    brand: 'KeyPro',
    price: 1890000,
    specs:
      'Layout: 75% (82 phím + núm xoay âm lượng)\nKết nối: 3 chế độ (Bluetooth / 2.4GHz / USB-C)\nSwitch: Linear Hot-swap 5 pin\nKeycap: PBT Double-shot\nPin: 4000mAh',
    buyUrl: 'https://www.google.com/search?q=Ban+phim+co+khong+day+K75',
    sponsored: false,
    views: 365,
    clicks: 44,
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: '4',
    name: 'Màn hình Đồ Họa 27" 4K IPS',
    image: createProductSvg('4K IPS 27"', '99% sRGB • USB-C 90W', 'MÀN HÌNH', '#0369a1', '#082f49'),
    description:
      'Độ phân giải 3840x2160 sắc nét, độ phủ màu 99% sRGB và 95% DCI-P3, chuẩn màu Delta E < 2.\nTích hợp cổng USB-C truyền hình ảnh và sạc laptop 90W chỉ với một sợi cáp duy nhất.',
    category: 'Màn hình',
    brand: 'VisionPro',
    price: 9490000,
    specs:
      'Kích thước: 27 inch tấm nền IPS\nĐộ phân giải: 4K UHD (3840 x 2160)\nĐộ phủ màu: 99% sRGB, 95% DCI-P3, Delta E < 2\nCổng kết nối: USB-C 90W, HDMI 2.1, DisplayPort\nChân đế: Công thái học xoay dọc 90°',
    buyUrl: 'https://www.google.com/search?q=Man+hinh+Do+Hoa+27+4K+IPS',
    sponsored: true,
    views: 334,
    clicks: 39,
    createdAt: '2026-12-03T16:45:00.000Z',
  },
  {
    id: '5',
    name: 'Chuột Công Thái Học Ergo Air',
    image: createProductSvg('Ergo Air', 'Siêu nhẹ 62g • 26000 DPI', 'PHỤ KIỆN', '#b45309', '#451a03'),
    description:
      'Thiết kế ôm tay chống mỏi cổ tay khi sử dụng lâu dài, con lăn cuộn siêu tốc bằng hợp kim và pin dùng liên tục tới 70 ngày.',
    category: 'Phụ kiện',
    brand: 'ErgoLab',
    price: 1290000,
    specs:
      'Cảm biến: Quang học 26.000 DPI\nTrọng lượng: 62g\nKết nối: 2.4GHz + Bluetooth (3 thiết bị)\nPin: 70 ngày (sạc USB-C)\nNút bấm: Silent switch 80 triệu lần nhấn',
    buyUrl: 'https://www.google.com/search?q=Chuot+cong+thai+hoc+Ergo+Air',
    sponsored: false,
    views: 254,
    clicks: 28,
    createdAt: '2026-12-02T11:20:00.000Z',
  },
  {
    id: '6',
    name: 'Đồng hồ Thông Minh FitWatch S3',
    image: createProductSvg('FitWatch S3', 'GPS Độc lập • Chống nước 5ATM', 'THIẾT BỊ ĐEO', '#be123c', '#4c0519'),
    description:
      'Màn hình AMOLED sáng rõ ngoài trời, theo dõi nhịp tim, SpO2, giấc ngủ và hơn 100 chế độ tập luyện thể thao với thời lượng pin 14 ngày.',
    category: 'Thiết bị đeo',
    brand: 'FitPulse',
    price: 4290000,
    specs:
      'Màn hình: 1.43 inch AMOLED Always-On\nĐịnh vị: GPS băng tần kép độc lập\nKháng nước: 5ATM (bơi lội)\nCảm biến: Nhịp tim, SpO2, Giấc ngủ, Stress\nPin: 14 ngày sử dụng tiêu chuẩn',
    buyUrl: 'https://www.google.com/search?q=Dong+ho+thong+minh+FitWatch+S3',
    sponsored: false,
    views: 298,
    clicks: 31,
    createdAt: '2026-12-01T08:10:00.000Z',
  },
  {
    id: '7',
    name: 'Điện thoại NovaPhone 16 Pro',
    image: createProductSvg('NovaPhone 16 Pro', 'Camera 200MP • Sạc 100W • 5G', 'ĐIỆN THOẠI', '#4338ca', '#1e1b4b'),
    description:
      'Flagship khung viền Titan siêu bền, cụm 3 camera chuyên nghiệp hỗ trợ quay 4K 120fps, màn hình LTPO AMOLED 120Hz siêu sáng 3000 nits.',
    category: 'Điện thoại',
    brand: 'NovaTech',
    price: 24490000,
    specs:
      'Màn hình: 6.7 inch LTPO AMOLED 120Hz\nCamera: Chính 200MP OIS + Tele 5x + Góc rộng\nBộ nhớ: 12GB RAM / 256GB UFS 4.0\nPin & Sạc: 5200mAh • Sạc nhanh 100W\nKháng nước: IP68',
    buyUrl: 'https://www.google.com/search?q=NovaPhone+16+Pro',
    sponsored: true,
    views: 492,
    clicks: 71,
    createdAt: '2026-12-06T08:00:00.000Z',
  },
  {
    id: '8',
    name: 'Laptop Gaming Titan X16',
    image: createProductSvg('Titan X16', 'RTX 4070 • 16" QHD 240Hz', 'LAPTOP', '#991b1b', '#1c1917'),
    description:
      'Cỗ máy chiến game và dựng phim 3D mạnh mẽ với hệ thống tản nhiệt buồng hơi kép, card đồ họa rời RTX 4070 và màn hình QHD+ tần số quét 240Hz.',
    category: 'Laptop',
    brand: 'NovaTech',
    price: 38990000,
    specs:
      'Màn hình: 16 inch QHD+ 240Hz, 100% DCI-P3\nGPU: NVIDIA GeForce RTX 4070 8GB\nRAM / SSD: 32GB DDR5 / 1TB NVMe Gen4\nTản nhiệt: Buồng hơi kép + 2 quạt kim loại\nTrọng lượng: 2.2 kg',
    buyUrl: 'https://www.google.com/search?q=Laptop+Gaming+Titan+X16',
    sponsored: false,
    views: 387,
    clicks: 49,
    createdAt: '2026-12-05T20:10:00.000Z',
  },
  {
    id: '9',
    name: 'Laptop Văn Phòng AirLite 13',
    image: createProductSvg('AirLite 13', 'Siêu mỏng 980g • Pin 18 giờ', 'LAPTOP', '#0284c7', '#0c4a6e'),
    description:
      'Trọng lượng dưới 1kg dễ dàng bỏ gọn vào túi xách, vận hành êm ái không tiếng ồn, bàn phím hành trình sâu tối ưu cho soạn thảo văn bản và học tập.',
    category: 'Laptop',
    brand: 'AeroBook',
    price: 16490000,
    specs:
      'Màn hình: 13.3 inch Full HD+ IPS chống chói\nVi xử lý: Core i5 / Ryzen 5 tiết kiệm điện\nRAM / SSD: 16GB / 512GB SSD\nTrọng lượng: 980g\nPin: 18 giờ làm việc văn phòng',
    buyUrl: 'https://www.google.com/search?q=Laptop+AirLite+13',
    sponsored: false,
    views: 276,
    clicks: 30,
    createdAt: '2026-11-30T15:00:00.000Z',
  },
  {
    id: '10',
    name: 'Điện thoại PixelView S9',
    image: createProductSvg('PixelView S9', 'Chụp đêm AI • Màn 120Hz', 'ĐIỆN THOẠI', '#0d9488', '#134e4a'),
    description:
      'Nổi bật với thuật toán xử lý ảnh AI chân thực trong điều kiện thiếu sáng, giao diện thuần mượt mà và cam kết cập nhật phần mềm 5 năm.',
    category: 'Điện thoại',
    brand: 'VisionPro',
    price: 13990000,
    specs:
      'Màn hình: 6.4 inch OLED 120Hz HDR10+\nCamera: 50MP AI Night Vision + 12MP Ultrawide\nBộ nhớ: 8GB RAM / 256GB\nPin: 4800mAh • Sạc nhanh không dây\nHỗ trợ: 5G, Wi-Fi 7, eSIM',
    buyUrl: 'https://www.google.com/search?q=Dien+thoai+PixelView+S9',
    sponsored: false,
    views: 312,
    clicks: 37,
    createdAt: '2026-12-04T17:30:00.000Z',
  },
  {
    id: '11',
    name: 'Điện thoại Compact Z5 5G',
    image: createProductSvg('Compact Z5 5G', 'Nhỏ gọn 6.1" • Giá dễ tiếp cận', 'ĐIỆN THOẠI', '#6d28d9', '#2e1065'),
    description:
      'Lựa chọn tầm trung nhỏ gọn dễ cầm một tay, hỗ trợ 5G tốc độ cao, pin bền bỉ trọn ngày và màn hình AMOLED 120Hz sắc nét.',
    category: 'Điện thoại',
    brand: 'AeroBook',
    price: 7990000,
    specs:
      'Màn hình: 6.1 inch AMOLED 120Hz\nCamera: 64MP OIS + Selfie 32MP\nBộ nhớ: 8GB RAM / 128GB\nPin: 5000mAh • Sạc nhanh 45W\nTrọng lượng: 168g',
    buyUrl: 'https://www.google.com/search?q=Dien+thoai+Compact+Z5+5G',
    sponsored: false,
    views: 229,
    clicks: 24,
    createdAt: '2026-11-29T10:15:00.000Z',
  },
  {
    id: '12',
    name: 'Tai nghe True Wireless AirBuds Pro',
    image: createProductSvg('AirBuds Pro', 'Nhỏ gọn • ANC • Kháng nước IPX5', 'ÂM THANH', '#9333ea', '#3b0764'),
    description:
      'Tai nghe không dây nhét tai chống ồn chủ động, 6 micro lọc gió đàm thoại rõ ràng, kết nối đa điểm đồng thời laptop và điện thoại.',
    category: 'Âm thanh',
    brand: 'SoundCore',
    price: 2190000,
    specs:
      'Chống ồn: Hybrid ANC + Xuyên âm\nThời lượng pin: 8 giờ (32 giờ kèm hộp sạc)\nKháng nước: IPX5 (tập thể thao)\nKết nối: Bluetooth 5.3 Multipoint\nSạc: USB-C + Sạc không dây Qi',
    buyUrl: 'https://www.google.com/search?q=Tai+nghe+AirBuds+Pro',
    sponsored: false,
    views: 344,
    clicks: 46,
    createdAt: '2026-12-03T11:00:00.000Z',
  },
  {
    id: '13',
    name: 'Loa Bluetooth BoomBox Mini',
    image: createProductSvg('BoomBox Mini', 'Công suất 30W • Chống nước IP67', 'ÂM THANH', '#c2410c', '#431407'),
    description:
      'Loa di động âm trầm mạnh mẽ công suất 30W, thiết kế chống nước chống bụi IP67 lý tưởng cho dã ngoại, ghép đôi Stereo 2 loa dễ dàng.',
    category: 'Âm thanh',
    brand: 'SoundCore',
    price: 1590000,
    specs:
      'Công suất: 30W RMS + Passive Radiator\nKháng nước / bụi: Chuẩn IP67\nThời lượng pin: 18 giờ phát nhạc liên tục\nKết nối: Bluetooth 5.3 + Ghép đôi TWS\nTrọng lượng: 580g',
    buyUrl: 'https://www.google.com/search?q=Loa+Bluetooth+BoomBox+Mini',
    sponsored: false,
    views: 185,
    clicks: 19,
    createdAt: '2026-11-28T09:40:00.000Z',
  },
  {
    id: '14',
    name: 'Màn hình Gaming Cong 34" 165Hz',
    image: createProductSvg('UltraWide 34"', 'Cong 1500R • 165Hz • 1ms', 'MÀN HÌNH', '#1e40af', '#0f172a'),
    description:
      'Tỷ lệ siêu rộng 21:9 bao trọn tầm nhìn, tần số quét 165Hz và tốc độ phản hồi 1ms giúp vừa chiến game mượt mà vừa chia đôi cửa sổ làm việc hiệu quả.',
    category: 'Màn hình',
    brand: 'VisionPro',
    price: 11290000,
    specs:
      'Kích thước: 34 inch UltraWide 21:9 cong 1500R\nĐộ phân giải: UWQHD (3440 x 1440)\nTần số quét: 165Hz • 1ms MPRT\nCông nghệ: FreeSync Premium / G-Sync Compatible\nCổng: 2x DisplayPort 1.4, 2x HDMI 2.0',
    buyUrl: 'https://www.google.com/search?q=Man+hinh+cong+34+165Hz',
    sponsored: false,
    views: 291,
    clicks: 34,
    createdAt: '2026-12-02T19:00:00.000Z',
  },
  {
    id: '15',
    name: 'Hub USB-C 10-in-1 Pro Dock',
    image: createProductSvg('Pro Dock 10-in-1', 'HDMI 4K • LAN 1Gbps • PD 100W', 'PHỤ KIỆN', '#334155', '#0f172a'),
    description:
      'Bộ mở rộng cổng kết nối vỏ hợp kim nhôm tản nhiệt tốt, biến 1 cổng USB-C thành 10 cổng chuyên dụng gồm HDMI 4K60Hz, mạng LAN Gigabit và khe thẻ SD/TF.',
    category: 'Phụ kiện',
    brand: 'KeyPro',
    price: 990000,
    specs:
      'Xuất hình: HDMI 4K @ 60Hz\nSạc nhanh: USB-C PD Pass-through 100W\nDữ liệu: 3x USB-A 3.2 (10Gbps) + USB-C Data\nMạng & Thẻ: RJ45 1Gbps + SD / MicroSD UHS-II\nChất liệu: Nhôm CNC nguyên khối',
    buyUrl: 'https://www.google.com/search?q=Hub+USB-C+10+in+1',
    sponsored: false,
    views: 214,
    clicks: 27,
    createdAt: '2026-11-27T13:10:00.000Z',
  },
  {
    id: '16',
    name: 'Vòng Tay Sức Khỏe SmartBand 8',
    image: createProductSvg('SmartBand 8', 'Siêu nhẹ 14g • Pin 16 ngày', 'THIẾT BỊ ĐEO', '#db2777', '#500724'),
    description:
      'Thiết kế siêu mỏng nhẹ gần như không cảm giác khi ngủ, màn hình AMOLED 60Hz mượt mà, theo dõi bước chân, nhịp tim và nhắc vận động thông minh.',
    category: 'Thiết bị đeo',
    brand: 'FitPulse',
    price: 890000,
    specs:
      'Màn hình: 1.62 inch AMOLED 60Hz\nTrọng lượng: 14g (chưa dây)\nKháng nước: 5ATM\nTính năng: 150 chế độ thể thao, nhịp tim, giấc ngủ\nPin: 16 ngày (sạc đầy trong 1 giờ)',
    buyUrl: 'https://www.google.com/search?q=Vong+tay+SmartBand+8',
    sponsored: false,
    views: 263,
    clicks: 35,
    createdAt: '2026-11-26T08:45:00.000Z',
  },
];

const DEFAULT_USERS = [
  { id: 1, name: 'Admin Demo', email: 'admin@demo.vn', password: '123456', rank: ROLES.ADMIN },
  { id: 2, name: 'Bùi Thái Thịnh', email: 'thinh.admin@demo.vn', password: '123456', rank: ROLES.ADMIN },
  { id: 3, name: 'Cộng tác viên Demo', email: 'ctv@demo.vn', password: '123456', rank: ROLES.COLLABORATOR },
  { id: 4, name: 'Nguyễn Minh Khôi', email: 'khoi.ctv@demo.vn', password: '123456', rank: ROLES.COLLABORATOR },
  { id: 5, name: 'Trần Thảo Vy', email: 'vy.ctv@demo.vn', password: '123456', rank: ROLES.COLLABORATOR },
  { id: 6, name: 'Người dùng Demo', email: 'user@demo.vn', password: '123456', rank: ROLES.USER },
  { id: 7, name: 'Lê Hoàng Nam', email: 'nam.le@demo.vn', password: '123456', rank: ROLES.USER },
  { id: 8, name: 'Phạm Lan Anh', email: 'lananh@demo.vn', password: '123456', rank: ROLES.USER },
  { id: 9, name: 'Đỗ Thu Hà', email: 'thuha@demo.vn', password: '123456', rank: ROLES.USER },
  { id: 10, name: 'Vũ Quốc Bảo', email: 'quocbao@demo.vn', password: '123456', rank: ROLES.USER },
];

const DEFAULT_REVIEWS = [
  { id: '1', productId: '1', authorName: 'Lê Hoàng Nam', rating: 5, comment: 'Màn hình OLED cực đẹp, máy rất nhẹ mang đi học và làm việc cả ngày không cần mang sạc.', createdAt: '2026-12-06T12:00:00.000Z' },
  { id: '2', productId: '1', authorName: 'Phạm Lan Anh', rating: 4, comment: 'Hiệu năng mượt, build chắc chắn. Giá hơi cao một chút nhưng xứng đáng với chất lượng.', createdAt: '2026-12-06T15:20:00.000Z' },
  { id: '3', productId: '1', authorName: 'Vũ Quốc Bảo', rating: 5, comment: 'Code Docker + Chrome 30 tab vẫn mát rượi, bàn phím gõ rất đã tay.', createdAt: '2026-12-06T18:10:00.000Z' },
  { id: '4', productId: '2', authorName: 'Lê Hoàng Nam', rating: 5, comment: 'Chống ồn rất ấn tượng khi ngồi quán cà phê, đeo 3 tiếng không bị đau tai.', createdAt: '2026-12-05T19:10:00.000Z' },
  { id: '5', productId: '2', authorName: 'Đỗ Thu Hà', rating: 5, comment: 'Pin siêu trâu, cả tuần mới sạc một lần. Âm bass gọn không bị ù.', createdAt: '2026-12-06T09:00:00.000Z' },
  { id: '6', productId: '3', authorName: 'Vũ Quốc Bảo', rating: 5, comment: 'Gõ êm, có núm xoay chỉnh âm lượng cực tiện, kết nối 3 máy chuyển đổi nhanh.', createdAt: '2026-12-05T10:15:00.000Z' },
  { id: '7', productId: '3', authorName: 'Nguyễn Minh Khôi', rating: 4, comment: 'Keycap PBT đẹp, LED sáng đều. Hơi nặng khi bỏ balo nhưng để bàn làm việc quá ổn.', createdAt: '2026-12-05T16:40:00.000Z' },
  { id: '8', productId: '4', authorName: 'Đỗ Thu Hà', rating: 5, comment: 'Cắm 1 sợi dây USB-C vừa xuất hình 4K vừa sạc laptop cực gọn gàng!', createdAt: '2026-12-04T11:45:00.000Z' },
  { id: '9', productId: '4', authorName: 'Trần Thảo Vy', rating: 5, comment: 'Màu sắc chuẩn xác khi chỉnh ảnh Lightroom và Figma, chân đế xoay dọc tiện đọc code.', createdAt: '2026-12-05T08:30:00.000Z' },
  { id: '10', productId: '5', authorName: 'Phạm Lan Anh', rating: 4, comment: 'Chuột rất nhẹ, bấm êm không gây ồn trong văn phòng.', createdAt: '2026-12-03T14:00:00.000Z' },
  { id: '11', productId: '6', authorName: 'Lê Hoàng Nam', rating: 5, comment: 'GPS bắt sóng nhanh khi chạy bộ ngoài trời, pin dùng gần 2 tuần mới cần sạc.', createdAt: '2026-12-04T07:20:00.000Z' },
  { id: '12', productId: '7', authorName: 'Vũ Quốc Bảo', rating: 5, comment: 'Camera zoom 5x cực nét, sạc 100W đầy pin chỉ trong khoảng 25 phút.', createdAt: '2026-12-06T11:00:00.000Z' },
  { id: '13', productId: '7', authorName: 'Phạm Lan Anh', rating: 5, comment: 'Khung Titan cầm nhẹ bất ngờ, màn hình ngoài nắng đọc rất rõ.', createdAt: '2026-12-06T14:50:00.000Z' },
  { id: '14', productId: '8', authorName: 'Nguyễn Minh Khôi', rating: 5, comment: 'Render Blender và chơi game AAA max setting ở QHD rất mượt, quạt tản nhiệt tốt.', createdAt: '2026-12-06T09:45:00.000Z' },
  { id: '15', productId: '9', authorName: 'Đỗ Thu Hà', rating: 4, comment: 'Nhẹ thực sự, mang đi thuyết trình cả ngày không mỏi vai.', createdAt: '2026-12-02T16:10:00.000Z' },
  { id: '16', productId: '10', authorName: 'Trần Thảo Vy', rating: 5, comment: 'Chụp ảnh đêm đẹp tự nhiên không bị bệt màu, máy chạy rất mượt.', createdAt: '2026-12-05T13:25:00.000Z' },
  { id: '17', productId: '11', authorName: 'Người dùng Demo', rating: 4, comment: 'Tầm giá dưới 8 triệu mà có màn 120Hz và 5G nhỏ gọn rất hợp lý.', createdAt: '2026-12-01T19:00:00.000Z' },
  { id: '18', productId: '12', authorName: 'Lê Hoàng Nam', rating: 5, comment: 'Kết nối cùng lúc điện thoại và laptop cực tiện, chống ồn ổn trong tầm giá 2 triệu.', createdAt: '2026-12-04T20:15:00.000Z' },
  { id: '19', productId: '13', authorName: 'Vũ Quốc Bảo', rating: 4, comment: 'Âm lượng lớn so với kích thước nhỏ, mang đi cắm trại rất vui.', createdAt: '2026-12-01T12:30:00.000Z' },
  { id: '20', productId: '14', authorName: 'Nguyễn Minh Khôi', rating: 5, comment: 'Màn cong 34 inch chia 2 cửa sổ VS Code + trình duyệt cực kỳ thoải mái.', createdAt: '2026-12-04T15:00:00.000Z' },
  { id: '21', productId: '15', authorName: 'Phạm Lan Anh', rating: 5, comment: 'Cắm full cổng vẫn ổn định, vỏ nhôm nhìn rất sang và chắc chắn.', createdAt: '2026-12-02T10:00:00.000Z' },
  { id: '22', productId: '16', authorName: 'Đỗ Thu Hà', rating: 5, comment: 'Chưa tới 1 triệu mà theo dõi giấc ngủ và đếm bước chân cực chuẩn, pin trâu.', createdAt: '2026-12-03T08:15:00.000Z' },
];

const DEFAULT_INQUIRIES = [
  {
    id: '1',
    name: 'Nguyễn Minh Tuấn',
    email: 'tuan.partner@novatech.vn',
    organization: 'NovaTech Việt Nam',
    type: 'Tài trợ sản phẩm nổi bật',
    message: 'Hợp tác giới thiệu dòng UltraBook Pro 14 & NovaPhone 16 Pro và gửi máy mẫu cho đội ngũ đánh giá.',
    status: 'Đã liên hệ',
    createdAt: '2026-12-05T09:30:00.000Z',
  },
  {
    id: '2',
    name: 'Trần Ngọc Diệp',
    email: 'diep@soundcore-vn.com',
    organization: 'SoundCore Audio',
    type: 'Gửi sản phẩm đánh giá độc lập',
    message: 'Đề xuất gửi 2 mẫu tai nghe chống ồn mới ra mắt để đăng bài giới thiệu chi tiết trên trang.',
    status: 'Mới',
    createdAt: '2026-12-06T16:00:00.000Z',
  },
  {
    id: '3',
    name: 'Lê Gia Huy',
    email: 'huy.affiliate@visionpro.vn',
    organization: 'VisionPro Display',
    type: 'Hợp tác tiếp thị liên kết (Affiliate)',
    message: 'Đề xuất mức chia sẻ hoa hồng 6% cho các lượt mua màn hình đồ họa và gaming qua link đối tác.',
    status: 'Đã liên hệ',
    createdAt: '2026-12-04T14:20:00.000Z',
  },
  {
    id: '4',
    name: 'Phạm Quỳnh Chi',
    email: 'chi.mkt@fitpulse.vn',
    organization: 'FitPulse Wearables',
    type: 'Quảng cáo thương hiệu',
    message: 'Mong muốn đặt chuyên mục giới thiệu dòng thiết bị đeo thể thao mùa cuối năm.',
    status: 'Mới',
    createdAt: '2026-12-06T20:10:00.000Z',
  },
];

const DEFAULT_SUBSCRIBERS = [
  { id: '1', email: 'docgia01@gmail.com', createdAt: '2026-12-04T08:00:00.000Z' },
  { id: '2', email: 'techlover@outlook.com', createdAt: '2026-12-05T14:20:00.000Z' },
  { id: '3', email: 'sinhvien.cntt@hust.edu.vn', createdAt: '2026-12-05T18:45:00.000Z' },
  { id: '4', email: 'minhquan.dev@gmail.com', createdAt: '2026-12-06T09:10:00.000Z' },
  { id: '5', email: 'thao.designer@gmail.com', createdAt: '2026-12-06T13:30:00.000Z' },
  { id: '6', email: 'hoangnam.review@yahoo.com', createdAt: '2026-12-06T21:05:00.000Z' },
];

function loadList(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Khôi phục dữ liệu mặc định nếu localStorage lỗi
  }
  localStorage.setItem(key, JSON.stringify(fallback));
  return JSON.parse(JSON.stringify(fallback));
}

function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

function enrichProduct(p, reviews) {
  if (!p) return null;
  const matched = reviews.filter((r) => String(r.productId) === String(p.id));
  const reviewCount = matched.length;
  const avgRating = reviewCount
    ? Math.round((matched.reduce((s, r) => s + Number(r.rating || 0), 0) / reviewCount) * 10) / 10
    : 0;
  return {
    ...p,
    category: p.category || 'Khác',
    brand: p.brand || '',
    price: Number(p.price || 0),
    specs: p.specs || '',
    buyUrl: p.buyUrl || '',
    sponsored: Boolean(p.sponsored),
    views: Number(p.views || 0),
    clicks: Number(p.clicks || 0),
    avgRating,
    reviewCount,
  };
}

function formatUser(u) {
  if (!u) return null;
  const rank = Number(u.rank ?? 0);
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    password: null,
    rank,
    roleName: getRoleLabel(rank),
  };
}

function getCurrentUser(users) {
  const token = localStorage.getItem('token') || '';
  if (!token.startsWith('demo-token-')) return null;
  const id = Number(token.replace('demo-token-', ''));
  return users.find((u) => u.id === id) || null;
}

function requireAuth(users) {
  const user = getCurrentUser(users);
  if (!user) throw new Error('Bạn cần đăng nhập để thực hiện chức năng này');
  return user;
}

function requireMinRank(users, minRank, action = 'thực hiện chức năng này') {
  const user = requireAuth(users);
  if (Number(user.rank) < minRank) {
    throw new Error(
      `Bạn không có quyền ${action}. Yêu cầu vai trò tối thiểu: ${getRoleLabel(minRank)}.`
    );
  }
  return user;
}

export async function callDemoGraphQL(query, variables = {}) {
  const q = String(query || '').trim();
  const isMutation = /^\s*mutation\b/i.test(q);
  const users = loadList(USERS_KEY, DEFAULT_USERS);
  const products = loadList(PRODUCTS_KEY, DEFAULT_PRODUCTS);
  const reviews = loadList(REVIEWS_KEY, DEFAULT_REVIEWS);
  const inquiries = loadList(INQUIRIES_KEY, DEFAULT_INQUIRIES);
  const subscribers = loadList(SUBSCRIBERS_KEY, DEFAULT_SUBSCRIBERS);

  if (isMutation) {
    if (/\bsignup\s*\(/.test(q)) {
      const name = String(variables.name || '').trim();
      const email = String(variables.email || '').trim();
      const password = String(variables.password || '');
      if (!name || !email || !password) {
        throw new Error('Vui lòng điền đầy đủ tên, email và mật khẩu');
      }
      const exists = users.some(
        (u) => u.name.toLowerCase() === name.toLowerCase() || u.email.toLowerCase() === email.toLowerCase()
      );
      if (exists) throw new Error('Tên hoặc Email đã bị sử dụng rồi');
      const nextId = users.reduce((max, u) => Math.max(max, Number(u.id) || 0), 0) + 1;
      users.push({ id: nextId, name, email, password, rank: ROLES.USER });
      saveList(USERS_KEY, users);
      return { signup: 'Đăng ký thành công!' };
    }

    if (/\bsignin\s*\(/.test(q)) {
      const tt = String(variables.tt || '').trim();
      const password = String(variables.password || '');
      const found = users.find((u) => (u.name === tt || u.email === tt) && u.password === password);
      if (!found) throw new Error('Sai thông tin đăng nhập');
      return { signin: `demo-token-${found.id}` };
    }

    if (/\bsignout\b/.test(q)) return { signout: true };

    if (/\bbootstrapAdmin\b/.test(q)) {
      const currentUser = requireAuth(users);
      const hasAdmin = users.some((u) => Number(u.rank) === ROLES.ADMIN);
      if (hasAdmin && Number(currentUser.rank) < ROLES.ADMIN) {
        throw new Error('Hệ thống đã có Admin. Vui lòng liên hệ Admin để được cấp quyền!');
      }
      currentUser.rank = ROLES.ADMIN;
      saveList(USERS_KEY, users);
      return { bootstrapAdmin: formatUser(currentUser) };
    }

    if (/\bsetUserRank\s*\(/.test(q)) {
      const currentUser = requireMinRank(users, ROLES.ADMIN, 'phân quyền người dùng');
      const rank = Number(variables.rank);
      if (![ROLES.USER, ROLES.COLLABORATOR, ROLES.ADMIN].includes(rank)) {
        throw new Error('Cấp độ phân quyền không hợp lệ (chỉ chấp nhận 0, 1, 2)');
      }
      const identify = variables.identify || {};
      const target = users.find(
        (u) =>
          (identify.name && u.name === identify.name) ||
          (identify.email && u.email === identify.email)
      );
      if (!target) throw new Error('Không tìm thấy người dùng');
      if (target.id === currentUser.id && rank < ROLES.ADMIN) {
        throw new Error('Bạn không thể tự hạ quyền Admin của chính mình');
      }
      target.rank = rank;
      saveList(USERS_KEY, users);
      return { setUserRank: true };
    }

    if (/\bdeleteUser\s*\(/.test(q)) {
      const currentUser = requireMinRank(users, ROLES.ADMIN, 'xóa người dùng');
      const targetId = Number(variables.id);
      if (targetId === currentUser.id) {
        throw new Error('Bạn không thể tự xóa tài khoản của chính mình');
      }
      const nextUsers = users.filter((u) => u.id !== targetId);
      saveList(USERS_KEY, nextUsers);
      return { deleteUser: nextUsers.length < users.length };
    }

    if (/\baddProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.COLLABORATOR, 'thêm sản phẩm');
      const name = String(variables.name || '').trim();
      if (!name) throw new Error('Tên sản phẩm không được để trống');
      const nextId = String(products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 0) + 1);
      const newProduct = {
        id: nextId,
        name,
        image: variables.image || '',
        description: variables.description || '',
        category: String(variables.category || 'Khác').trim(),
        brand: String(variables.brand || '').trim(),
        price: Math.max(0, Number(variables.price || 0)),
        specs: String(variables.specs || '').trim(),
        buyUrl: String(variables.buyUrl || '').trim(),
        sponsored: Boolean(variables.sponsored),
        views: 0,
        clicks: 0,
        createdAt: new Date().toISOString(),
      };
      products.unshift(newProduct);
      saveList(PRODUCTS_KEY, products);
      return { addProduct: enrichProduct(newProduct, reviews) };
    }

    if (/\beditProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.COLLABORATOR, 'chỉnh sửa sản phẩm');
      const name = String(variables.name || '').trim();
      if (!name) throw new Error('Tên sản phẩm không được để trống');
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) throw new Error('Không tìm thấy sản phẩm');
      target.name = name;
      target.description = variables.description || '';
      if (variables.image !== undefined && variables.image !== null) target.image = variables.image;
      if (variables.category !== undefined && variables.category !== null) target.category = String(variables.category).trim();
      if (variables.brand !== undefined && variables.brand !== null) target.brand = String(variables.brand).trim();
      if (variables.price !== undefined && variables.price !== null) target.price = Math.max(0, Number(variables.price));
      if (variables.specs !== undefined && variables.specs !== null) target.specs = String(variables.specs).trim();
      if (variables.buyUrl !== undefined && variables.buyUrl !== null) target.buyUrl = String(variables.buyUrl).trim();
      if (variables.sponsored !== undefined && variables.sponsored !== null) target.sponsored = Boolean(variables.sponsored);
      saveList(PRODUCTS_KEY, products);
      return { editProduct: enrichProduct(target, reviews) };
    }

    if (/\bdelProduct\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'xóa sản phẩm');
      const nextProducts = products.filter((p) => String(p.id) !== String(variables.id));
      const nextReviews = reviews.filter((r) => String(r.productId) !== String(variables.id));
      saveList(PRODUCTS_KEY, nextProducts);
      saveList(REVIEWS_KEY, nextReviews);
      return { delProduct: nextProducts.length < products.length };
    }

    if (/\brecordProductView\s*\(/.test(q)) {
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) return { recordProductView: 0 };
      target.views = Number(target.views || 0) + 1;
      saveList(PRODUCTS_KEY, products);
      return { recordProductView: target.views };
    }

    if (/\brecordPartnerClick\s*\(/.test(q)) {
      const target = products.find((p) => String(p.id) === String(variables.id));
      if (!target) return { recordPartnerClick: 0 };
      target.clicks = Number(target.clicks || 0) + 1;
      saveList(PRODUCTS_KEY, products);
      return { recordPartnerClick: target.clicks };
    }

    if (/\baddReview\s*\(/.test(q)) {
      const currentUser = getCurrentUser(users);
      const authorName = String(currentUser?.name || variables.authorName || '').trim();
      const comment = String(variables.comment || '').trim();
      const rating = Math.min(5, Math.max(1, Math.round(Number(variables.rating) || 5)));
      if (!authorName) throw new Error('Vui lòng nhập tên của bạn');
      if (!comment) throw new Error('Vui lòng nhập nội dung đánh giá');
      const nextId = String(reviews.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1);
      const item = {
        id: nextId,
        productId: String(variables.productId),
        authorName,
        rating,
        comment,
        createdAt: new Date().toISOString(),
      };
      reviews.unshift(item);
      saveList(REVIEWS_KEY, reviews);
      return { addReview: item };
    }

    if (/\bdelReview\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'xóa đánh giá');
      const next = reviews.filter((r) => String(r.id) !== String(variables.id));
      saveList(REVIEWS_KEY, next);
      return { delReview: next.length < reviews.length };
    }

    if (/\bsubmitInquiry\s*\(/.test(q)) {
      const name = String(variables.name || '').trim();
      const email = String(variables.email || '').trim();
      const message = String(variables.message || '').trim();
      if (!name || !email || !message) {
        throw new Error('Vui lòng điền đầy đủ họ tên, email và nội dung liên hệ');
      }
      const nextId = String(inquiries.reduce((max, i) => Math.max(max, Number(i.id) || 0), 0) + 1);
      const item = {
        id: nextId,
        name,
        email,
        organization: String(variables.organization || '').trim(),
        type: String(variables.type || 'Tài trợ sản phẩm nổi bật').trim(),
        message,
        status: 'Mới',
        createdAt: new Date().toISOString(),
      };
      inquiries.unshift(item);
      saveList(INQUIRIES_KEY, inquiries);
      return { submitInquiry: item };
    }

    if (/\bupdateInquiryStatus\s*\(/.test(q)) {
      requireMinRank(users, ROLES.ADMIN, 'cập nhật trạng thái liên hệ');
      const target = inquiries.find((i) => String(i.id) === String(variables.id));
      if (!target) return { updateInquiryStatus: false };
      target.status = String(variables.status || 'Đã liên hệ');
      saveList(INQUIRIES_KEY, inquiries);
      return { updateInquiryStatus: true };
    }

    if (/\bsubscribeNewsletter\s*\(/.test(q)) {
      const email = String(variables.email || '').trim().toLowerCase();
      if (!email || !email.includes('@')) {
        throw new Error('Vui lòng nhập địa chỉ email hợp lệ');
      }
      if (subscribers.some((s) => s.email.toLowerCase() === email)) {
        return { subscribeNewsletter: 'Email này đã đăng ký nhận bản tin trước đó!' };
      }
      const nextId = String(subscribers.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1);
      subscribers.unshift({ id: nextId, email, createdAt: new Date().toISOString() });
      saveList(SUBSCRIBERS_KEY, subscribers);
      return { subscribeNewsletter: 'Đăng ký nhận bản tin sản phẩm mới thành công!' };
    }

    throw new Error('Thao tác chưa được hỗ trợ ở chế độ Demo');
  }

  const result = {};

  if (/\bme\s*\{/.test(q)) {
    result.me = formatUser(getCurrentUser(users));
  }

  if (/\bproduct\s*\(/.test(q)) {
    const found = products.find((p) => String(p.id) === String(variables.id)) || null;
    result.product = enrichProduct(found, reviews);
  }

  if (/\bproducts\s*\{/.test(q)) {
    result.products = [...products]
      .sort((a, b) => {
        const diff = new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
        return diff !== 0 ? diff : Number(b.id) - Number(a.id);
      })
      .map((p) => enrichProduct(p, reviews));
  }

  if (/\breviews\s*\(/.test(q)) {
    result.reviews = reviews
      .filter((r) => String(r.productId) === String(variables.productId))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }

  if (/\ballReviews\s*\{/.test(q)) {
    result.allReviews = [...reviews].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  if (/\busers\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách người dùng');
    result.users = [...users]
      .sort((a, b) => Number(b.rank) - Number(a.rank) || Number(a.id) - Number(b.id))
      .map(formatUser);
  }

  if (/\binquiries\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách liên hệ đối tác');
    result.inquiries = [...inquiries].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  if (/\bsubscribers\s*\{/.test(q)) {
    requireMinRank(users, ROLES.ADMIN, 'xem danh sách đăng ký bản tin');
    result.subscribers = [...subscribers].sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }

  if (/\bsiteStats\s*\{/.test(q)) {
    const totalReviews = reviews.length;
    const avgRating = totalReviews
      ? Math.round((reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / totalReviews) * 10) / 10
      : 0;
    result.siteStats = {
      totalProducts: products.length,
      totalViews: products.reduce((s, p) => s + Number(p.views || 0), 0),
      totalPartnerClicks: products.reduce((s, p) => s + Number(p.clicks || 0), 0),
      totalReviews,
      totalInquiries: inquiries.length,
      totalSubscribers: subscribers.length,
      avgRating,
    };
  }

  return result;
}
