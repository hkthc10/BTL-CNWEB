import { formatPrice, parseSpecs } from './roles';

const GEMINI_KEY_STORAGE = 'cnweb_gemini_api_key';

export function getSavedGeminiKey() {
  try {
    return localStorage.getItem(GEMINI_KEY_STORAGE) || '';
  } catch {
    return '';
  }
}

export function saveGeminiKey(key) {
  const trimmed = String(key || '').trim();
  if (trimmed) {
    localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
  } else {
    localStorage.removeItem(GEMINI_KEY_STORAGE);
  }
}

function normalizeText(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

function extractBudgetVnd(text) {
  const norm = normalizeText(text);
  // VD: "duoi 5 trieu", "tam 3tr", "duoi 5000000"
  const match = norm.match(/(duoi|khong qua|toi da|tam|khoang|tren|tu)\s*(\d+(?:[.,]\d+)?)\s*(trieu|tr|cu|k|nghin|ngan)?/);
  if (!match) return null;
  const dir = match[1];
  const rawNum = parseFloat(match[2].replace(',', '.'));
  if (Number.isNaN(rawNum)) return null;
  const unit = match[3] || '';
  let amount = rawNum;
  if (unit === 'trieu' || unit === 'tr' || unit === 'cu') {
    amount = rawNum * 1_000_000;
  } else if (unit === 'k' || unit === 'nghin' || unit === 'ngan') {
    amount = rawNum * 1_000;
  } else if (rawNum < 100) {
    amount = rawNum * 1_000_000;
  }
  const mode = dir === 'tren' || dir === 'tu' ? 'min' : dir === 'tam' || dir === 'khoang' ? 'around' : 'max';
  return { mode, amount };
}

function buildCatalogContext(products) {
  return products
    .map(
      (p) =>
        `- [ID:${p.id}] ${p.name} | Danh mục: ${p.category} | Hãng: ${p.brand || 'N/A'} | Giá: ${formatPrice(
          p.price
        )} | Đánh giá: ${p.avgRating}/5 (${p.reviewCount} lượt) | Lượt xem: ${p.views} | Thông số: ${(
          p.specs || ''
        ).replace(/\n/g, '; ')} | Mô tả: ${p.description || ''}`
    )
    .join('\n');
}

async function callGeminiAPI(apiKey, prompt) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.6, maxOutputTokens: 600 },
    }),
  });
  if (!res.ok) {
    throw new Error(`Gemini API lỗi (${res.status})`);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) throw new Error('Không nhận được phản hồi từ Gemini');
  return text.trim();
}

export async function askProductAdvisor(question, products = [], currentProduct = null) {
  const q = String(question || '').trim();
  const norm = normalizeText(q);
  const apiKey = getSavedGeminiKey();

  // Tìm sản phẩm liên quan để gắn thẻ gợi ý (dùng chung cho cả Gemini và AI nội bộ)
  const budget = extractBudgetVnd(q);
  let candidates = [...products];

  if (budget) {
    if (budget.mode === 'max') {
      candidates = candidates.filter((p) => (p.price || 0) > 0 && p.price <= budget.amount);
    } else if (budget.mode === 'min') {
      candidates = candidates.filter((p) => (p.price || 0) >= budget.amount);
    } else {
      candidates = candidates.filter(
        (p) => (p.price || 0) >= budget.amount * 0.6 && (p.price || 0) <= budget.amount * 1.4
      );
    }
  }

  const categoryKeywords = [
    { cat: 'Laptop', keys: ['laptop', 'may tinh xach tay', 'ultrabook', 'lap trinh', 'hoc tap'] },
    { cat: 'Âm thanh', keys: ['tai nghe', 'am thanh', 'anc', 'chong on', 'nghe nhac', 'loa'] },
    { cat: 'Màn hình', keys: ['man hinh', '4k', 'do hoa', 'ips', 'monitor'] },
    { cat: 'Phụ kiện', keys: ['ban phim', 'chuot', 'phu kien', 'co', 'cong thai hoc'] },
    { cat: 'Thiết bị đeo', keys: ['dong ho', 'smartwatch', 'the thao', 'deo', 'gps'] },
    { cat: 'Điện thoại', keys: ['dien thoai', 'smartphone', 'phone'] },
  ];

  const matchedCats = categoryKeywords
    .filter((entry) => entry.keys.some((k) => norm.includes(k)))
    .map((entry) => entry.cat);

  if (matchedCats.length > 0) {
    const byCat = candidates.filter((p) => matchedCats.includes(p.category));
    if (byCat.length > 0) candidates = byCat;
  }

  // Nếu người dùng gõ tên sản phẩm cụ thể
  const byName = products.filter((p) => {
    const pNorm = normalizeText(`${p.name} ${p.brand} ${p.category}`);
    return q
      .split(/\s+/)
      .filter((w) => w.length >= 3)
      .some((w) => pNorm.includes(normalizeText(w)));
  });

  if (norm.includes('re nhat') || norm.includes('gia thap')) {
    candidates.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  } else if (norm.includes('dat nhat') || norm.includes('cao cap')) {
    candidates.sort((a, b) => (b.price || 0) - (a.price || 0));
  } else if (norm.includes('danh gia') || norm.includes('tot nhat') || norm.includes('sao')) {
    candidates.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0) || (b.views || 0) - (a.views || 0));
  } else if (norm.includes('xem nhieu') || norm.includes('pho bien') || norm.includes('hot')) {
    candidates.sort((a, b) => (b.views || 0) - (a.views || 0));
  } else {
    candidates.sort((a, b) => (b.avgRating || 0) - (a.avgRating || 0) || (b.views || 0) - (a.views || 0));
  }

  const recommended = (candidates.length > 0 ? candidates : byName.length > 0 ? byName : products).slice(0, 3);

  // Nếu có Gemini API key -> gọi Gemini thật có ngữ cảnh toàn bộ danh mục sản phẩm (RAG)
  if (apiKey) {
    try {
      const prompt = `Bạn là Trợ lý AI Tư vấn của trang web "Giới thiệu Sản phẩm". Hãy trả lời ngắn gọn, thân thiện, tiếng Việt tự nhiên (tối đa 5 câu, gạch đầu dòng rõ ràng) dựa trên danh mục sản phẩm thật dưới đây:
${buildCatalogContext(products)}
${currentProduct ? `\nNgười dùng đang xem trang chi tiết của: ${currentProduct.name} (${formatPrice(currentProduct.price)}).` : ''}
Câu hỏi của người dùng: "${q}"`;

      const text = await callGeminiAPI(apiKey, prompt);
      return { text, products: recommended, provider: 'Gemini AI' };
    } catch {
      // Tự động dự phòng sang AI nội bộ nếu key lỗi hoặc hết hạn mức
    }
  }

  // Bộ máy AI Tư vấn nội bộ (chạy 100% mượt trên GitHub Pages, không cần key)
  if (norm.includes('duy tri') || norm.includes('hop tac') || norm.includes('tai tro')) {
    return {
      text:
        'Trang web duy trì miễn phí thông qua 3 cơ chế minh bạch: (1) Tiếp thị liên kết từ nút "Xem nơi bán chính hãng", (2) Hợp tác giới thiệu sản phẩm gắn nhãn "Đối tác", và (3) Đội ngũ Cộng tác viên + cộng đồng đánh giá. Bạn có thể vào mục "Hợp tác & Duy trì" để gửi đề xuất trực tiếp!',
      products: [],
      provider: 'Smart AI',
    };
  }

  if (currentProduct && (norm.includes('san pham nay') || norm.includes('dang mua') || norm.includes('tom tat'))) {
    const specs = parseSpecs(currentProduct.specs);
    return {
      text: `Phân tích nhanh "${currentProduct.name}" (${formatPrice(currentProduct.price)}):\n• Điểm nổi bật: ${
        specs[0] ? `${specs[0].label} (${specs[0].value})` : 'Thiết kế tối ưu trong tầm giá'
      }${specs[1] ? `, ${specs[1].label} (${specs[1].value})` : ''}.\n• Độ tin cậy cộng đồng: ${
        currentProduct.avgRating > 0
          ? `${currentProduct.avgRating}/5 sao từ ${currentProduct.reviewCount} đánh giá`
          : 'Sản phẩm mới cập nhật'
      } với ${currentProduct.views} lượt xem.\n• Gợi ý: Bạn có thể bấm "⚖ Thêm so sánh" để đối chiếu trực tiếp với các sản phẩm cùng danh mục.`,
      products: [currentProduct],
      provider: 'Smart AI',
    };
  }

  if (norm.includes('so sanh')) {
    const pair = recommended.slice(0, 2);
    if (pair.length >= 2) {
      return {
        text: `So sánh nhanh 2 lựa chọn nổi bật:\n• ${pair[0].name} (${formatPrice(pair[0].price)}) — ${pair[0].category}, ★ ${pair[0].avgRating || 'Mới'}, ${pair[0].views} lượt xem.\n• ${pair[1].name} (${formatPrice(pair[1].price)}) — ${pair[1].category}, ★ ${pair[1].avgRating || 'Mới'}, ${pair[1].views} lượt xem.\nBạn có thể mở mục "So sánh" trên thanh menu để đối chiếu từng dòng thông số chi tiết!`,
        products: pair,
        provider: 'Smart AI',
      };
    }
  }

  if (budget) {
    if (candidates.length === 0) {
      return {
        text: `Hiện chưa có sản phẩm nào khớp chính xác mức ngân sách ${formatPrice(
          budget.amount
        )}. Dưới đây là các sản phẩm có mức giá gần nhất để bạn tham khảo:`,
        products: [...products].sort((a, b) => (a.price || 0) - (b.price || 0)).slice(0, 3),
        provider: 'Smart AI',
      };
    }
    return {
      text: `Với ngân sách bạn yêu cầu (${formatPrice(budget.amount)}), tôi tìm thấy ${
        candidates.length
      } sản phẩm phù hợp nhất, nổi bật là ${recommended
        .map((p) => `${p.name} (${formatPrice(p.price)})`)
        .join(', ')}:`,
      products: recommended,
      provider: 'Smart AI',
    };
  }

  if (matchedCats.length > 0) {
    return {
      text: `Dựa trên nhu cầu về nhóm ${matchedCats.join(', ')}, đây là các lựa chọn được đánh giá cao và nhiều người quan tâm nhất hiện tại:`,
      products: recommended,
      provider: 'Smart AI',
    };
  }

  if (norm.includes('danh gia') || norm.includes('tot nhat') || norm.includes('sao')) {
    return {
      text: `Top sản phẩm có điểm đánh giá cộng đồng cao nhất trên hệ thống hiện nay:`,
      products: recommended,
      provider: 'Smart AI',
    };
  }

  if (norm.includes('lam viec') || norm.includes('lap trinh') || norm.includes('hoc')) {
    const workSet = products
      .filter((p) => ['Laptop', 'Màn hình', 'Phụ kiện'].includes(p.category))
      .slice(0, 3);
    return {
      text: `Combo thiết bị tối ưu cho học tập, làm việc và lập trình được đề xuất từ danh mục hiện có:`,
      products: workSet.length > 0 ? workSet : recommended,
      provider: 'Smart AI',
    };
  }

  return {
    text: `Tôi đã lọc ra ${recommended.length} sản phẩm nổi bật phù hợp nhất với yêu cầu của bạn. Bạn có thể hỏi thêm theo mức giá (VD: "dưới 5 triệu"), danh mục ("tai nghe chống ồn") hoặc yêu cầu so sánh!`,
    products: recommended,
    provider: 'Smart AI',
  };
}

export async function analyzeProductWithAI(product, reviews = []) {
  const apiKey = getSavedGeminiKey();
  const specs = parseSpecs(product.specs);

  if (apiKey) {
    try {
      const prompt = `Phân tích ngắn gọn bằng tiếng Việt sản phẩm sau để giúp người dùng quyết định mua:
- Tên: ${product.name}
- Danh mục: ${product.category}, Thương hiệu: ${product.brand || 'Chưa rõ'}
- Giá tham khảo: ${formatPrice(product.price)}
- Thông số: ${product.specs || 'Chưa có'}
- Mô tả: ${product.description || 'Chưa có'}
- Đánh giá cộng đồng: ${product.avgRating}/5 (${reviews.length} nhận xét)
Hãy trả lời đúng 3 gạch đầu dòng ngắn gọn:
1) Điểm mạnh nổi bật
2) Phù hợp với ai
3) Lưu ý trước khi chọn mua`;

      const text = await callGeminiAPI(apiKey, prompt);
      return { text, provider: 'Gemini AI' };
    } catch {
      // Fallback sang phân tích cục bộ
    }
  }

  const strength =
    specs.length >= 2
      ? `${specs[0].label} (${specs[0].value}) kết hợp ${specs[1].label} (${specs[1].value})`
      : product.description?.slice(0, 110) || 'Cân bằng tốt giữa thiết kế và hiệu năng';

  const audienceMap = {
    Laptop: 'Sinh viên CNTT, lập trình viên, nhân viên văn phòng cần tính di động cao.',
    'Âm thanh': 'Người làm việc tại quán cà phê, văn phòng mở hoặc yêu thích âm thanh chi tiết.',
    'Màn hình': 'Designer, lập trình viên, người làm việc đa nhiệm cần không gian hiển thị sắc nét.',
    'Phụ kiện': 'Người dùng máy tính thường xuyên muốn nâng cao trải nghiệm gõ và bảo vệ cổ tay.',
    'Thiết bị đeo': 'Người yêu thích thể thao, chạy bộ và theo dõi chỉ số sức khỏe hằng ngày.',
  };

  const audience =
    audienceMap[product.category] ||
    'Người dùng tìm kiếm sản phẩm chính hãng có thông số minh bạch trong tầm giá.';

  const verdict =
    product.avgRating >= 4.5
      ? `Được cộng đồng đánh giá rất cao (${product.avgRating}/5 sao từ ${product.reviewCount} lượt). Nên so sánh thêm giá tại đối tác trước khi đặt mua.`
      : product.reviewCount > 0
      ? `Đạt mức ${product.avgRating}/5 sao (${product.reviewCount} đánh giá). Hãy xem kỹ bảng thông số và so sánh với 1–2 mẫu cùng phân khúc.`
      : 'Sản phẩm mới cập nhật chưa có nhiều đánh giá — bạn nên dùng tính năng So sánh để đối chiếu thông số với các sản phẩm cùng tầm giá.';

  return {
    text: `• Điểm mạnh nổi bật: ${strength}.\n• Phù hợp với ai: ${audience}\n• Nhận định & Lưu ý: ${verdict}`,
    provider: 'Smart AI',
  };
}

export async function generateProductDraftWithAI(name, category, brand = '') {
  const trimmedName = String(name || '').trim();
  const apiKey = getSavedGeminiKey();

  if (apiKey && trimmedName) {
    try {
      const prompt = `Viết nội dung giới thiệu sản phẩm bằng tiếng Việt cho:
- Tên: ${trimmedName}
- Danh mục: ${category}
- Thương hiệu: ${brand || 'Chính hãng'}
Trả về đúng định dạng JSON (không markdown):
{"description": "2 câu mô tả hấp dẫn, thực tế", "specs": "4 dòng thông số dạng Tên: Giá trị phân cách bằng \\n"}`;

      const raw = await callGeminiAPI(apiKey, prompt);
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.description && parsed.specs) {
          return { ...parsed, provider: 'Gemini AI' };
        }
      }
    } catch {
      // Fallback sang mẫu thông minh theo danh mục
    }
  }

  const brandText = brand ? ` đến từ thương hiệu ${brand}` : '';
  const templates = {
    Laptop: {
      description: `${trimmedName}${brandText} sở hữu thiết kế mỏng nhẹ hiện đại, hiệu năng ổn định cho học tập, lập trình và công việc văn phòng.\nMàn hình sắc nét cùng thời lượng pin dài giúp bạn làm việc linh hoạt cả ngày.`,
      specs:
        'Màn hình: 14 inch Full HD+ / OLED\nVi xử lý: Core Ultra / Ryzen thế hệ mới\nRAM / SSD: 16GB / 512GB NVMe\nPin & Trọng lượng: 12-15 giờ • ~1.3 kg',
    },
    'Âm thanh': {
      description: `${trimmedName}${brandText} mang đến chất âm cân bằng, dải bass chắc gọn và khả năng lọc ồn môi trường hiệu quả.\nThiết kế đeo êm ái cùng kết nối Bluetooth ổn định phù hợp cho cả làm việc lẫn giải trí.`,
      specs:
        'Chống ồn: ANC chủ động\nKết nối: Bluetooth 5.3 / 5.4\nThời lượng pin: Lên đến 35 giờ\nTính năng: Sạc nhanh USB-C, micro đàm thoại rõ nét',
    },
    'Màn hình': {
      description: `${trimmedName}${brandText} cung cấp không gian hiển thị rộng rãi với độ chính xác màu cao và góc nhìn rộng.\nThiết kế viền mỏng hiện đại hỗ trợ đa dạng cổng kết nối cho góc làm việc gọn gàng.`,
      specs:
        'Kích thước: 27 inch tấm nền IPS\nĐộ phân giải: 2K QHD / 4K UHD\nĐộ phủ màu: 99% sRGB\nCổng kết nối: USB-C, HDMI, DisplayPort',
    },
    'Phụ kiện': {
      description: `${trimmedName}${brandText} được hoàn thiện chắc chắn với thiết kế công thái học tối ưu cho thao tác chính xác và thoải mái.\nHỗ trợ kết nối đa thiết bị linh hoạt cùng thời lượng pin ấn tượng.`,
      specs:
        'Kết nối: Bluetooth + Wireless 2.4GHz + USB-C\nTương thích: Windows, macOS, Linux\nThiết kế: Công thái học bền bỉ\nThời lượng pin: Sử dụng liên tục nhiều tuần',
    },
    'Thiết bị đeo': {
      description: `${trimmedName}${brandText} tích hợp cảm biến theo dõi sức khỏe 24/7 cùng nhiều chế độ luyện tập thể thao chuyên nghiệp.\nMàn hình sáng rõ ngoài trời và khả năng kháng nước bền bỉ.`,
      specs:
        'Màn hình: AMOLED sắc nét\nCảm biến: Nhịp tim, SpO2, Giấc ngủ\nKháng nước: 5ATM\nPin: 10-14 ngày sử dụng tiêu chuẩn',
    },
  };

  const chosen = templates[category] || {
    description: `${trimmedName}${brandText} là sản phẩm nổi bật trong phân khúc ${category}, cân bằng giữa thiết kế hiện đại, độ bền cao và trải nghiệm sử dụng thực tế.`,
    specs: `Danh mục: ${category}\nThương hiệu: ${brand || 'Chính hãng'}\nBảo hành: 12 tháng chính hãng\nTình trạng: Mới 100% nguyên hộp`,
  };

  return { ...chosen, provider: 'Smart AI' };
}
