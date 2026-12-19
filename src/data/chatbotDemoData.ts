export type ChatbotIndustryId = 'fashion' | 'spa' | 'b2b';

export interface ChatbotProductCard {
  id: string;
  name: string;
  price: string;
  originalPrice?: string;
  image: string;
  tag: string;
  sizes?: string[];
  recommendedSize?: string;
}

export interface ChatbotRichAttachment {
  type: 'products' | 'spa_booking' | 'b2b_lead';
  products?: ChatbotProductCard[];
  defaultService?: string;
  suggestedQuoteTitle?: string;
}

export interface ChatbotIndustryConfig {
  id: ChatbotIndustryId;
  tabLabel: string;
  shortLabel: string;
  assistantName: string;
  shopSubtitle: string;
  greeting: string;
  quickReplies: string[];
  placeholder: string;
}

export interface ChatbotPlanItem {
  id: string;
  name: string;
  badge?: string;
  price: string;
  unit?: string;
  featured?: boolean;
  features: string[];
  ctaLabel: string;
  serviceValue: string;
}

export const CHATBOT_DEMO_IMAGES = {
  trenchCoat: '/src/assets/images/p6_kova_coat_1797595463513.jpg',
  blazer: '/src/assets/images/p6_kova_blazer_1797595461101.jpg',
  knitTop: '/src/assets/images/p6_kova_knit_1797595463629.jpg',
  spaHero: '/src/assets/images/p2_spa_anyen_1797486051123.jpg',
};

export const HERO_PREVIEW_PRODUCT: ChatbotProductCard = {
  id: 'hero-kova-coat',
  name: 'Áo Khoác Trench Dáng Dài Kova',
  price: '1.290.000đ',
  originalPrice: '1.590.000đ',
  image: CHATBOT_DEMO_IMAGES.trenchCoat,
  tag: 'Gợi ý chuẩn size M',
  sizes: ['S', 'M', 'L'],
  recommendedSize: 'M',
};

export const CHATBOT_INDUSTRIES: ChatbotIndustryConfig[] = [
  {
    id: 'fashion',
    tabLabel: 'Shop Thời Trang',
    shortLabel: 'Thời trang',
    assistantName: 'Trợ lý KOVA Studio',
    shopSubtitle: 'Tư vấn size · Gợi ý sản phẩm · Chốt đơn',
    greeting:
      'Chào bạn! Mình là trợ lý AI của KOVA Studio. Bạn cần tìm mẫu áo khoác, chọn size theo chiều cao hay kiểm tra ưu đãi hôm nay ạ?',
    quickReplies: [
      'Áo này cao 1m65 mặc size gì?',
      'Gợi ý mẫu blazer công sở đẹp',
      'Phí ship và chính sách đổi size?',
    ],
    placeholder: 'Nhập câu hỏi (VD: Cao 1m62 nặng 52kg mặc size nào?)...',
  },
  {
    id: 'spa',
    tabLabel: 'Spa / Đặt Lịch',
    shortLabel: 'Spa · Đặt lịch',
    assistantName: 'Trợ lý An Yên Spa',
    shopSubtitle: 'Tư vấn liệu trình · Giữ lịch trống 24/7',
    greeting:
      'Chào bạn đến với An Yên Spa! Mình có thể báo giá liệu trình và giữ khung giờ trống ngay trong khung chat này cho bạn.',
    quickReplies: [
      'Còn lịch trống chiều nay không?',
      'Bảng giá gội đầu dưỡng sinh & chăm sóc da',
      'Đặt lịch 2 người cuối tuần',
    ],
    placeholder: 'Nhập câu hỏi (VD: 16h chiều nay còn trống gội đầu không?)...',
  },
  {
    id: 'b2b',
    tabLabel: 'Báo Giá Doanh Nghiệp (B2B)',
    shortLabel: 'Báo giá B2B',
    assistantName: 'Trợ lý Kinh Doanh B2B',
    shopSubtitle: 'Khóa bảng giá sỉ · Thu thập SĐT tự động',
    greeting:
      'Chào anh/chị! Em là trợ lý AI báo giá sỉ & doanh nghiệp. Anh/chị cần nhận bảng chiết khấu theo số lượng hay file báo giá PDF xuất VAT ạ?',
    quickReplies: [
      'Nhận báo giá sỉ',
      'Chiết khấu đơn từ 100 sản phẩm?',
      'Có xuất hóa đơn VAT & giao toàn quốc không?',
    ],
    placeholder: 'Nhập nhu cầu (VD: Báo giá sỉ 200 bộ giao Hà Nội)...',
  },
];

const FASHION_PRODUCTS: ChatbotProductCard[] = [
  {
    id: 'prod-coat',
    name: 'Áo Khoác Trench Dáng Dài Kova',
    price: '1.290.000đ',
    originalPrice: '1.590.000đ',
    image: CHATBOT_DEMO_IMAGES.trenchCoat,
    tag: 'Bán chạy · Sẵn kho',
    sizes: ['S', 'M', 'L'],
    recommendedSize: 'M',
  },
  {
    id: 'prod-blazer',
    name: 'Blazer Tailoring Cổ Điển Form Đứng',
    price: '980.000đ',
    originalPrice: '1.150.000đ',
    image: CHATBOT_DEMO_IMAGES.blazer,
    tag: 'Công sở cao cấp',
    sizes: ['S', 'M', 'L'],
    recommendedSize: 'M',
  },
  {
    id: 'prod-knit',
    name: 'Áo Len Dệt Kim Merino Mềm Mịn',
    price: '540.000đ',
    image: CHATBOT_DEMO_IMAGES.knitTop,
    tag: 'Dễ phối đồ',
    sizes: ['S', 'M', 'L'],
  },
];

function extractHeightAndWeight(text: string): { heightCm?: number; weightKg?: number } {
  const normalized = text.toLowerCase();
  const heightMatch = normalized.match(/1\s*m\s*(\d{2})|(\d{3})\s*cm/);
  const weightMatch = normalized.match(/(\d{2,3})\s*(kg|kí|ký|can|cân)/);

  let heightCm: number | undefined;
  if (heightMatch) {
    heightCm = heightMatch[1] ? 100 + Number(heightMatch[1]) : Number(heightMatch[2]);
  }
  const weightKg = weightMatch ? Number(weightMatch[1]) : undefined;
  return { heightCm, weightKg };
}

function recommendClothingSize(heightCm?: number, weightKg?: number): 'S' | 'M' | 'L' {
  if (weightKg !== undefined) {
    if (weightKg <= 49) return 'S';
    if (weightKg <= 60) return 'M';
    return 'L';
  }
  if (heightCm !== undefined) {
    if (heightCm <= 158) return 'S';
    if (heightCm <= 168) return 'M';
    return 'L';
  }
  return 'M';
}

export function resolveChatbotReply(
  industry: ChatbotIndustryId,
  rawInput: string,
): { text: string; attachment?: ChatbotRichAttachment } {
  const q = rawInput.trim().toLowerCase();

  if (industry === 'fashion') {
    const { heightCm, weightKg } = extractHeightAndWeight(q);
    if (
      q.includes('size') ||
      q.includes('1m') ||
      q.includes('kg') ||
      q.includes('mặc') ||
      heightCm !== undefined ||
      weightKg !== undefined
    ) {
      const size = recommendClothingSize(heightCm, weightKg);
      const specText =
        heightCm && weightKg
          ? `cao ${(heightCm / 100).toFixed(2).replace('.', 'm')} nặng ${weightKg}kg`
          : heightCm
            ? `cao ${(heightCm / 100).toFixed(2).replace('.', 'm')}`
            : weightKg
              ? `nặng ${weightKg}kg`
              : 'cao 1m65';

      return {
        text: `Với dáng ${specText}, bạn mặc chuẩn size ${size} (form vừa vai, tôn dáng gọn). Shop đang sẵn mẫu bán chạy nhất kèm giá niêm yết bên dưới:`,
        attachment: {
          type: 'products',
          products: [
            { ...FASHION_PRODUCTS[0], tag: `Chuẩn size ${size}`, recommendedSize: size },
            { ...FASHION_PRODUCTS[1], tag: `Sẵn size ${size}`, recommendedSize: size },
          ],
        },
      };
    }

    if (q.includes('blazer') || q.includes('công sở') || q.includes('gợi ý') || q.includes('mẫu')) {
      return {
        text: 'Dạ 2 mẫu công sở đứng form được khách chọn nhiều nhất tuần này đều sẵn hàng đủ size S–L, bạn bấm đặt nhanh ngay bên dưới nhé:',
        attachment: {
          type: 'products',
          products: [FASHION_PRODUCTS[1], FASHION_PRODUCTS[2]],
        },
      };
    }

    if (q.includes('ship') || q.includes('đổi') || q.includes('giao') || q.includes('bảo hành')) {
      return {
        text: 'Shop freeship toàn quốc cho đơn từ 699.000đ (nội thành giao 2–4h) và hỗ trợ đổi size miễn phí tại nhà trong 7 ngày. Bạn muốn xem thêm mẫu bán chạy không ạ?',
        attachment: {
          type: 'products',
          products: [FASHION_PRODUCTS[0]],
        },
      };
    }

    return {
      text: 'Dạ shop có sẵn đầy đủ mẫu thu đông & công sở với giá khóa chuẩn trên hệ thống. Bạn cho mình chiều cao/cân nặng để chọn đúng size, hoặc bấm chọn nhanh mẫu bên dưới:',
      attachment: {
        type: 'products',
        products: [FASHION_PRODUCTS[0], FASHION_PRODUCTS[1]],
      },
    };
  }

  if (industry === 'spa') {
    if (
      q.includes('bảng giá') ||
      q.includes('giá') ||
      q.includes('gội đầu') ||
      q.includes('chăm sóc da') ||
      q.includes('dịch vụ')
    ) {
      return {
        text: 'Bảng giá niêm yết tại An Yên Spa: Gội đầu dưỡng sinh 60 phút (189.000đ) · Chăm sóc da phục hồi chuyên sâu (390.000đ) · Massage cổ vai gáy trị liệu (250.000đ). Bạn chọn giờ giữ lịch ngay bên dưới nhé:',
        attachment: {
          type: 'spa_booking',
          defaultService: 'Gội đầu dưỡng sinh 60p (189k)',
        },
      };
    }

    if (q.includes('2 người') || q.includes('cuối tuần') || q.includes('nhóm')) {
      return {
        text: 'Cuối tuần An Yên Spa còn phòng đôi riêng tư khung 10:00, 14:30 và 17:00 (tặng trà thảo mộc cho nhóm 2 khách). Bạn chọn lịch nhanh bên dưới để mình khóa suất ngay:',
        attachment: {
          type: 'spa_booking',
          defaultService: 'Combo 2 khách · Phòng đôi (350k)',
        },
      };
    }

    return {
      text: 'Chiều nay An Yên Spa còn trống khung 14:00, 16:00 và 18:30 (không cần cọc trước). Bạn chọn dịch vụ & khung giờ ngay trong form bên dưới để mình giữ chỗ nhé:',
      attachment: {
        type: 'spa_booking',
        defaultService: 'Chăm sóc da chuyên sâu (390k)',
      },
    };
  }

  // B2B Quote industry
  if (q.includes('vat') || q.includes('hóa đơn') || q.includes('toàn quốc') || q.includes('giao')) {
    return {
      text: 'Bên em xuất đầy đủ hóa đơn VAT 8%/10%, hợp đồng doanh nghiệp và giao chành xe / chuyển phát toàn quốc trong 24–48h. Anh/chị để lại SĐT Zalo để nhận ngay bộ hồ sơ năng lực & bảng giá PDF:',
      attachment: {
        type: 'b2b_lead',
        suggestedQuoteTitle: 'Hồ sơ năng lực + Báo giá có VAT',
      },
    };
  }

  if (q.includes('100') || q.includes('chiết khấu') || q.includes('số lượng')) {
    return {
      text: 'Mức chiết khấu sỉ khóa chuẩn: Từ 30 SP (-15%) · Từ 100 SP (-24% + miễn phí in logo) · Từ 300 SP (-32% + hỗ trợ công nợ). Anh/chị nhập SĐT Zalo bên dưới để nhận bảng giá chi tiết theo SKU trong 2 phút:',
      attachment: {
        type: 'b2b_lead',
        suggestedQuoteTitle: 'Bảng chiết khấu đơn từ 100 SP',
      },
    };
  }

  return {
    text: 'Dạ bảng giá sỉ B2B hiện chiết khấu từ 15% đến 32% tùy số lượng, hỗ trợ in thương hiệu riêng & xuất VAT đầy đủ. Anh/chị điền nhanh SĐT Zalo bên dưới để AI chuyển thẳng file báo giá PDF và lưu về phòng kinh doanh:',
    attachment: {
      type: 'b2b_lead',
      suggestedQuoteTitle: 'Nhận file báo giá sỉ B2B (PDF)',
    },
  };
}

export const CHATBOT_PLANS: ChatbotPlanItem[] = [
  {
    id: 'starter',
    name: 'Gói Khởi Đầu (Add-on Web)',
    price: '149.000đ',
    unit: '/ tháng',
    features: [
      '1.500 tin nhắn AI / tháng',
      'Học tối đa 20 trang tài liệu / 50 sản phẩm (PDF, Excel, FAQ)',
      'Khóa giá chuẩn theo bảng giá gốc — Tự chuyển chủ shop khi ngoài tài liệu',
      'Tự động xin SĐT & tùy chỉnh màu, logo theo shop',
    ],
    ctaLabel: 'Chọn gói này',
    serviceValue: 'AI Chatbot — Gói Khởi Đầu (149k/tháng)',
  },
  {
    id: 'pro',
    name: 'Gói Chốt Đơn Pro',
    badge: 'Phổ biến nhất',
    price: '299.000đ',
    unit: '/ tháng',
    featured: true,
    features: [
      '5.000 tin nhắn AI / tháng',
      'Học tối đa 100 trang tài liệu / 300 sản phẩm',
      'Gợi ý thẻ sản phẩm kèm ảnh, giá & đặt lịch hẹn ngay trong chat',
      'Chủ shop tiếp quản chat 1 chạm (Human Takeover)',
    ],
    ctaLabel: 'Đăng ký dùng thử',
    serviceValue: 'AI Chatbot — Gói Chốt Đơn Pro (299k/tháng)',
  },
  {
    id: 'enterprise',
    name: 'Gói Doanh Nghiệp (Riêng)',
    price: 'Liên hệ báo giá',
    features: [
      'Hạn mức tài liệu & sản phẩm theo gói thỏa thuận (không giới hạn chuẩn)',
      'Kết nối đa kênh (Web, Fanpage, Zalo OA)',
      'Đồng bộ kho hàng & CRM riêng theo API',
      'Hỗ trợ kỹ thuật & tinh chỉnh kịch bản ưu tiên 1-1',
    ],
    ctaLabel: 'Nhận tư vấn riêng',
    serviceValue: 'AI Chatbot — Gói Doanh Nghiệp (Riêng)',
  },
];
