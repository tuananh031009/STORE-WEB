export type TemplateTier = 'free' | 'pro';
export type TemplateCategoryGroup = 'personal_edu' | 'retail_wholesale' | 'service_fb';
export type TemplateLayoutType =
  | 'portfolio'
  | 'teacher_basic'
  | 'menu_basic'
  | 'wholesale'
  | 'tech'
  | 'fashion'
  | 'cosmetics'
  | 'teacher_pro'
  | 'booking'
  | 'food_order'
  | 'product_launch'
  | 'app_showcase'
  | 'flagship_luxury'
  | 'brand_showcase';

export type TemplateCategoryId = 'all' | 'fashion' | 'tech' | 'cosmetics' | 'personal_edu' | 'service_fb';

export interface WholesaleTier {
  minQty: number;
  label: string;
  unitPrice: number;
  discountLabel?: string;
}

export interface ProductTopping {
  id: string;
  name: string;
  price: number;
}

export interface StoreProduct {
  id: string;
  sku: string;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  image: string;
  imageFit?: 'cover' | 'contain';
  shortDesc: string;
  soldCount: number;
  stockCount: number;
  colors?: { name: string; hex: string }[];
  sizes?: string[];
  toppings?: ProductTopping[];
  allowCustomerNote?: boolean;
  caloriesLabel?: string;
  specs?: Record<string, string>;
  wholesaleTiers?: WholesaleTier[];
  comboOffer?: {
    title: string;
    extraItem: string;
    comboPrice: number;
    savings: number;
  };
  rating?: number;
  reviewCount?: number;
  reviewSnippet?: {
    author: string;
    skinType: string;
    comment: string;
  };
  badgeText?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  client: string;
  category: string;
  year: string;
  summary: string;
  deliverables: string[];
  resultMetric: string;
  image: string;
}

export interface PortfolioTemplateData {
  ownerName: string;
  roleTitle: string;
  location: string;
  availabilityLabel: string;
  bio: string;
  zaloPhone: string;
  skills: { name: string; level: string; desc: string }[];
  projects: PortfolioProject[];
  socials: { label: string; handle: string; url: string }[];
}

export interface TeacherBasicData {
  teacherName: string;
  headline: string;
  experienceBadge: string;
  credentials: string[];
  bio: string;
  zaloPhone: string;
  schedule: {
    id: string;
    className: string;
    format: 'Online' | 'Offline';
    days: string;
    time: string;
    slotsLeft: number;
    level: string;
  }[];
  freeMaterials: {
    id: string;
    title: string;
    format: string;
    pages: string;
    summary: string;
  }[];
  testimonials: {
    student: string;
    achievement: string;
    quote: string;
  }[];
}

export interface MenuBasicData {
  shopName: string;
  tagline: string;
  openHours: string;
  address: string;
  zaloPhone: string;
  hotlineDisplay: string;
  items: {
    id: string;
    name: string;
    category: string;
    price: number;
    desc: string;
    tag?: string;
  }[];
}

export interface TeacherProCourse {
  id: string;
  sku: string;
  title: string;
  type: 'Khóa Video' | 'Tài Liệu PDF' | 'Combo Luyện Đề';
  price: number;
  originalPrice?: number;
  durationLabel: string;
  studentsCount: number;
  shortDesc: string;
  badgeText?: string;
  syllabus: { session: string; topic: string; duration: string }[];
}

export interface TeacherProData {
  teacherName: string;
  academyName: string;
  credentialsLine: string;
  bio: string;
  zaloPhone: string;
  bankInfo: {
    bankName: string;
    accountNo: string;
    accountName: string;
  };
  courses: TeacherProCourse[];
}

export interface SpaBookingService {
  id: string;
  name: string;
  group: 'Chăm sóc da' | 'Gội đầu dưỡng sinh' | 'Nail';
  durationMinutes: number;
  price: number;
  originalPrice?: number;
  shortDesc: string;
  popular?: boolean;
}

export interface SpaBookingData {
  spaName: string;
  tagline: string;
  address: string;
  openHours: string;
  zaloPhone: string;
  depositAmount: number;
  timeSlots: { time: string; available: boolean }[];
  services: SpaBookingService[];
}

export interface StoreBrandTheme {
  promoBg: string;
  heroBg: string;
  accentText: string;
  primaryBtn: string;
  softSurface: string;
  badgePill: string;
  flashSaleTitle: string;
  storeAddress: string;
  storeHotline: string;
}

export interface StoreHeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  image: string;
  targetCategory?: string;
  targetProductId?: string;
}

export interface StoreTemplate {
  id:
    | 'portfolio-free'
    | 'teacher-free'
    | 'cafe-menu-free'
    | 'wholesale-fashion'
    | 'tech-store'
    | 'local-brand'
    | 'cosmetics'
    | 'teacher-pro'
    | 'spa-booking'
    | 'food-order'
    | 'product-launch'
    | 'app-showcase'
    | 'flagship-luxury'
    | 'brand-showcase';
  code: 'F1' | 'F2' | 'F3' | 'A1' | 'A2' | 'B1' | 'B2' | 'P1' | 'P2' | 'P3' | 'P4' | 'P5' | 'P6' | 'P7';
  tier: TemplateTier;
  categoryGroup: TemplateCategoryGroup;
  layoutType: TemplateLayoutType;
  badgePrice: string;
  upgradeHint?: string;
  upgradeTargetCode?: StoreTemplate['code'];
  name: string;
  subtitle: string;
  categoryId: Exclude<TemplateCategoryId, 'all'>;
  categoryLabel: string;
  formIndustryValue: string;
  storeBrandName: string;
  storeDomain: string;
  storeTagline: string;
  accentColor: string;
  brandTheme: StoreBrandTheme;
  heroImage: string;
  showcaseBanner: string;
  rentalPriceLabel: string;
  features: [string, string, string];
  storeCategories: string[];
  heroSlides: StoreHeroSlide[];
  products: StoreProduct[];
  portfolioData?: PortfolioTemplateData;
  teacherBasicData?: TeacherBasicData;
  menuBasicData?: MenuBasicData;
  teacherProData?: TeacherProData;
  bookingData?: SpaBookingData;
}

export interface DemoOrderRecord {
  code: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  paymentMethod: 'VietQR' | 'COD' | 'Zalo';
  total: number;
  statusStep: 1 | 2 | 3 | 4;
  itemsSummary: string;
}

export const IMAGES = {
  wholesaleLinen: '/src/assets/images/wholesale_linen_set_1797407462570.jpg',
  localBrandTrench: '/src/assets/images/local_brand_trench_1797407459764.jpg',
  techSmartphone: '/assets/aistudio/iphone-14-pro-max-128gb-cu-tim_1723016801_28b08f37.webp',
  techHeadphones: '/src/assets/images/tech_wireless_headphones_1797407464809.jpg',
  cosmeticSerum: '/src/assets/images/cosmetic_serum_dropper_1797407466145.jpg',
  cosmeticSunscreen: '/src/assets/images/cosmetic_sunscreen_set_1797407464309.jpg',
  demoWholesaleBanner: '/src/assets/images/demo_web_wholesale_fashion_1797409805562.jpg',
  demoTechBanner: '/src/assets/images/demo_web_tech_store_1797409803369.jpg',
  demoCosmeticsBanner: '/src/assets/images/demo_web_cosmetics_store_1797409805071.jpg',
  f1PortfolioStudio: '/src/assets/images/f1_portfolio_studio_1797486045933.jpg',
  f2TeacherIelts: '/src/assets/images/f2_teacher_ielts_1797486049911.jpg',
  f3CafeGocPho: '/src/assets/images/f3_cafe_gocpho_1797486049570.jpg',
  p1TeacherMathPro: '/src/assets/images/p1_teacher_math_pro_1797486050808.jpg',
  p2SpaAnYen: '/src/assets/images/p2_spa_anyen_1797486051123.jpg',
  p3FoodHealthy: '/src/assets/images/p3_food_healthy_1797486051732.jpg',
  p4ProductHero: '/src/assets/images/p4_product_hero_1797555336509.jpg',
  p4ProductFilter: '/src/assets/images/p4_product_filter_1797555337924.jpg',
  p4ProductLifestyle: '/src/assets/images/p4_product_lifestyle_1797555339080.jpg',
  p5AppLifestyle: '/src/assets/images/p5_app_lifestyle_1797555337988.jpg',
  p6KovaHero: '/src/assets/images/p6_kova_hero_1797595460770.jpg',
  p6KovaCoat: '/src/assets/images/p6_kova_coat_1797595463513.jpg',
  p6KovaBlazer: '/src/assets/images/p6_kova_blazer_1797595461101.jpg',
  p6KovaKnit: '/src/assets/images/p6_kova_knit_1797595463629.jpg',
  p6KovaShirt: '/src/assets/images/p6_kova_shirt_1797595462689.jpg',
  p6KovaLookbook: '/src/assets/images/p6_kova_lookbook_1797595465443.jpg',
  p7VeraHero: '/src/assets/images/p7_vera_hero_1797597542496.jpg',
  p7VeraCraft: '/src/assets/images/p7_vera_craft_1797597541378.jpg',
  p7VeraLounge: '/src/assets/images/p7_vera_lounge_1797597542118.jpg',
  p7VeraDining: '/src/assets/images/p7_vera_dining_1797597539250.jpg',
  p7VeraLighting: '/src/assets/images/p7_vera_lighting_1797597543449.jpg',
  p7VeraShowroom: '/src/assets/images/p7_vera_showroom_1797597542459.jpg',
  p7VeraCredenza: '/src/assets/images/p7_vera_credenza_1797597582853.jpg',
  p7VeraSofa: '/src/assets/images/p7_vera_sofa_1797597582548.jpg',
} as const;

export const TEMPLATE_TIER_TABS: { id: 'all' | TemplateTier; label: string }[] = [
  { id: 'all', label: 'Tất cả (14)' },
  { id: 'free', label: 'Miễn phí 0đ (3)' },
  { id: 'pro', label: 'Pro 149k · Mở bán 50k (11)' },
];

export const TEMPLATE_GROUP_CHIPS: { id: 'all' | TemplateCategoryGroup; label: string }[] = [
  { id: 'all', label: 'Mọi chủ đề' },
  { id: 'retail_wholesale', label: 'Bán hàng & Kho sỉ' },
  { id: 'personal_edu', label: 'Cá nhân & Thầy cô' },
  { id: 'service_fb', label: 'Dịch vụ & Quán ăn' },
];

export const TEMPLATE_FILTER_TABS: { id: TemplateCategoryId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'fashion', label: 'Quần áo sỉ & Thời trang' },
  { id: 'tech', label: 'Đồ điện tử & Công nghệ' },
  { id: 'cosmetics', label: 'Mỹ phẩm & Phụ kiện' },
  { id: 'personal_edu', label: 'Cá nhân & Thầy cô' },
  { id: 'service_fb', label: 'Dịch vụ & Quán ăn' },
];

export const WARRANTY_SAMPLE_RECORDS: Record<
  string,
  { device: string; customer: string; status: string; expireDate: string; branch: string }
> = {
  '0909123456': {
    device: 'ProPhone 14 Pro 256GB Tím Đậm (VN/A)',
    customer: 'Anh Minh Quân',
    status: 'Còn bảo hành 1 đổi 1',
    expireDate: '15/08/2027',
    branch: 'Chi nhánh Quận 3, TP.HCM',
  },
  '358910293847561': {
    device: 'Tai nghe Studio Air Silver ANC',
    customer: 'Chị Thảo Vy',
    status: 'Còn bảo hành chính hãng',
    expireDate: '20/11/2027',
    branch: 'Chi nhánh Cầu Giấy, Hà Nội',
  },
};

export const INITIAL_DEMO_ORDERS: DemoOrderRecord[] = [
  {
    code: 'WS-2026-8841',
    createdAt: 'Hôm nay · 09:15',
    customerName: 'Nguyễn Minh Anh',
    phone: '0909 123 456',
    address: '128 Nguyễn Đình Chiểu, Quận 3, TP.HCM',
    paymentMethod: 'VietQR',
    total: 1650000,
    statusStep: 3,
    itemsSummary: 'Đơn hàng mẫu đã xác nhận chuyển khoản VietQR',
  },
  {
    code: 'WS-2026-7920',
    createdAt: 'Hôm qua · 16:40',
    customerName: 'Trần Quốc Bảo',
    phone: '0918 555 210',
    address: '45 Trần Duy Hưng, Cầu Giấy, Hà Nội',
    paymentMethod: 'COD',
    total: 690000,
    statusStep: 4,
    itemsSummary: 'Đơn hàng mẫu đã giao thành công',
  },
];

export const STORE_TEMPLATES: StoreTemplate[] = [
  // =========================================================================
  // NHÓM 1: 3 MẪU MIỄN PHÍ 0Đ (tier: 'free')
  // =========================================================================
  {
    id: 'portfolio-free',
    code: 'F1',
    tier: 'free',
    categoryGroup: 'personal_edu',
    layoutType: 'portfolio',
    badgePrice: 'Miễn phí 0đ',
    upgradeHint: 'Cần tên miền riêng .vn & bán khóa học/tài liệu tự động? Xem bản Pro P1',
    upgradeTargetCode: 'P1',
    name: 'Giới Thiệu Bản Thân & Portfolio Cá Nhân',
    subtitle: 'Personal Profile & Creative Portfolio',
    categoryId: 'personal_edu',
    categoryLabel: 'Cá nhân & Freelancer',
    formIndustryValue: 'Cá nhân / Portfolio',
    storeBrandName: 'MINH ANH STUDIO',
    storeDomain: 'minhanh.webdepshop.vn',
    storeTagline: 'Creative Designer & Freelancer — Thiết kế nhận diện thương hiệu, UI/UX và nội dung số',
    accentColor: '#4F46E5',
    brandTheme: {
      promoBg: 'bg-indigo-950 text-indigo-50',
      heroBg: 'bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900',
      accentText: 'text-indigo-600',
      primaryBtn: 'bg-indigo-600 hover:bg-indigo-700 text-white',
      softSurface: 'bg-indigo-50/75 border-indigo-200/80',
      badgePill: 'bg-indigo-100 text-indigo-800',
      flashSaleTitle: 'Đang mở nhận 2 slot dự án thiết kế trong tháng này',
      storeAddress: 'Quận 1, TP.HCM · Làm việc từ xa toàn quốc',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.f1PortfolioStudio,
    showcaseBanner: IMAGES.f1PortfolioStudio,
    rentalPriceLabel: 'Miễn phí 0đ',
    features: [
      'Hồ sơ cá nhân gọn đẹp: ảnh đại diện, tiểu sử & 3 kỹ năng nổi bật',
      'Trưng bày 4 dự án tiêu biểu có cửa sổ xem chi tiết từng dự án',
      'Gắn liên kết Facebook, TikTok, Behance/GitHub & nút nhắn Zalo 1 chạm',
    ],
    storeCategories: ['Tất cả', 'Nhận diện thương hiệu', 'UI/UX', 'Social Media'],
    heroSlides: [],
    products: [],
    portfolioData: {
      ownerName: 'Minh Anh',
      roleTitle: 'Creative Designer & Freelancer',
      location: 'TP. Hồ Chí Minh · Nhận dự án toàn quốc',
      availabilityLabel: 'Đang nhận 2 dự án tháng này',
      bio: 'Mình giúp các thương hiệu nhỏ, chủ shop và nhà sáng tạo nội dung xây dựng hình ảnh chuyên nghiệp, tinh gọn và dễ chốt khách hàng hơn trên mạng xã hội lẫn website.',
      zaloPhone: '0343758848',
      skills: [
        {
          name: 'Brand Identity & Bao bì',
          level: '4+ năm kinh nghiệm',
          desc: 'Thiết kế logo, bảng màu, nhãn hộp và bộ nhận diện đồng nhất cho shop F&B, mỹ phẩm, thời trang.',
        },
        {
          name: 'UI/UX Landing Page',
          level: '30+ trang đã bàn giao',
          desc: 'Bố cục tối ưu trải nghiệm đọc trên điện thoại, tập trung rõ vào nút đặt hàng và tỉ lệ chuyển đổi.',
        },
        {
          name: 'Art Direction & Social Kit',
          level: 'Thiết kế nhanh 48h',
          desc: 'Bộ mẫu bài đăng Facebook, TikTok cover và lookbook theo mùa giúp thương hiệu giữ chất riêng.',
        },
      ],
      projects: [
        {
          id: 'pf-1',
          title: 'Bộ Nhận Diện Tiệm Trà Ô Long Phố Cổ',
          client: 'Phố Cổ Tea House',
          category: 'Brand Identity',
          year: '2026',
          summary: 'Thiết kế lại toàn bộ logo, ly giấy, menu cầm tay và biển hiệu theo tinh thần tối giản ấm cúng.',
          deliverables: ['Logo & Typography', 'Thiết kế ly & túi giấy', 'Menu 2 ngôn ngữ Việt - Anh'],
          resultMetric: 'Tăng 35% lượng khách chụp check-in trong tháng khai trương',
          image: IMAGES.f3CafeGocPho,
        },
        {
          id: 'pf-2',
          title: 'Lookbook & Giao Diện Shop Thời Trang Mộc',
          client: 'Mộc Studio',
          category: 'UI/UX & Lookbook',
          year: '2026',
          summary: 'Xây dựng bố cục trưng bày bộ sưu tập Thu Đông theo phong cách tạp chí, tối ưu xem trên iPhone.',
          deliverables: ['Art Direction chụp mẫu', 'UI Mobile & Desktop', 'Bộ banner quảng cáo'],
          resultMetric: 'Thời gian khách xem trang tăng gấp 2.1 lần',
          image: IMAGES.localBrandTrench,
        },
        {
          id: 'pf-3',
          title: 'Bao Bì Dòng Serum Lành Tính Làng Da',
          client: 'Làng Da Botanical',
          category: 'Packaging',
          year: '2025',
          summary: 'Thiết kế tem nhãn thủy tinh tối giản, bảng thành phần rõ ràng tạo niềm tin với khách hàng da nhạy cảm.',
          deliverables: ['Nhãn chai 30ml / 50ml', 'Hộp giấy ép kim', 'Thẻ hướng dẫn routine'],
          resultMetric: 'Bán hết 1.500 sản phẩm lô đầu tiên trong 3 tuần',
          image: IMAGES.cosmeticSerum,
        },
        {
          id: 'pf-4',
          title: 'Bộ Nhận Diện Lớp Luyện Thi Toán Tư Duy',
          client: 'Thầy Hoàng Nam',
          category: 'Social Kit',
          year: '2026',
          summary: 'Chuẩn hóa bìa tài liệu PDF, thumbnail khóa học video và khung bài đăng chia sẻ mẹo giải nhanh.',
          deliverables: ['Template PDF giáo trình', 'Thumbnail 24 bài giảng', 'Banner tuyển sinh'],
          resultMetric: 'Hơn 400 học sinh đăng ký nhận bộ đề ngay tuần đầu',
          image: IMAGES.p1TeacherMathPro,
        },
      ],
      socials: [
        { label: 'Facebook', handle: 'fb.com/minhanh.creative', url: 'https://facebook.com' },
        { label: 'TikTok', handle: '@minhanh.design', url: 'https://tiktok.com' },
        { label: 'Behance', handle: 'behance.net/minhanhstudio', url: 'https://behance.net' },
        { label: 'GitHub', handle: 'github.com/minhanh-ui', url: 'https://github.com' },
      ],
    },
  },
  {
    id: 'teacher-free',
    code: 'F2',
    tier: 'free',
    categoryGroup: 'personal_edu',
    layoutType: 'teacher_basic',
    badgePrice: 'Miễn phí 0đ',
    upgradeHint: 'Cần bán khóa học video & thu học phí VietQR tự động? Xem bản Pro P1',
    upgradeTargetCode: 'P1',
    name: 'Trang Thầy Cô / Gia Sư Cơ Bản',
    subtitle: 'Tutor Profile & Free Materials',
    categoryId: 'personal_edu',
    categoryLabel: 'Thầy cô & Gia sư',
    formIndustryValue: 'Giáo dục / Gia sư / Khóa học',
    storeBrandName: 'CÔ THU HÀ IELTS',
    storeDomain: 'cothuha.webdepshop.vn',
    storeTagline: 'Gia sư IELTS 8.0 & Tiếng Anh giao tiếp thực chiến — Kèm sát từng học viên, lớp sĩ số nhỏ',
    accentColor: '#0F766E',
    brandTheme: {
      promoBg: 'bg-teal-950 text-teal-50',
      heroBg: 'bg-gradient-to-br from-teal-950 via-emerald-950 to-slate-900',
      accentText: 'text-teal-700',
      primaryBtn: 'bg-teal-700 hover:bg-teal-800 text-white',
      softSurface: 'bg-teal-50/75 border-teal-200/80',
      badgePill: 'bg-teal-100 text-teal-800',
      flashSaleTitle: 'Kiểm tra trình độ miễn phí 20 phút trước khi xếp lớp',
      storeAddress: 'Cầu Giấy, Hà Nội · Dạy Online toàn quốc qua Zoom',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.f2TeacherIelts,
    showcaseBanner: IMAGES.f2TeacherIelts,
    rentalPriceLabel: 'Miễn phí 0đ',
    features: [
      'Hồ sơ giáo viên rõ bằng cấp, chứng chỉ IELTS & kinh nghiệm giảng dạy',
      'Lịch khai giảng lớp Online/Offline trực quan kèm sĩ số chỗ trống',
      'Kho 3 tài liệu học thử miễn phí & nút đăng ký học thử qua Zalo',
    ],
    storeCategories: ['Tất cả', 'Online', 'Offline'],
    heroSlides: [],
    products: [],
    teacherBasicData: {
      teacherName: 'Cô Thu Hà',
      headline: 'Gia Sư IELTS 8.0 & Tiếng Anh Giao Tiếp',
      experienceBadge: '6 năm giảng dạy · 280+ học viên đạt mục tiêu',
      credentials: [
        'IELTS 8.0 Overall (Speaking 8.0 · Writing 7.5)',
        'Cử nhân Sư phạm Tiếng Anh — ĐH Ngoại Ngữ (ULIS)',
        'Chứng chỉ giảng dạy quốc tế TESOL',
      ],
      bio: 'Lớp học tập trung sửa phát âm, phản xạ nói tự nhiên và tư duy viết mạch lạc thay vì học thuộc máy móc. Sĩ số tối đa 6 bạn/lớp để cô kèm chi tiết từng bài tập.',
      zaloPhone: '0343758848',
      schedule: [
        {
          id: 'cl-1',
          className: 'Pre-IELTS Nền Tảng (Mục tiêu 5.0 → 6.0)',
          format: 'Online',
          days: 'Thứ 2 - Thứ 4 - Thứ 6',
          time: '19:30 – 21:00',
          slotsLeft: 2,
          level: 'Mất gốc / Cơ bản',
        },
        {
          id: 'cl-2',
          className: 'IELTS Intensive Speaking & Writing 6.5+',
          format: 'Online',
          days: 'Thứ 3 - Thứ 5 - Chủ nhật',
          time: '20:00 – 21:30',
          slotsLeft: 3,
          level: 'Trung cấp',
        },
        {
          id: 'cl-3',
          className: 'Tiếng Anh Giao Tiếp Cho Người Đi Làm',
          format: 'Offline',
          days: 'Thứ 7 & Chủ nhật',
          time: '09:00 – 11:00',
          slotsLeft: 1,
          level: 'Giao tiếp thực tế',
        },
      ],
      freeMaterials: [
        {
          id: 'mat-1',
          title: 'Bộ 30 Cấu Trúc Ăn Điểm IELTS Writing Task 2',
          format: 'PDF + Ví dụ dịch nghĩa',
          pages: '24 trang',
          summary: 'Tổng hợp cấu trúc viết thân bài rõ ý, tránh lỗi lặp từ phổ biến của học viên Việt Nam.',
        },
        {
          id: 'mat-2',
          title: 'Checklist 50 Chủ Đề Speaking Part 1 Hay Gặp 2026',
          format: 'PDF + Audio mẫu',
          pages: '18 trang',
          summary: 'Gợi ý cách kéo dài câu trả lời tự nhiên trong 3–4 câu kèm từ vựng dễ nhớ.',
        },
        {
          id: 'mat-3',
          title: 'Sổ Tay Phát Âm Đuôi & Nối Âm Giao Tiếp Hằng Ngày',
          format: 'PDF hướng dẫn tự luyện',
          pages: '14 trang',
          summary: 'Bài tập 10 phút mỗi tối giúp nói trôi chảy, rõ âm cuối chỉ sau 3 tuần.',
        },
      ],
      testimonials: [
        {
          student: 'Minh Khang — SV Năm 3 ĐH Kinh Tế',
          achievement: 'Đạt IELTS 6.5 sau 4 tháng',
          quote: 'Cô Hà chấm bài Writing rất kỹ từng câu, trước mình viết hay bị bí ý mà giờ lên hẳn 7.0 Writing.',
        },
        {
          student: 'Chị Lan Hương — Nhân viên Marketing',
          achievement: 'Tự tin họp với khách nước ngoài',
          quote: 'Lớp ít người nên buổi nào cũng được nói liên tục, không khí học nhẹ nhàng và dễ vào đầu.',
        },
      ],
    },
  },
  {
    id: 'cafe-menu-free',
    code: 'F3',
    tier: 'free',
    categoryGroup: 'service_fb',
    layoutType: 'menu_basic',
    badgePrice: 'Miễn phí 0đ',
    upgradeHint: 'Muốn khách tự đặt món online, chọn topping & quét VietQR? Nâng cấp lên mẫu P3 Pro',
    upgradeTargetCode: 'P3',
    name: 'Menu Trưng Bày Quán Cafe / Shop Mini',
    subtitle: 'Digital Cafe Menu Showcase',
    categoryId: 'service_fb',
    categoryLabel: 'Quán cafe & Tiệm nhỏ',
    formIndustryValue: 'Cafe / Đồ ăn F&B',
    storeBrandName: 'TIỆM CÀ PHÊ GÓC PHỐ',
    storeDomain: 'gocpho.webdepshop.vn',
    storeTagline: 'Cà phê rang mộc & trà trái cây tươi mỗi ngày — Quét mã QR tại bàn xem thực đơn nhanh',
    accentColor: '#92400E',
    brandTheme: {
      promoBg: 'bg-amber-950 text-amber-50',
      heroBg: 'bg-gradient-to-br from-stone-950 via-amber-950 to-stone-900',
      accentText: 'text-amber-800',
      primaryBtn: 'bg-amber-800 hover:bg-amber-900 text-white',
      softSurface: 'bg-amber-50/80 border-amber-200/80',
      badgePill: 'bg-amber-100 text-amber-900',
      flashSaleTitle: 'Giờ vàng 07:00 – 10:00: Mua cà phê tặng kèm bánh quy bơ thủ công',
      storeAddress: '24 Nguyễn Thiện Thuật, Quận 3, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.f3CafeGocPho,
    showcaseBanner: IMAGES.f3CafeGocPho,
    rentalPriceLabel: 'Miễn phí 0đ',
    features: [
      'Menu điện tử gọn đẹp: mở nhanh trên điện thoại khi khách quét QR tại bàn',
      'Hiển thị rõ giờ mở cửa, địa chỉ chỉ đường & 6 món bán chạy nhất kèm giá',
      'Nút nhắn Zalo & gọi điện trực tiếp cho quán (không giỏ hàng phức tạp)',
    ],
    storeCategories: ['Tất cả', 'Cà phê', 'Trà trái cây', 'Bánh ngọt'],
    heroSlides: [],
    products: [],
    menuBasicData: {
      shopName: 'Tiệm Cà Phê Góc Phố',
      tagline: 'Cà phê rang mộc Cầu Đất & trà trái cây tươi mỗi sáng',
      openHours: '07:00 – 22:00 (Mở cửa tất cả các ngày trong tuần)',
      address: '24 Nguyễn Thiện Thuật, Phường 2, Quận 3, TP.HCM',
      zaloPhone: '0343758848',
      hotlineDisplay: '0343 758 848',
      items: [
        {
          id: 'cf-1',
          name: 'Cà Phê Muối Kem Béo Góc Phố',
          category: 'Cà phê',
          price: 39000,
          desc: 'Cà phê phin đậm vị hòa quyện lớp kem muối đánh tay mịn nhẹ.',
          tag: 'Best Seller',
        },
        {
          id: 'cf-2',
          name: 'Bạc Xỉu 3 Tầng Sữa Tươi Thanh Trùng',
          category: 'Cà phê',
          price: 35000,
          desc: 'Vị ngọt dịu, thơm nhẹ cà phê Arabica rang vừa, dễ uống buổi sáng.',
          tag: 'Món tủ',
        },
        {
          id: 'cf-3',
          name: 'Cold Brew Cam Sả Ủ Lạnh 16 Giờ',
          category: 'Cà phê',
          price: 45000,
          desc: 'Thanh mát, ít đắng, giữ trọn hương thơm trái cây tự nhiên của hạt Arabica.',
        },
        {
          id: 'cf-4',
          name: 'Trà Ô Long Vải Hoa Hồng',
          category: 'Trà trái cây',
          price: 42000,
          desc: 'Trà ô long nướng thơm dịu kết hợp vải thiều mọng nước và thạch hoa hồng.',
          tag: 'Giải nhiệt',
        },
        {
          id: 'cf-5',
          name: 'Trà Đào Cam Sả Mật Ong Rừng',
          category: 'Trà trái cây',
          price: 40000,
          desc: 'Đào miếng giòn ngọt, sả tươi đập dập thanh thơm suốt buổi chiều.',
        },
        {
          id: 'cf-6',
          name: 'Bánh Croissant Bơ Pháp Nướng Nóng',
          category: 'Bánh ngọt',
          price: 38000,
          desc: 'Nướng mới mỗi sáng 07:00, vỏ ngàn lớp giòn rụm thơm lừng bơ lạt.',
          tag: 'Nướng mới',
        },
      ],
    },
  },

  // =========================================================================
  // NHÓM 2: 7 MẪU PRO (tier: 'pro' — 149k/tháng · Mở bán 50k tháng đầu)
  // =========================================================================
  {
    id: 'wholesale-fashion',
    code: 'A1',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'wholesale',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Kho Sỉ Thời Trang / Xưởng May',
    subtitle: 'Wholesale Fashion',
    categoryId: 'fashion',
    categoryLabel: 'Quần áo sỉ & Thời trang',
    formIndustryValue: 'Quần áo sỉ',
    storeBrandName: 'XƯỞNG SỈ AN NHIÊN',
    storeDomain: 'khosiannhien.webdepshop.vn',
    storeTagline: 'Chuyên sỉ đầm linen & công sở thiết kế tận xưởng — Nhập từ 5 sản phẩm, giao chành xe toàn quốc',
    accentColor: '#0F172A',
    brandTheme: {
      promoBg: 'bg-stone-950 text-stone-100',
      heroBg: 'bg-gradient-to-br from-stone-950 via-stone-900 to-amber-950',
      accentText: 'text-amber-700',
      primaryBtn: 'bg-stone-950 hover:bg-stone-800 text-white',
      softSurface: 'bg-amber-50/70 border-amber-200/80',
      badgePill: 'bg-amber-100 text-amber-900',
      flashSaleTitle: 'Xả kho cuối lô — Chiết khấu thêm 10% đơn từ 20 cái',
      storeAddress: 'Kho sỉ 82 Tân Bình, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.wholesaleLinen,
    showcaseBanner: IMAGES.demoWholesaleBanner,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Ẩn giá sỉ bảo mật — khách nhập mã sỉ mới hiện bảng giá',
      'Tự giảm đơn giá theo bậc số lượng (5 / 20 / 50 cái) + VietQR',
      'Nút tải trọn bộ ảnh sản phẩm không logo cho khách sỉ đăng bán',
    ],
    storeCategories: ['Tất cả', 'Set Linen', 'Áo Khoác', 'Đầm Thiết Kế', 'Hàng Xả Kho'],
    heroSlides: [
      {
        id: 'ws-slide-1',
        kicker: 'Bộ sưu tập Sỉ Xuân Hè 2026',
        title: 'Linen & Công Sở Thiết Kế Tận Xưởng',
        subtitle: 'Nhập từ 5 sản phẩm đã có giá sỉ, chiết khấu tự động tới 30% và tải trọn bộ ảnh sạch không logo.',
        ctaLabel: 'Xem mẫu bán chạy nhất',
        image: IMAGES.wholesaleLinen,
        targetProductId: 'ws-1',
      },
      {
        id: 'ws-slide-2',
        kicker: 'Ưu đãi Khách Sỉ Đại Lý',
        title: 'Nhập Từ 20 Cái — Giao Chành Xe Miễn Phí',
        subtitle: 'Hỗ trợ chọn đủ màu, đủ size S–XL theo ri hoặc nhặt lẻ mẫu dễ bán cho shop mới mở.',
        ctaLabel: 'Khám phá Set Linen',
        image: IMAGES.demoWholesaleBanner,
        targetCategory: 'Set Linen',
      },
      {
        id: 'ws-slide-3',
        kicker: 'Áo Khoác & Đầm Thiết Kế Mới Về',
        title: 'Hàng May Kỹ Form Chuẩn — Đổi Lỗi 1 Đổi 1',
        subtitle: 'Sẵn kho hơn 2.000 sản phẩm tại Tân Bình, đóng hàng đi trong ngày cho toàn bộ tỉnh thành.',
        ctaLabel: 'Xem Đầm Thiết Kế',
        image: IMAGES.localBrandTrench,
        targetCategory: 'Đầm Thiết Kế',
      },
    ],
    products: [
      {
        id: 'ws-1',
        sku: 'AN-LN01',
        name: 'Set Blazer Linen 2 Nút Kèm Quần Suông Kem',
        category: 'Set Linen',
        price: 345000,
        originalPrice: 490000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Vải linen tưng Hàn Quốc đã xử lý co rút, đủ size S–XL, có sẵn 400 bộ tại kho.',
        soldCount: 1420,
        stockCount: 400,
        rating: 4.9,
        reviewCount: 214,
        colors: [
          { name: 'Kem Ngà', hex: '#F3EFE6' },
          { name: 'Be Cát', hex: '#D7C9B4' },
          { name: 'Đen Tuyền', hex: '#1E293B' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 bộ', unitPrice: 345000 },
          { minQty: 20, label: 'Từ 20 bộ', unitPrice: 310000, discountLabel: 'Giảm 10%' },
          { minQty: 50, label: 'Từ 50 bộ', unitPrice: 279000, discountLabel: 'Giảm 19%' },
        ],
        badgeText: 'Sẵn kho 400 bộ',
      },
      {
        id: 'ws-2',
        sku: 'AN-KT02',
        name: 'Áo Khoác Măng Tô Kaki 2 Lớp Phom Rộng',
        category: 'Áo Khoác',
        price: 390000,
        originalPrice: 580000,
        image: IMAGES.localBrandTrench,
        shortDesc: 'Kaki cotton dày dặn, lót lụa mịn, kèm đai thắt eo chuẩn form boutique.',
        soldCount: 860,
        stockCount: 220,
        rating: 4.8,
        reviewCount: 146,
        colors: [
          { name: 'Be Nâu', hex: '#C7B59B' },
          { name: 'Xám Than', hex: '#334155' },
        ],
        sizes: ['M', 'L', 'XL'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 cái', unitPrice: 390000 },
          { minQty: 20, label: 'Từ 20 cái', unitPrice: 355000, discountLabel: 'Giảm 9%' },
          { minQty: 50, label: 'Từ 50 cái', unitPrice: 325000, discountLabel: 'Giảm 17%' },
        ],
        badgeText: 'Hàng mới về',
      },
      {
        id: 'ws-3',
        sku: 'AN-DM03',
        name: 'Blazer Linen Cổ Ve Thanh Lịch Phom Đứng',
        category: 'Đầm Thiết Kế',
        price: 265000,
        originalPrice: 390000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Cắt may kỹ từng đường viền, dễ phối chân váy hoặc quần tây công sở.',
        soldCount: 2150,
        stockCount: 310,
        rating: 4.9,
        reviewCount: 302,
        colors: [
          { name: 'Trắng Kem', hex: '#F8F6F0' },
          { name: 'Nâu Nhạt', hex: '#B49A82' },
        ],
        sizes: ['S', 'M', 'L'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 cái', unitPrice: 265000 },
          { minQty: 20, label: 'Từ 20 cái', unitPrice: 239000, discountLabel: 'Giảm 10%' },
          { minQty: 50, label: 'Từ 50 cái', unitPrice: 215000, discountLabel: 'Giảm 19%' },
        ],
        badgeText: 'Bán chạy nhất',
      },
      {
        id: 'ws-4',
        sku: 'AN-LN04',
        name: 'Set Gile Linen Kèm Quần Tây Ống Suông',
        category: 'Set Linen',
        price: 295000,
        originalPrice: 440000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Thiết kế trẻ trung dễ chạy quảng cáo TikTok & Facebook, hỗ trợ giao ri đủ size.',
        soldCount: 980,
        stockCount: 185,
        rating: 4.9,
        reviewCount: 118,
        colors: [
          { name: 'Kem Sữa', hex: '#F5F0E6' },
          { name: 'Xanh Olive', hex: '#717B62' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 bộ', unitPrice: 295000 },
          { minQty: 20, label: 'Từ 20 bộ', unitPrice: 268000, discountLabel: 'Giảm 9%' },
          { minQty: 50, label: 'Từ 50 bộ', unitPrice: 245000, discountLabel: 'Giảm 17%' },
        ],
        badgeText: 'Hot TikTok',
      },
      {
        id: 'ws-5',
        sku: 'AN-XK05',
        name: 'Áo Khoác Trench Dáng Ngắn Phối Cúc Sừng',
        category: 'Hàng Xả Kho',
        price: 249000,
        originalPrice: 420000,
        image: IMAGES.localBrandTrench,
        shortDesc: 'Lô xả kho cuối mùa còn 80 cái đủ màu be và xám, chốt nguyên lô giảm thêm 5%.',
        soldCount: 640,
        stockCount: 80,
        rating: 4.7,
        reviewCount: 79,
        colors: [
          { name: 'Be Cát', hex: '#C8B69C' },
          { name: 'Đen', hex: '#1F2937' },
        ],
        sizes: ['S', 'M', 'L'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 cái', unitPrice: 249000 },
          { minQty: 20, label: 'Từ 20 cái', unitPrice: 225000, discountLabel: 'Giảm 10%' },
          { minQty: 50, label: 'Từ 50 cái', unitPrice: 199000, discountLabel: 'Giảm 20%' },
        ],
        badgeText: 'Xả kho -40%',
      },
      {
        id: 'ws-6',
        sku: 'AN-DM06',
        name: 'Đầm Midi Linen Tay Bồng Kèm Dây Đai Eo',
        category: 'Đầm Thiết Kế',
        price: 275000,
        originalPrice: 410000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Có sẵn lót cotton thấm hút mồ hôi, phù hợp khách sỉ bán shop thời trang nữ công sở.',
        soldCount: 1120,
        stockCount: 260,
        rating: 4.9,
        reviewCount: 164,
        colors: [
          { name: 'Trắng Kem', hex: '#F7F4EC' },
          { name: 'Nâu Tây', hex: '#9A7F68' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        wholesaleTiers: [
          { minQty: 5, label: 'Từ 5 cái', unitPrice: 275000 },
          { minQty: 20, label: 'Từ 20 cái', unitPrice: 249000, discountLabel: 'Giảm 9%' },
          { minQty: 50, label: 'Từ 50 cái', unitPrice: 229000, discountLabel: 'Giảm 17%' },
        ],
        badgeText: 'Có ảnh gốc sạch',
      },
    ],
  },
  {
    id: 'tech-store',
    code: 'A2',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'tech',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Cửa Hàng Điện Tử & Mobile',
    subtitle: 'Tech Store',
    categoryId: 'tech',
    categoryLabel: 'Đồ điện tử & Công nghệ',
    formIndustryValue: 'Điện tử - Công nghệ',
    storeBrandName: 'MINH KHÔI TECH',
    storeDomain: 'minhkhoitech.webdepshop.vn',
    storeTagline: 'Điện thoại & phụ kiện âm thanh chính hãng VN/A — Bảo hành 1 đổi 1 12 tháng, trả góp 0%',
    accentColor: '#2563EB',
    brandTheme: {
      promoBg: 'bg-blue-950 text-blue-50',
      heroBg: 'bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950',
      accentText: 'text-blue-600',
      primaryBtn: 'bg-blue-600 hover:bg-blue-700 text-white',
      softSurface: 'bg-blue-50/70 border-blue-200/80',
      badgePill: 'bg-blue-100 text-blue-800',
      flashSaleTitle: 'Thu cũ đổi mới trợ giá tới 2.000.000đ · Trả góp 0% qua thẻ',
      storeAddress: 'Showroom 215 Cách Mạng Tháng 8, Q.3, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.techSmartphone,
    showcaseBanner: IMAGES.demoTechBanner,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Bộ lọc cấu hình & dung lượng rõ ràng, dễ chọn trên mobile',
      'Bảng so sánh thông số kỹ thuật trực quan giữa các dòng máy',
      'Tra cứu bảo hành nhanh ngay trên web theo SĐT hoặc số IMEI',
    ],
    storeCategories: ['Tất cả', 'Điện thoại', 'Âm thanh', 'Phụ kiện'],
    heroSlides: [
      {
        id: 'tech-slide-1',
        kicker: 'Flagship Chính Hãng VN/A',
        title: 'ProPhone 14 Pro 256GB Tím Đậm — Trợ Giá Thu Cũ 2 Triệu',
        subtitle: 'Bảo hành 1 đổi 1 trong 12 tháng, hỗ trợ trả góp 0% qua thẻ và tra cứu IMEI trực tuyến.',
        ctaLabel: 'Xem cấu hình & giá',
        image: IMAGES.techSmartphone,
        targetProductId: 'tech-1',
      },
      {
        id: 'tech-slide-2',
        kicker: 'Âm Thanh Chống Ồn Chủ Động',
        title: 'Studio Air Silver ANC — Giảm Ngay 15%',
        subtitle: 'Pin 40 giờ, chống ồn thông minh và kết nối đa thiết bị mượt mà cho làm việc lẫn giải trí.',
        ctaLabel: 'Xem dòng Âm thanh',
        image: IMAGES.techHeadphones,
        targetCategory: 'Âm thanh',
      },
      {
        id: 'tech-slide-3',
        kicker: 'Showroom Minh Khôi Tech',
        title: 'Giao Hỏa Tốc 2 Giờ — Cài Đặt Tận Tay',
        subtitle: 'Hỗ trợ sao lưu dữ liệu cũ sang máy mới miễn phí và dán cường lực trọn đời cho thành viên.',
        ctaLabel: 'Xem tất cả sản phẩm',
        image: IMAGES.demoTechBanner,
        targetCategory: 'Tất cả',
      },
    ],
    products: [
      {
        id: 'tech-1',
        sku: 'MK-P14P-256',
        name: 'ProPhone 14 Pro 256GB Tím Đậm (VN/A)',
        category: 'Điện thoại',
        price: 21490000,
        originalPrice: 24990000,
        image: IMAGES.techSmartphone,
        imageFit: 'contain',
        shortDesc: 'Phiên bản Tím Sâu (Deep Purple) sang trọng, màn hình 120Hz Dynamic Island, bảo hành chính hãng 12 tháng.',
        soldCount: 842,
        stockCount: 24,
        rating: 4.9,
        reviewCount: 196,
        colors: [
          { name: 'Tím Đậm', hex: '#5E4E6E' },
          { name: 'Đen Không Gian', hex: '#27272A' },
        ],
        sizes: ['128GB', '256GB', '512GB'],
        specs: {
          'Màn hình': '6.7" Super Retina XDR 120Hz',
          'Vi xử lý': 'A16 Bionic 4nm',
          'Camera': '48MP ProRAW + Tele 3x',
          'Pin & Sạc': 'Sạc nhanh 27W / MagSafe',
          'Bảo hành': '12 tháng 1 đổi 1',
        },
        badgeText: 'Chính hãng VN/A',
      },
      {
        id: 'tech-2',
        sku: 'MK-ANC-02',
        name: 'Tai Nghe Studio Air Silver Chống Ồn Chủ Động',
        category: 'Âm thanh',
        price: 4890000,
        originalPrice: 5690000,
        image: IMAGES.techHeadphones,
        shortDesc: 'Vỏ nhôm anodized nguyên khối, chống ồn ANC 45dB, thời lượng pin 40 giờ liên tục.',
        soldCount: 530,
        stockCount: 41,
        rating: 4.9,
        reviewCount: 112,
        colors: [
          { name: 'Bạc Nhôm', hex: '#CBD5E1' },
          { name: 'Xám Không Gian', hex: '#475569' },
        ],
        sizes: ['Bản Tiêu Chuẩn', 'Bản Kèm Hộp Da'],
        specs: {
          'Kết nối': 'Bluetooth 5.4 / USB-C',
          'Chống ồn': 'Hybrid ANC 45dB',
          'Thời lượng pin': '40 giờ (bật ANC)',
          'Trọng lượng': '265g êm ái',
          'Bảo hành': '12 tháng chính hãng',
        },
        badgeText: 'Tặng túi chống sốc',
      },
      {
        id: 'tech-3',
        sku: 'MK-P14PM-99',
        name: 'ProPhone 14 Pro Max 512GB Tím Đậm Like New 99%',
        category: 'Điện thoại',
        price: 19890000,
        originalPrice: 23500000,
        image: IMAGES.techSmartphone,
        imageFit: 'contain',
        shortDesc: 'Bản Tím Đậm pin zin 99%, ngoại hình đẹp keng không trầy xước, bao test áp suất tại cửa hàng.',
        soldCount: 390,
        stockCount: 9,
        rating: 4.8,
        reviewCount: 84,
        colors: [{ name: 'Tím Đậm', hex: '#5E4E6E' }],
        sizes: ['256GB', '512GB'],
        specs: {
          'Màn hình': '6.7" Super Retina XDR 120Hz',
          'Vi xử lý': 'A16 Bionic 4nm',
          'Camera': '48MP ProRAW + Tele 3x',
          'Pin & Sạc': 'Pin zin 99%',
          'Bảo hành': '12 tháng phần cứng',
        },
        badgeText: 'Trả góp 0%',
      },
      {
        id: 'tech-4',
        sku: 'MK-ANC-PRO',
        name: 'Tai Nghe Chụp Tai Studio Pro Hi-Res Spatial',
        category: 'Âm thanh',
        price: 6290000,
        originalPrice: 7190000,
        image: IMAGES.techHeadphones,
        shortDesc: 'Âm thanh không gian 360 độ, hỗ trợ kết nối đa thiết bị cùng lúc, đệm da cừu mềm.',
        soldCount: 274,
        stockCount: 18,
        rating: 5.0,
        reviewCount: 63,
        colors: [
          { name: 'Bạc Titan', hex: '#D4D4D8' },
          { name: 'Đen Nhám', hex: '#18181B' },
        ],
        sizes: ['Bản Tiêu Chuẩn', 'Bản Kèm Hộp Da'],
        specs: {
          'Chuẩn âm thanh': 'Hi-Res Lossless USB-C',
          'Chống ồn': 'Adaptive ANC 48dB',
          'Pin': '48 giờ nghe nhạc',
          'Micro': '6 micro lọc ồn AI',
          'Bảo hành': '12 tháng 1 đổi 1',
        },
        badgeText: 'Âm thanh Hi-Res',
      },
      {
        id: 'tech-5',
        sku: 'MK-P14P-128',
        name: 'ProPhone 14 Pro 128GB Tím Đậm Chính Hãng',
        category: 'Điện thoại',
        price: 17490000,
        originalPrice: 20990000,
        image: IMAGES.techSmartphone,
        imageFit: 'contain',
        shortDesc: 'Kích thước 6.1" gọn tay, phiên bản Tím Đậm đặc trưng, tặng kèm kính cường lực trọn đời.',
        soldCount: 1290,
        stockCount: 15,
        rating: 4.9,
        reviewCount: 318,
        colors: [
          { name: 'Tím Đậm', hex: '#5E4E6E' },
          { name: 'Đen Không Gian', hex: '#27272A' },
        ],
        sizes: ['128GB', '256GB'],
        specs: {
          'Màn hình': '6.1" Super Retina XDR 120Hz',
          'Vi xử lý': 'A16 Bionic 4nm',
          'Camera': '48MP + Tele 3x',
          'Pin & Sạc': 'Sạc nhanh / MagSafe',
          'Bảo hành': '12 tháng chính hãng',
        },
        badgeText: 'Giảm 3.5 triệu',
      },
      {
        id: 'tech-6',
        sku: 'MK-PK-GAN',
        name: 'Bộ Sạc Nhanh GaN 65W + Cáp Dù C-to-C 2m',
        category: 'Phụ kiện',
        price: 790000,
        originalPrice: 990000,
        image: IMAGES.techHeadphones,
        shortDesc: '3 cổng sạc đồng thời cho Laptop, điện thoại và tai nghe, mạch chống quá nhiệt an toàn.',
        soldCount: 1940,
        stockCount: 120,
        rating: 4.9,
        reviewCount: 254,
        colors: [
          { name: 'Xám Bạc', hex: '#94A3B8' },
          { name: 'Đen', hex: '#0F172A' },
        ],
        sizes: ['Bản Tiêu Chuẩn'],
        specs: {
          'Công suất': '65W PD 3.0 / PPS',
          'Số cổng': '2 USB-C + 1 USB-A',
          'Chất liệu': 'Chip GaN III nhỏ gọn',
          'Bảo hành': '18 tháng lỗi đổi mới',
        },
        badgeText: 'Mua kèm giảm 100k',
      },
    ],
  },
  {
    id: 'local-brand',
    code: 'B1',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'fashion',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Local Brand / Thời Trang Thiết Kế',
    subtitle: 'Editorial Fashion',
    categoryId: 'fashion',
    categoryLabel: 'Quần áo sỉ & Thời trang',
    formIndustryValue: 'Thời trang bán lẻ',
    storeBrandName: 'MỘC STUDIO',
    storeDomain: 'mocstudio.webdepshop.vn',
    storeTagline: 'Bộ sưu tập Thu Đông 2026 — Tối giản, tinh tế, cắt may thủ công tại Sài Gòn',
    accentColor: '#1E293B',
    brandTheme: {
      promoBg: 'bg-zinc-950 text-zinc-100',
      heroBg: 'bg-gradient-to-br from-zinc-950 via-stone-900 to-zinc-800',
      accentText: 'text-zinc-900',
      primaryBtn: 'bg-zinc-950 hover:bg-zinc-800 text-white',
      softSurface: 'bg-stone-100/80 border-stone-200',
      badgePill: 'bg-stone-200 text-stone-900',
      flashSaleTitle: 'Private Drop Thu Đông 2026 — Tặng túi vải canvas cho đơn từ 1.500.000đ',
      storeAddress: 'Flagship 42 Lý Tự Trọng, Q.1, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.localBrandTrench,
    showcaseBanner: IMAGES.localBrandTrench,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Lookbook toàn khung chuẩn tạp chí, tôn phom dáng trang phục',
      'Chọn màu sắc & kích cỡ trực quan, có công cụ gợi ý size chuẩn',
      'Đặt hàng không cần đăng nhập & thanh toán VietQR 1 chạm',
    ],
    storeCategories: ['Tất cả', 'Outerwear', 'Tailoring', 'Lookbook'],
    heroSlides: [
      {
        id: 'lb-slide-1',
        kicker: 'BST Thu Đông 2026',
        title: 'Áo Khoác Trench Coat Cổ Điển & Tailoring',
        subtitle: 'Cắt may thủ công tại xưởng Sài Gòn với chất liệu gabardine chống nhăn và phom dáng tôn chiều cao.',
        ctaLabel: 'Xem thiết kế tiêu điểm',
        image: IMAGES.localBrandTrench,
        targetProductId: 'lb-1',
      },
      {
        id: 'lb-slide-2',
        kicker: 'Ưu Đãi Thành Viên Mới',
        title: 'Giảm 10% Cho Đơn Hàng Đầu Tiên',
        subtitle: 'Tích hợp công cụ gợi ý size chuẩn theo chiều cao, cân nặng và đổi size miễn phí tận nhà.',
        ctaLabel: 'Khám phá Outerwear',
        image: IMAGES.wholesaleLinen,
        targetCategory: 'Outerwear',
      },
      {
        id: 'lb-slide-3',
        kicker: 'Chất Liệu Tự Nhiên Cao Cấp',
        title: 'Bộ Sưu Tập Linen & Wool Nhẹ Cho Công Sở',
        subtitle: 'Thiết kế vượt thời gian, dễ phối đa tầng từ phòng họp đến những buổi hẹn cuối tuần.',
        ctaLabel: 'Xem dòng Tailoring',
        image: IMAGES.wholesaleLinen,
        targetCategory: 'Tailoring',
      },
    ],
    products: [
      {
        id: 'lb-1',
        sku: 'MC-TC01',
        name: 'Áo Khoác Trench Coat Cát Cổ Điển',
        category: 'Outerwear',
        price: 1650000,
        originalPrice: 1950000,
        image: IMAGES.localBrandTrench,
        shortDesc: 'Chất liệu gabardine chống thấm nhẹ, đường cắt raglan tôn vai, phù hợp thời tiết giao mùa.',
        soldCount: 412,
        stockCount: 16,
        rating: 5.0,
        reviewCount: 89,
        colors: [
          { name: 'Be Cát', hex: '#CEBC9F' },
          { name: 'Than Chì', hex: '#374151' },
        ],
        sizes: ['S', 'M', 'L'],
        badgeText: 'Limited Edition',
      },
      {
        id: 'lb-2',
        sku: 'MC-SL02',
        name: 'Bộ Suit Linen Trắng Ngà Phom Thư Thái',
        category: 'Tailoring',
        price: 1890000,
        originalPrice: 2250000,
        image: IMAGES.wholesaleLinen,
        shortDesc: '100% sợi lanh tự nhiên thoáng mát, nút sừng thủ công, may đo số lượng giới hạn.',
        soldCount: 328,
        stockCount: 12,
        rating: 4.9,
        reviewCount: 74,
        colors: [
          { name: 'Trắng Ngà', hex: '#F3EFE6' },
          { name: 'Ghi Sáng', hex: '#D1D5DB' },
        ],
        sizes: ['S', 'M', 'L'],
        badgeText: 'Bán chạy',
      },
      {
        id: 'lb-3',
        sku: 'MC-KN03',
        name: 'Áo Len Cổ Tròn Dệt Kim Lông Cừu Mềm',
        category: 'Lookbook',
        price: 790000,
        originalPrice: 920000,
        image: IMAGES.localBrandTrench,
        shortDesc: 'Sợi len mịn nhẹ không gây ngứa, dễ layer bên trong blazer hoặc áo khoác dài.',
        soldCount: 615,
        stockCount: 38,
        rating: 4.8,
        reviewCount: 112,
        colors: [
          { name: 'Xám Than', hex: '#3F3F46' },
          { name: 'Kem Ấm', hex: '#EDE6DB' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        badgeText: 'Best Seller',
      },
      {
        id: 'lb-4',
        sku: 'MC-BL04',
        name: 'Áo Blazer Cropped Vai Đệm Cấu Trúc',
        category: 'Tailoring',
        price: 1290000,
        originalPrice: 1490000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Phom dáng hiện đại hack dáng chân dài, chất vải tuyết mưa Nhật đứng form suốt ngày.',
        soldCount: 284,
        stockCount: 21,
        rating: 4.9,
        reviewCount: 57,
        colors: [
          { name: 'Kem Ngà', hex: '#F4F1EA' },
          { name: 'Đen Tuyền', hex: '#18181B' },
        ],
        sizes: ['S', 'M', 'L'],
        badgeText: 'New Arrival',
      },
      {
        id: 'lb-5',
        sku: 'MC-OW05',
        name: 'Áo Khoác Dạ Ép Dáng Dài Hai Hàng Khuy',
        category: 'Outerwear',
        price: 2190000,
        originalPrice: 2590000,
        image: IMAGES.localBrandTrench,
        shortDesc: '80% lông cừu Úc giữ ấm vượt trội cho chuyến du lịch Đà Lạt hoặc mùa đông Hà Nội.',
        soldCount: 196,
        stockCount: 8,
        rating: 5.0,
        reviewCount: 41,
        colors: [
          { name: 'Nâu Camel', hex: '#B99776' },
          { name: 'Đen', hex: '#1C1917' },
        ],
        sizes: ['S', 'M', 'L'],
        badgeText: 'Còn 8 sản phẩm',
      },
      {
        id: 'lb-6',
        sku: 'MC-TR06',
        name: 'Quần Tây Ống Suông Xếp Ly Cạp Cao',
        category: 'Lookbook',
        price: 890000,
        image: IMAGES.wholesaleLinen,
        shortDesc: 'Đường ly ủi sắc nét, cạp cao tôn eo, phối ăn ý với mọi áo sơ mi và blazer Mộc Studio.',
        soldCount: 540,
        stockCount: 45,
        rating: 4.9,
        reviewCount: 98,
        colors: [
          { name: 'Kem', hex: '#F3EFE6' },
          { name: 'Xám Ghi', hex: '#6B7280' },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        badgeText: 'Dễ phối đồ',
      },
    ],
  },
  {
    id: 'cosmetics',
    code: 'B2',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'cosmetics',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Mỹ Phẩm & Chăm Sóc Da',
    subtitle: 'Clean Beauty & Skincare',
    categoryId: 'cosmetics',
    categoryLabel: 'Mỹ phẩm & Phụ kiện',
    formIndustryValue: 'Mỹ phẩm',
    storeBrandName: 'LÀNG DA BOTANICAL',
    storeDomain: 'langdabeauty.webdepshop.vn',
    storeTagline: 'Dược mỹ phẩm lành tính cho làn da Việt — Kiểm nghiệm da liễu, tư vấn routine 1:1 qua Zalo',
    accentColor: '#059669',
    brandTheme: {
      promoBg: 'bg-emerald-950 text-emerald-50',
      heroBg: 'bg-gradient-to-br from-emerald-950 via-teal-950 to-slate-900',
      accentText: 'text-emerald-700',
      primaryBtn: 'bg-emerald-700 hover:bg-emerald-800 text-white',
      softSurface: 'bg-emerald-50/75 border-emerald-200/80',
      badgePill: 'bg-emerald-100 text-emerald-800',
      flashSaleTitle: 'Mua Combo 2 món tiết kiệm tới 160.000đ + Tặng mini serum 5ml',
      storeAddress: 'Botanical Lab 18 Thảo Điền, TP. Thủ Đức',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.cosmeticSerum,
    showcaseBanner: IMAGES.demoCosmeticsBanner,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Gợi ý mua theo Combo tiết kiệm ngay trong trang chi tiết',
      'Lọc sản phẩm & đánh giá theo tình trạng da thực tế',
      'Nút tư vấn routine chăm sóc da kết nối thẳng sang Zalo shop',
    ],
    storeCategories: ['Tất cả', 'Tinh chất', 'Chống nắng', 'Combo Da'],
    heroSlides: [
      {
        id: 'cos-slide-1',
        kicker: 'Dược Mỹ Phẩm Kiểm Nghiệm Da Liễu',
        title: 'Serum Sáng Da & Phục Hồi Hàng Rào Bảo Vệ',
        subtitle: 'Công thức dịu nhẹ dành riêng cho khí hậu nhiệt đới và làn da nhạy cảm Việt Nam.',
        ctaLabel: 'Xem Serum bán chạy #1',
        image: IMAGES.cosmeticSerum,
        targetProductId: 'cos-1',
      },
      {
        id: 'cos-slide-2',
        kicker: 'Bảo Vệ Phổ Rộng SPF50+ PA++++',
        title: 'Chống Nắng Màng Lọc Lai — Mỏng Nhẹ Không Cay Mắt',
        subtitle: 'Mua kèm Combo Routine 2–3 bước tiết kiệm tới 200.000đ cùng quà tặng mini serum 5ml.',
        ctaLabel: 'Xem dòng Chống nắng',
        image: IMAGES.cosmeticSunscreen,
        targetCategory: 'Chống nắng',
      },
      {
        id: 'cos-slide-3',
        kicker: 'Tư Vấn Routine Cá Nhân Hóa',
        title: 'Lọc Sản Phẩm Theo Đúng Tình Trạng Làn Da',
        subtitle: 'Cam kết chính hãng 100%, hoàn tiền nếu kích ứng và đồng hành chăm sóc da 1:1 qua Zalo.',
        ctaLabel: 'Xem Combo tiết kiệm',
        image: IMAGES.demoCosmeticsBanner,
        targetCategory: 'Combo Da',
      },
    ],
    products: [
      {
        id: 'cos-1',
        sku: 'LD-VC15',
        name: 'Tinh Chất Vitamin C 15% Làm Sáng & Mờ Thâm 30ml',
        category: 'Tinh chất',
        price: 420000,
        originalPrice: 510000,
        image: IMAGES.cosmeticSerum,
        shortDesc: 'Công thức L-Ascorbic Acid ổn định kết hợp Ferulic Acid, thấm nhanh không bết dính.',
        soldCount: 1850,
        stockCount: 95,
        sizes: ['30ml', '50ml'],
        comboOffer: {
          title: 'Combo Sáng Da & Bảo Vệ Ban Ngày',
          extraItem: '+ Kem chống nắng phổ rộng 50ml',
          comboPrice: 690000,
          savings: 140000,
        },
        rating: 4.9,
        reviewCount: 228,
        reviewSnippet: {
          author: 'Ngọc Anh (Quận 7)',
          skinType: 'Da hỗn hợp thiên dầu',
          comment: 'Dùng tuần thứ 3 thấy vết thâm mụn mờ rõ, chất serum thấm rất nhanh không bị rít.',
        },
        badgeText: 'Đánh giá 4.9/5',
      },
      {
        id: 'cos-2',
        sku: 'LD-B5UV',
        name: 'Bộ Kem Dưỡng Phục Hồi B5 & Chống Nắng Phổ Rộng',
        category: 'Chống nắng',
        price: 580000,
        originalPrice: 720000,
        image: IMAGES.cosmeticSunscreen,
        shortDesc: 'Dịu nhẹ cho da nhạy cảm sau treatment, nâng tông nhẹ tự nhiên, không cay mắt.',
        soldCount: 1320,
        stockCount: 64,
        sizes: ['Bộ Tiêu Chuẩn'],
        comboOffer: {
          title: 'Combo Phục Hồi Toàn Diện 3 Món',
          extraItem: '+ Tinh chất Vitamin C 15ml',
          comboPrice: 790000,
          savings: 160000,
        },
        rating: 4.8,
        reviewCount: 164,
        reviewSnippet: {
          author: 'Minh Thư (Đà Nẵng)',
          skinType: 'Da nhạy cảm',
          comment: 'Kem chống nắng tệp da mịn, không xuống tông cuối ngày, shop tư vấn Zalo rất có tâm.',
        },
        badgeText: 'Tiết kiệm 140k',
      },
      {
        id: 'cos-3',
        sku: 'LD-CB28',
        name: 'Combo Chu Trình Tối Giản Sáng Da 28 Ngày',
        category: 'Combo Da',
        price: 690000,
        originalPrice: 830000,
        image: IMAGES.cosmeticSunscreen,
        shortDesc: 'Gồm Tinh chất C 15% + Kem dưỡng ẩm phục hồi, tặng kèm túi vải canvas thương hiệu.',
        soldCount: 940,
        stockCount: 48,
        sizes: ['Fullsize'],
        rating: 5.0,
        reviewCount: 112,
        reviewSnippet: {
          author: 'Khánh Linh (Hà Nội)',
          skinType: 'Da khô & xỉn màu',
          comment: 'Mua combo lợi hơn hẳn mua lẻ, đóng gói hộp cứng nhìn rất chỉn chu.',
        },
        badgeText: 'Freeship toàn quốc',
      },
      {
        id: 'cos-4',
        sku: 'LD-NIA10',
        name: 'Tinh Chất Niacinamide 10% + Zinc Kiềm Dầu Thu Nhỏ Lỗ Chân Lông',
        category: 'Tinh chất',
        price: 360000,
        originalPrice: 430000,
        image: IMAGES.cosmeticSerum,
        shortDesc: 'Cân bằng bã nhờn vùng chữ T, làm dịu nốt mụn sưng đỏ mà không gây khô căng bề mặt.',
        soldCount: 1540,
        stockCount: 82,
        sizes: ['30ml', '50ml'],
        comboOffer: {
          title: 'Combo Kiềm Dầu Ngừa Mụn 2 Bước',
          extraItem: '+ Gel rửa mặt dịu nhẹ 150ml',
          comboPrice: 540000,
          savings: 110000,
        },
        rating: 4.9,
        reviewCount: 185,
        reviewSnippet: {
          author: 'Thảo Nhi (TP.HCM)',
          skinType: 'Da hỗn hợp thiên dầu',
          comment: 'Vùng mũi đỡ đổ dầu hẳn sau 2 tuần, dùng sáng tối trước chống nắng không bị vón.',
        },
        badgeText: 'Cho da dầu mụn',
      },
      {
        id: 'cos-5',
        sku: 'LD-UV50',
        name: 'Kem Chống Nắng Phổ Rộng SPF50+ PA++++ Màng Lọc Lai',
        category: 'Chống nắng',
        price: 390000,
        originalPrice: 460000,
        image: IMAGES.cosmeticSunscreen,
        shortDesc: 'Kết cấu sữa mỏng nhẹ như không thoa, kháng nước 80 phút, an toàn cho da đang treatment.',
        soldCount: 2210,
        stockCount: 140,
        sizes: ['50ml'],
        rating: 4.9,
        reviewCount: 310,
        reviewSnippet: {
          author: 'Phương Uyên (Cần Thơ)',
          skinType: 'Da nhạy cảm',
          comment: 'Da mình rất dễ kích ứng mà dùng tuýp thứ 3 vẫn cực kỳ êm, không bị bí da.',
        },
        badgeText: 'Bán chạy #1',
      },
      {
        id: 'cos-6',
        sku: 'LD-CB-REPAIR',
        name: 'Combo Phục Hồi Da Nhạy Cảm Sau Treatment 3 Món',
        category: 'Combo Da',
        price: 890000,
        originalPrice: 1090000,
        image: IMAGES.cosmeticSunscreen,
        shortDesc: 'Trọn bộ Sữa rửa mặt + Serum B5 HA + Kem dưỡng Ceramide củng cố hàng rào bảo vệ da.',
        soldCount: 510,
        stockCount: 35,
        sizes: ['Fullsize'],
        rating: 5.0,
        reviewCount: 78,
        reviewSnippet: {
          author: 'Hải Yến (Hải Phòng)',
          skinType: 'Da khô & nhạy cảm',
          comment: 'Da bong tróc dùng retinol thoa bộ này 4 đêm dịu lại ngay, giá combo rất hời.',
        },
        badgeText: 'Tiết kiệm 200k',
      },
    ],
  },
  {
    id: 'teacher-pro',
    code: 'P1',
    tier: 'pro',
    categoryGroup: 'personal_edu',
    layoutType: 'teacher_pro',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Thầy Cô & Khóa Học Chuyên Nghiệp',
    subtitle: 'Online Course & Tuition VietQR',
    categoryId: 'personal_edu',
    categoryLabel: 'Thầy cô & Khóa học Pro',
    formIndustryValue: 'Giáo dục / Gia sư / Khóa học',
    storeBrandName: 'THẦY HOÀNG NAM',
    storeDomain: 'thayhoangnam.webdepshop.vn',
    storeTagline: 'Luyện thi Toán THPT & Tư duy giải nhanh — Khóa video lộ trình rõ ràng, tự thu học phí VietQR',
    accentColor: '#1D4ED8',
    brandTheme: {
      promoBg: 'bg-blue-950 text-blue-50',
      heroBg: 'bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950',
      accentText: 'text-blue-700',
      primaryBtn: 'bg-blue-700 hover:bg-blue-800 text-white',
      softSurface: 'bg-blue-50/75 border-blue-200/80',
      badgePill: 'bg-blue-100 text-blue-800',
      flashSaleTitle: 'Đăng ký sớm khóa Tổng Ôn nhận trọn bộ 20 đề chuẩn cấu trúc Bộ GD',
      storeAddress: 'Lớp học Toán Tư Duy · Dạy Online & Livestream toàn quốc',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.p1TeacherMathPro,
    showcaseBanner: IMAGES.p1TeacherMathPro,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Danh mục khóa học video & bộ tài liệu PDF niêm yết học phí minh bạch',
      'Xem chi tiết lộ trình từng buổi học trước khi bấm đăng ký',
      'Thu học phí tự động bằng VietQR điền sẵn số tiền & mã học viên',
    ],
    storeCategories: ['Tất cả', 'Khóa Video', 'Tài Liệu PDF', 'Combo Luyện Đề'],
    heroSlides: [],
    products: [
      {
        id: 'tp-p1',
        sku: 'HN-TOAN12',
        name: 'Khóa Tổng Ôn Toán 12 Mục Tiêu 8.5+ (24 Buổi Video)',
        category: 'Khóa Video',
        price: 890000,
        originalPrice: 1250000,
        image: IMAGES.p1TeacherMathPro,
        shortDesc: 'Hệ thống hóa 100% chuyên đề Hàm số, Tích phân, Oxyz & Xác suất kèm bài tập tự chấm.',
        soldCount: 640,
        stockCount: 999,
        rating: 5.0,
        reviewCount: 142,
        badgeText: 'Bán chạy nhất',
      },
      {
        id: 'tp-p2',
        sku: 'HN-PDF20',
        name: 'Bộ 20 Đề Luyện Thi Chuẩn Cấu Trúc Mới + Giải Chi Tiết PDF',
        category: 'Tài Liệu PDF',
        price: 199000,
        originalPrice: 290000,
        image: IMAGES.p1TeacherMathPro,
        shortDesc: 'Tải ngay file PDF sắc nét kèm video chữa các câu vận dụng cao 8+ – 9+.',
        soldCount: 1180,
        stockCount: 999,
        rating: 4.9,
        reviewCount: 215,
        badgeText: 'Tải ngay sau QR',
      },
    ],
    teacherProData: {
      teacherName: 'Thầy Hoàng Nam',
      academyName: 'Toán Tư Duy Thầy Hoàng Nam',
      credentialsLine: 'Thạc sĩ Toán Ứng Dụng · 9 năm luyện thi THPT Quốc Gia & Đánh giá năng lực',
      bio: 'Học Toán bản chất để nhìn đề biết ngay hướng giải trong 30 giây. Mỗi khóa đều có video bài giảng HD xem lại không giới hạn, nhóm Zalo hỏi bài trực tiếp và bộ đề cập nhật hàng tuần.',
      zaloPhone: '0343758848',
      bankInfo: {
        bankName: 'MB Bank',
        accountNo: '0343758848',
        accountName: 'NGUYEN HOANG NAM',
      },
      courses: [
        {
          id: 'course-1',
          sku: 'HN-TOAN12',
          title: 'Khóa Tổng Ôn Toán 12 Mục Tiêu 8.5+ (Full Video HD)',
          type: 'Khóa Video',
          price: 890000,
          originalPrice: 1250000,
          durationLabel: '24 buổi video · 48 giờ học',
          studentsCount: 642,
          shortDesc: 'Phủ trọn kiến thức trọng tâm từ cơ bản đến vận dụng cao, kèm file bài tập phân dạng có đáp án từng bước.',
          badgeText: 'Đăng ký nhiều nhất',
          syllabus: [
            { session: 'Buổi 1 – 6', topic: 'Ứng dụng đạo hàm & Khảo sát hàm số (Kỹ thuật sơ đồ V)', duration: '12 giờ' },
            { session: 'Buổi 7 – 12', topic: 'Nguyên hàm, Tích phân & Ứng dụng diện tích thể tích', duration: '12 giờ' },
            { session: 'Buổi 13 – 18', topic: 'Hình học không gian Oxyz & Phương pháp tọa độ hóa nhanh', duration: '12 giờ' },
            { session: 'Buổi 19 – 24', topic: 'Xác suất có điều kiện, Thống kê & Chiến thuật bấm máy kiểm tra', duration: '12 giờ' },
          ],
        },
        {
          id: 'course-2',
          sku: 'HN-DGNL',
          title: 'Chinh Phục Toán Tư Duy Đánh Giá Năng Lực (HSA / APT)',
          type: 'Combo Luyện Đề',
          price: 1190000,
          originalPrice: 1590000,
          durationLabel: '18 buổi live/video + 15 đề thi thử',
          studentsCount: 418,
          shortDesc: 'Tập trung dạng toán thực tế, đọc biểu đồ số liệu và bài toán logic tốc độ cao cho kỳ thi ĐGNL.',
          badgeText: 'Kèm 15 đề thi thử',
          syllabus: [
            { session: 'Buổi 1 – 5', topic: 'Tư duy đọc bảng số liệu & Toán thực tế tài chính - lãi suất', duration: '10 giờ' },
            { session: 'Buổi 6 – 11', topic: 'Tổ hợp, Xác suất thực tế & Kỹ năng loại trừ đáp án nhanh', duration: '12 giờ' },
            { session: 'Buổi 12 – 18', topic: 'Thực chiến 15 đề bấm giờ & Chữa chi tiết lỗi sai hay mất điểm', duration: '14 giờ' },
          ],
        },
        {
          id: 'course-3',
          sku: 'HN-PDF20',
          title: 'Bộ 20 Đề Chuẩn Cấu Trúc 2026 + Sổ Tay Công Thức PDF',
          type: 'Tài Liệu PDF',
          price: 199000,
          originalPrice: 290000,
          durationLabel: '320 trang PDF + Link video chữa',
          studentsCount: 1185,
          shortDesc: 'Nhận trọn bộ file PDF in đẹp ngay sau khi quét VietQR, có lời giải phân tích tư duy từng câu khó.',
          badgeText: 'Nhận ngay PDF',
          syllabus: [
            { session: 'Phần 1', topic: 'Sổ tay 120 công thức giải nhanh Toán 11 & 12 (bản in màu)', duration: '45 trang' },
            { session: 'Phần 2', topic: '20 đề chuẩn định dạng trắc nghiệm Đúng/Sai & Trả lời ngắn', duration: '160 trang' },
            { session: 'Phần 3', topic: 'Lời giải chi tiết + Mã QR mở video thầy chữa câu vận dụng cao', duration: '115 trang' },
          ],
        },
      ],
    },
  },
  {
    id: 'spa-booking',
    code: 'P2',
    tier: 'pro',
    categoryGroup: 'service_fb',
    layoutType: 'booking',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Đặt Lịch Dịch Vụ (Spa / Salon / Nail)',
    subtitle: 'Service Booking & Slot Scheduler',
    categoryId: 'service_fb',
    categoryLabel: 'Spa, Salon & Dịch vụ',
    formIndustryValue: 'Spa / Salon / Dịch vụ',
    storeBrandName: 'AN YÊN SPA & BEAUTY',
    storeDomain: 'anyenspa.webdepshop.vn',
    storeTagline: 'Chăm sóc da chuẩn y khoa, gội đầu dưỡng sinh thảo mộc & nail tinh tế — Đặt lịch giữ chỗ không cần chờ',
    accentColor: '#9D174D',
    brandTheme: {
      promoBg: 'bg-rose-950 text-rose-50',
      heroBg: 'bg-gradient-to-br from-stone-950 via-rose-950 to-stone-900',
      accentText: 'text-rose-800',
      primaryBtn: 'bg-rose-800 hover:bg-rose-900 text-white',
      softSurface: 'bg-rose-50/75 border-rose-200/80',
      badgePill: 'bg-rose-100 text-rose-900',
      flashSaleTitle: 'Đặt lịch trước khung giờ 09:00 – 14:00 giảm ngay 15% tổng liệu trình',
      storeAddress: '36 Phan Xích Long, Phú Nhuận, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.p2SpaAnYen,
    showcaseBanner: IMAGES.p2SpaAnYen,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Bảng giá dịch vụ chia nhóm rõ ràng: Chăm sóc da, Gội đầu, Nail',
      'Khách tự chọn nhiều dịch vụ, chọn Ngày + Khung giờ trống thực tế',
      'Xuất phiếu xác nhận lịch hẹn có mã đặt lịch + tùy chọn cọc VietQR',
    ],
    storeCategories: ['Tất cả', 'Chăm sóc da', 'Gội đầu dưỡng sinh', 'Nail'],
    heroSlides: [],
    products: [],
    bookingData: {
      spaName: 'An Yên Spa & Beauty',
      tagline: 'Không gian thư giãn riêng tư — Chuyên viên tay nghề 5+ năm, đặt lịch giữ chỗ 1 phút',
      address: '36 Phan Xích Long, Quận Phú Nhuận, TP.HCM',
      openHours: '09:00 – 21:00 (Thứ 2 – Chủ nhật)',
      zaloPhone: '0343758848',
      depositAmount: 100000,
      timeSlots: [
        { time: '09:00', available: true },
        { time: '10:30', available: true },
        { time: '12:00', available: false },
        { time: '14:00', available: true },
        { time: '15:30', available: true },
        { time: '16:30', available: true },
        { time: '18:00', available: true },
        { time: '19:30', available: false },
      ],
      services: [
        {
          id: 'sp-1',
          name: 'Liệu Trình Lấy Nhân Mụn Chuẩn Y Khoa + Đắp Mặt Nạ Phục Hồi',
          group: 'Chăm sóc da',
          durationMinutes: 60,
          price: 350000,
          originalPrice: 450000,
          shortDesc: 'Soi da, làm sạch sâu, lấy nhân mụn êm không sưng kèm điện di tinh chất B5.',
          popular: true,
        },
        {
          id: 'sp-2',
          name: 'Cấy Tảo Xoắn Cấp Ẩm Căng Bóng Da Đa Tầng',
          group: 'Chăm sóc da',
          durationMinutes: 75,
          price: 490000,
          originalPrice: 620000,
          shortDesc: 'Phục hồi da khô sạm, se khít lỗ chân lông và nâng cơ mặt thư giãn.',
        },
        {
          id: 'sp-3',
          name: 'Gội Đầu Dưỡng Sinh Thảo Mộc 12 Bước + Massage Cổ Vai Gáy',
          group: 'Gội đầu dưỡng sinh',
          durationMinutes: 60,
          price: 220000,
          originalPrice: 280000,
          shortDesc: 'Nước gội bồ kết sả chanh nấu tươi mỗi ngày, bấm huyệt giảm đau mỏi vai gáy tức thì.',
          popular: true,
        },
        {
          id: 'sp-4',
          name: 'Combo Gội Thảo Mộc + Chườm Đá Nóng Thư Giãn Sâu',
          group: 'Gội đầu dưỡng sinh',
          durationMinutes: 90,
          price: 340000,
          shortDesc: 'Liệu trình chuyên sâu giúp ngủ ngon, giải tỏa căng thẳng sau tuần làm việc.',
        },
        {
          id: 'sp-5',
          name: 'Cắt Da + Sơn Gel Hàn Quốc Bền Màu 4 Tuần',
          group: 'Nail',
          durationMinutes: 45,
          price: 180000,
          shortDesc: 'Hơn 150 màu gel pastel & thạch trong suốt, bảo hành bong tróc 7 ngày.',
          popular: true,
        },
        {
          id: 'sp-6',
          name: 'Thiết Kế Nail Box / Úp Móng Vẽ Hoa Nổi Nghệ Thuật',
          group: 'Nail',
          durationMinutes: 75,
          price: 320000,
          originalPrice: 380000,
          shortDesc: 'Tặng kèm dưỡng viền móng và tháo gel cũ miễn phí cho khách đặt lịch trước.',
        },
      ],
    },
  },
  {
    id: 'food-order',
    code: 'P3',
    tier: 'pro',
    categoryGroup: 'service_fb',
    layoutType: 'food_order',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Đồ Ăn / Thực Phẩm Sạch Chốt Đơn',
    subtitle: 'F&B Online Ordering (0% Phí Sàn)',
    categoryId: 'service_fb',
    categoryLabel: 'Đồ ăn & Thực phẩm sạch',
    formIndustryValue: 'Cafe / Đồ ăn F&B',
    storeBrandName: 'BẾP NHÀ MỘC',
    storeDomain: 'bepnhamoc.webdepshop.vn',
    storeTagline: 'Cơm Eat Clean, Salad tươi & Nước ép nguyên chất giao nóng 30 phút — Đặt trực tiếp 0% phí sàn',
    accentColor: '#15803D',
    brandTheme: {
      promoBg: 'bg-green-950 text-green-50',
      heroBg: 'bg-gradient-to-br from-green-950 via-emerald-950 to-stone-900',
      accentText: 'text-green-700',
      primaryBtn: 'bg-green-700 hover:bg-green-800 text-white',
      softSurface: 'bg-green-50/75 border-green-200/80',
      badgePill: 'bg-green-100 text-green-800',
      flashSaleTitle: 'Freeship bán kính 5km cho đơn từ 150.000đ · Không thu phí sàn 25%',
      storeAddress: 'Bếp Trung Tâm 114 Võ Văn Tần, Quận 3, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.p3FoodHealthy,
    showcaseBanner: IMAGES.p3FoodHealthy,
    rentalPriceLabel: '149.000đ/tháng · Mở bán 50k',
    features: [
      'Menu chia tab rõ ràng: Món chính, Combo tiết kiệm, Đồ uống healthy',
      'Cho phép khách chọn Size, thêm Topping & ghi chú khẩu vị từng món',
      'Giỏ hàng tự tính tổng, thanh toán VietQR hoặc gửi đơn Zalo 0% phí sàn',
    ],
    storeCategories: ['Tất cả', 'Món chính', 'Combo tiết kiệm', 'Đồ uống'],
    heroSlides: [
      {
        id: 'fd-slide-1',
        kicker: 'Nấu Tươi Mỗi Sáng · Giao Nóng 30 Phút',
        title: 'Cơm Gạo Lứt & Salad Healthy Chuẩn Calo',
        subtitle: 'Đặt trực tiếp trên web của bếp — giá gốc tận bếp, không bị đội giá 25% phí ứng dụng giao đồ ăn.',
        ctaLabel: 'Chọn món ngay',
        image: IMAGES.p3FoodHealthy,
        targetProductId: 'fd-1',
      },
      {
        id: 'fd-slide-2',
        kicker: 'Combo Văn Phòng Tiết Kiệm',
        title: 'Gói Tuần 5 Bữa Eat Clean — Chỉ Từ 55.000đ/Bữa',
        subtitle: 'Đổi món mỗi ngày không ngán, tùy chọn ít sốt, bỏ hành hoặc thêm đạm ngay khi bấm đặt món.',
        ctaLabel: 'Xem Combo tiết kiệm',
        image: IMAGES.p3FoodHealthy,
        targetCategory: 'Combo tiết kiệm',
      },
    ],
    products: [
      {
        id: 'fd-1',
        sku: 'BM-GA01',
        name: 'Cơm Gạo Lứt Ức Gà Áp Chảo Mật Ong & Bơ Tươi',
        category: 'Món chính',
        price: 68000,
        originalPrice: 79000,
        image: IMAGES.p3FoodHealthy,
        shortDesc: 'Ức gà mềm mọng 150g áp chảo thảo mộc, gạo lứt tím dẻo, bơ sáp Đắk Lắk và rau củ hấp.',
        soldCount: 2410,
        stockCount: 85,
        rating: 4.9,
        reviewCount: 342,
        caloriesLabel: '465 kcal · 38g Protein',
        sizes: ['Size M (Tiêu chuẩn)', 'Size L (+50g đạm)'],
        toppings: [
          { id: 'tp-egg', name: 'Thêm trứng lòng đào', price: 10000 },
          { id: 'tp-avo', name: 'Thêm bơ sáp tươi', price: 15000 },
          { id: 'tp-sauce', name: 'Thêm sốt mè rang riêng', price: 8000 },
        ],
        allowCustomerNote: true,
        badgeText: 'Best Seller #1',
      },
      {
        id: 'fd-2',
        sku: 'BM-CH02',
        name: 'Cơm Gạo Lứt Cá Hồi Na Uy Áp Chảo Sốt Teriyaki',
        category: 'Món chính',
        price: 95000,
        originalPrice: 115000,
        image: IMAGES.p3FoodHealthy,
        shortDesc: 'Phi lê cá hồi tươi nhập khẩu, đậu nành Nhật Edamame, bông cải xanh và sốt teriyaki ít đường.',
        soldCount: 1620,
        stockCount: 42,
        rating: 5.0,
        reviewCount: 218,
        caloriesLabel: '510 kcal · Omega-3',
        sizes: ['Size M (120g cá)', 'Size L (170g cá)'],
        toppings: [
          { id: 'tp-egg', name: 'Thêm trứng lòng đào', price: 10000 },
          { id: 'tp-seaweed', name: 'Thêm rong biển mè rang', price: 9000 },
        ],
        allowCustomerNote: true,
        badgeText: 'Giàu Omega-3',
      },
      {
        id: 'fd-3',
        sku: 'BM-SL03',
        name: 'Salad Bò Mỹ Áp Chảo Sốt Chanh Leo Mật Ong',
        category: 'Món chính',
        price: 78000,
        originalPrice: 89000,
        image: IMAGES.p3FoodHealthy,
        shortDesc: 'Lõi vai bò Mỹ mềm thơm, xà lách thủy canh Đà Lạt giòn ngọt, cà chua bi và hạt óc chó.',
        soldCount: 1180,
        stockCount: 60,
        rating: 4.9,
        reviewCount: 154,
        caloriesLabel: '390 kcal · Low Carb',
        sizes: ['Tô Tiêu Chuẩn', 'Tô Đại (+Đạm)'],
        toppings: [
          { id: 'tp-cheese', name: 'Thêm phô mai Parmesan', price: 12000 },
          { id: 'tp-avo', name: 'Thêm bơ sáp tươi', price: 15000 },
        ],
        allowCustomerNote: true,
        badgeText: 'Ít tinh bột',
      },
      {
        id: 'fd-4',
        sku: 'BM-CB04',
        name: 'Combo Văn Phòng 2 Người: 2 Phần Cơm + 2 Nước Ép Tươi',
        category: 'Combo tiết kiệm',
        price: 169000,
        originalPrice: 215000,
        image: IMAGES.p3FoodHealthy,
        shortDesc: 'Tự chọn 2 phần Cơm Ức Gà / Bò / Salad kèm 2 chai nước ép lạnh nguyên chất, miễn phí giao hàng.',
        soldCount: 890,
        stockCount: 50,
        rating: 5.0,
        reviewCount: 129,
        caloriesLabel: 'Tiết kiệm 46.000đ',
        sizes: ['2 Cơm Gà + 2 Ép', '1 Gà + 1 Cá Hồi + 2 Ép'],
        toppings: [
          { id: 'tp-soup', name: 'Thêm 2 chén canh rong biển', price: 20000 },
        ],
        allowCustomerNote: true,
        badgeText: 'Tiết kiệm 46k',
      },
      {
        id: 'fd-5',
        sku: 'BM-CB05',
        name: 'Gói 5 Bữa Trưa Eat Clean Tuần (Giao Thứ 2 → Thứ 6)',
        category: 'Combo tiết kiệm',
        price: 295000,
        originalPrice: 365000,
        image: IMAGES.p3FoodHealthy,
        shortDesc: 'Thực đơn xoay vòng 5 vị khác nhau mỗi ngày, giữ dáng nhẹ bụng, giao đúng 11:30 tận văn phòng.',
        soldCount: 540,
        stockCount: 30,
        rating: 4.9,
        reviewCount: 96,
        caloriesLabel: 'Chỉ 59.000đ / bữa',
        sizes: ['Gói Giữ Dáng (450 kcal)', 'Gói Tăng Cơ (600 kcal)'],
        allowCustomerNote: true,
        badgeText: 'Freeship cả tuần',
      },
      {
        id: 'fd-6',
        sku: 'BM-DU06',
        name: 'Nước Ép Cần Tây Táo Xanh Dứa Lạnh 330ml (Không Đường)',
        category: 'Đồ uống',
        price: 35000,
        originalPrice: 42000,
        image: IMAGES.f3CafeGocPho,
        shortDesc: 'Ép chậm giữ trọn vitamin tươi mát, không pha nước, không đường tinh luyện.',
        soldCount: 1750,
        stockCount: 120,
        rating: 4.9,
        reviewCount: 188,
        caloriesLabel: '95 kcal · 100% Tươi',
        sizes: ['Chai 330ml', 'Combo 3 chai 330ml'],
        toppings: [
          { id: 'tp-chia', name: 'Thêm hạt chia hữu cơ', price: 5000 },
        ],
        allowCustomerNote: true,
        badgeText: 'Ép tươi mỗi sáng',
      },
    ],
  },
  {
    id: 'product-launch',
    code: 'P4',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'product_launch',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Giới Thiệu Sản Phẩm Flagship (Aura Pure S1)',
    subtitle:
      'Landing Page ra mắt sản phẩm cao cấp tông trắng sáng Bắc Âu, bố cục hình ảnh 2 bên luân phiên & hiệu ứng trượt mượt khi cuộn.',
    categoryId: 'tech',
    categoryLabel: 'Giới thiệu Sản phẩm & Công nghệ',
    formIndustryValue: 'Giới thiệu Sản phẩm / Ứng dụng',
    storeBrandName: 'Aura Living Vietnam',
    storeDomain: 'aurapure.webdepshop.vn',
    storeTagline: 'Ra mắt Máy Lọc Không Khí HEPA H14 — Thiết kế tối giản chuẩn Bắc Âu',
    accentColor: '#0284C7',
    brandTheme: {
      promoBg: 'bg-[#0284C7]',
      heroBg: 'from-sky-50 via-white to-emerald-50',
      accentText: 'text-[#0284C7]',
      primaryBtn: 'bg-[#0284C7] hover:bg-[#0369A1]',
      softSurface: 'bg-sky-50/70 border-sky-200/80',
      badgePill: 'bg-sky-50 text-sky-800 border border-sky-200',
      flashSaleTitle: 'Đặt trước Đợt 1 — Tặng lõi lọc HEPA H14 trị giá 1.290.000đ',
      storeAddress: 'Showroom Aura Living — 88 Nguyễn Cơ Thạch, Thủ Đức, TP.HCM',
      storeHotline: '1900 6886',
    },
    heroImage: IMAGES.p4ProductHero,
    showcaseBanner: IMAGES.p4ProductHero,
    rentalPriceLabel: '149.000đ / tháng',
    features: [
      'Bố cục 2 bên luân phiên (Trái–Phải) & hiệu ứng animation trượt mượt khi cuộn xuống',
      'Chọn màu hoàn thiện trực tiếp, khám phá lõi lọc 3 lớp & giả lập 3 chế độ gió sống động',
      'Đặt trước Pre-Order lưu đơn Supabase kèm mã VietQR tự động tức thì',
    ],
    storeCategories: ['Tổng quan', 'Công nghệ HEPA H14', 'Không gian sống', 'Đặt trước'],
    heroSlides: [
      {
        id: 'p4-s1',
        kicker: 'RA MẮT FLAGSHIP 2026 · HEPA H14',
        title: 'Aura Pure S1 — Không Khí Tinh Khiết Chuẩn Bắc Âu',
        subtitle:
          'Lọc sạch 99,995% bụi mịn PM0.3, vận hành siêu êm 18 dB và tự động điều chỉnh theo cảm biến laser thời gian thực.',
        ctaLabel: 'Đặt trước nhận ưu đãi',
        image: IMAGES.p4ProductHero,
      },
    ],
    products: [],
  },
  {
    id: 'app-showcase',
    code: 'P5',
    tier: 'pro',
    categoryGroup: 'service_fb',
    layoutType: 'app_showcase',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Giới Thiệu Ứng Dụng Hiện Đại (FinFlow App)',
    subtitle:
      'Trang giới thiệu Mobile App sáng rực rỡ chuẩn Fintech, bố cục 2 bên kết hợp iPhone tương tác trực tiếp & thanh trượt tính tiết kiệm.',
    categoryId: 'tech',
    categoryLabel: 'Giới thiệu Ứng dụng & SaaS',
    formIndustryValue: 'Giới thiệu Sản phẩm / Ứng dụng',
    storeBrandName: 'FinFlow App',
    storeDomain: 'finflow.webdepshop.vn',
    storeTagline: 'Ứng dụng Quản Lý Chi Tiêu & Tiết Kiệm Thông Minh Cho Thế Hệ Mới',
    accentColor: '#2563EB',
    brandTheme: {
      promoBg: 'bg-[#2563EB]',
      heroBg: 'from-blue-50 via-white to-cyan-50',
      accentText: 'text-[#2563EB]',
      primaryBtn: 'bg-[#2563EB] hover:bg-[#1D4ED8]',
      softSurface: 'bg-blue-50/70 border-blue-200/80',
      badgePill: 'bg-blue-50 text-blue-800 border border-blue-200',
      flashSaleTitle: 'Miễn phí tải trên App Store & Google Play · Hơn 250.000 người dùng',
      storeAddress: 'FinFlow Technologies — Tòa nhà Deutsches Haus, Quận 1, TP.HCM',
      storeHotline: '1900 8899',
    },
    heroImage: IMAGES.p5AppLifestyle,
    showcaseBanner: IMAGES.p5AppLifestyle,
    rentalPriceLabel: '149.000đ / tháng',
    features: [
      'Giao diện tươi sáng hiện đại, hiệu ứng scroll-reveal trượt 2 bên mượt mà từng phân khu',
      'Bấm thử ngay màn hình iPhone 3 tab, biểu đồ chi tiêu theo tháng & thanh trượt tính tiết kiệm',
      'Carousel xem trước 3 màn hình App thực tế kèm popup mã QR tải App Store / Google Play',
    ],
    storeCategories: ['Tính năng', 'Trải nghiệm App', 'Mô phỏng tiết kiệm', 'Tải ứng dụng'],
    heroSlides: [
      {
        id: 'p5-s1',
        kicker: 'ỨNG DỤNG TÀI CHÍNH THẾ HỆ MỚI · 4.9★',
        title: 'FinFlow — Kiểm Soát Mọi Khoản Chi Trong 3 Giây',
        subtitle:
          'Tự động phân loại hóa đơn, nhắc hạn mức thông minh và tạo quỹ tiết kiệm linh hoạt ngay trên điện thoại.',
        ctaLabel: 'Tải App miễn phí',
        image: IMAGES.p5AppLifestyle,
      },
    ],
    products: [],
  },
  {
    id: 'flagship-luxury',
    code: 'P6',
    tier: 'pro',
    categoryGroup: 'retail_wholesale',
    layoutType: 'flagship_luxury',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Flagship E-Commerce Thương Hiệu Lớn (KOVA WEAR)',
    subtitle:
      'Website bán hàng chuẩn thương hiệu quốc tế phong cách Editorial Luxury (Zara / COS / Aesop), đầy đủ Mega Menu, hover đổi ảnh, giỏ trượt, VietQR & tra cứu đơn.',
    categoryId: 'fashion',
    categoryLabel: 'Flagship Brand & Thời Trang Cao Cấp',
    formIndustryValue: 'Thời trang bán lẻ',
    storeBrandName: 'KOVA WEAR',
    storeDomain: 'kovawear.webdepshop.vn',
    storeTagline: 'Kiến Trúc Tối Giản Trong Từng Đường Cắt — Editorial Luxury 2026',
    accentColor: '#111111',
    brandTheme: {
      promoBg: 'bg-[#111111]',
      heroBg: 'from-neutral-50 via-white to-stone-100',
      accentText: 'text-[#111111]',
      primaryBtn: 'bg-[#111111] hover:bg-[#292929]',
      softSurface: 'bg-[#F7F7F5] border-[#EAEAEA]',
      badgePill: 'bg-[#F5F5F5] text-[#111111] border border-[#E5E5E5]',
      flashSaleTitle: 'Miễn phí vận chuyển cho đơn từ 499.000đ · Đổi trả trong 30 ngày',
      storeAddress: 'Flagship Store — 142 Đồng Khởi, Quận 1, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.p6KovaHero,
    showcaseBanner: IMAGES.p6KovaHero,
    rentalPriceLabel: '149.000đ / tháng',
    features: [
      'Phong cách Editorial Luxury tối giản chuẩn quốc tế, Mega Menu, Live Search & hover đổi góc ảnh + Thêm nhanh size',
      'Đầy đủ Trang danh mục lọc đa tiêu chí, PDP zoom mượt + Bảng size + Accordion + Cross-sell & Sticky Mobile Bar',
      'Giỏ hàng trượt ngang tính tiến độ Freeship, Voucher WELCOME10, Thanh toán 1 bước VietQR/COD & Tra cứu đơn lưu localStorage',
    ],
    storeCategories: ['Hàng mới về', 'Áo khoác', 'Blazer & Suit', 'Áo len & Sơ mi', 'Quần âu'],
    heroSlides: [
      {
        id: 'p6-s1',
        kicker: 'NEW COLLECTION 2026',
        title: 'Kiến Trúc Tối Giản Trong Từng Đường Cắt',
        subtitle:
          'Tinh tuyển chất liệu len Cashmere Ý, Linen Bỉ và Poplin Nhật Bản cho tủ đồ tối giản bền vững.',
        ctaLabel: 'Khám phá ngay',
        image: IMAGES.p6KovaHero,
      },
    ],
    products: [],
  },
  {
    id: 'brand-showcase',
    code: 'P7',
    tier: 'pro',
    categoryGroup: 'service_fb',
    layoutType: 'brand_showcase',
    badgePrice: 'Pro 149k/tháng · Mở bán 50k',
    name: 'Brand Showcase & Lookbook Cao Cấp (VERA LIVING)',
    subtitle:
      'Website trưng bày sản phẩm & xây dựng uy tín thương hiệu chuẩn phòng triển lãm quốc tế (Aesop / Rolex / Poliform) — Không giỏ hàng, tối ưu đặt lịch Showroom & nhận báo giá.',
    categoryId: 'service_fb',
    categoryLabel: 'Brand Showcase & Nội Thất Kiến Trúc',
    formIndustryValue: 'Dịch vụ / Spa / Đặt lịch',
    storeBrandName: 'VERA LIVING',
    storeDomain: 'veraliving.webdepshop.vn',
    storeTagline: 'Kiến Trúc Tĩnh Tại Từ Đá Travertine & Gỗ Tự Nhiên — Flagship Lookbook 2026',
    accentColor: '#A67C52',
    brandTheme: {
      promoBg: 'bg-[#141414]',
      heroBg: 'from-[#F8F6F2] via-[#F4F0E8] to-[#EAE3D7]',
      accentText: 'text-[#A67C52]',
      primaryBtn: 'bg-[#141414] hover:bg-[#2B2825]',
      softSurface: 'bg-[#F8F6F2] border-[#E6DFD3]',
      badgePill: 'bg-[#F3EDE3] text-[#141414] border border-[#DDD3C2]',
      flashSaleTitle: 'VERA LIVING — Flagship Gallery & Hồ Sơ Năng Lực Thương Hiệu 2026',
      storeAddress: 'Flagship Gallery — 28 Xuân Thủy, Thảo Điền, TP.HCM',
      storeHotline: '0343 758 848',
    },
    heroImage: IMAGES.p7VeraHero,
    showcaseBanner: IMAGES.p7VeraHero,
    rentalPriceLabel: '149.000đ / tháng',
    features: [
      'Chuẩn Gallery / Lookbook hạng sang: Hero toàn màn hình, Triết lý thương hiệu, Tab Chất liệu thủ công & Lightbox Dự án thực tế',
      'Danh mục 9 sản phẩm lọc theo Bộ sưu tập / Dòng / Chất liệu, trang Chi tiết đổi Swatch vật liệu, Bảng thông số & Tải Brochure PDF',
      'Thay Giỏ hàng bằng Ngăn kéo "Danh sách quan tâm" (localStorage), Đặt lịch Showroom theo thành phố & Gửi yêu cầu báo giá qua Zalo',
    ],
    storeCategories: ['Monolith Travertine', 'Atelier Walnut', 'Lumina Alabaster', 'Showroom'],
    heroSlides: [
      {
        id: 'p7-s1',
        kicker: 'FLAGSHIP LOOKBOOK 2026',
        title: 'Kiến Tạo Sự Tĩnh Tại Trong Không Gian Sống',
        subtitle:
          'Tuyển tác nội thất kiến trúc từ đá Travertine Ý nguyên khối, gỗ Óc Chó Mỹ và đá xuyên sáng Alabaster.',
        ctaLabel: 'Khám phá Bộ sưu tập',
        image: IMAGES.p7VeraHero,
      },
    ],
    products: [],
  },
];

export function formatVND(amount: number): string {
  return `${amount.toLocaleString('vi-VN')}đ`;
}
