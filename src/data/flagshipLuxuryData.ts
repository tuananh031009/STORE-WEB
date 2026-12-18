import { IMAGES } from './templates';

export type FlagshipCategory =
  | 'Áo khoác'
  | 'Blazer & Suit'
  | 'Áo len & Sơ mi'
  | 'Quần âu';

export type FlagshipSize = 'S' | 'M' | 'L' | 'XL';

export interface FlagshipProduct {
  id: string;
  sku: string;
  name: string;
  category: FlagshipCategory;
  price: number;
  originalPrice?: number;
  tag?: 'New' | 'Best Seller' | '-16%';
  isNew?: boolean;
  isBestSeller?: boolean;
  images: [string, string, string];
  colors: { name: string; hex: string }[];
  sizes: { size: FlagshipSize; stock: number; priceDelta?: number }[];
  shortDesc: string;
  description: string;
  fabricCare: string;
  shippingPolicy: string;
  rating: number;
  reviewCount: number;
}

export interface FlagshipCartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  colorName: string;
  colorHex: string;
  size: FlagshipSize;
  unitPrice: number;
  qty: number;
}

export interface FlagshipOrder {
  orderCode: string;
  createdAt: string;
  customerName: string;
  phone: string;
  address: string;
  note?: string;
  paymentMethod: 'VietQR' | 'COD';
  voucherCode?: string;
  discountAmount: number;
  shippingFee: number;
  subtotal: number;
  total: number;
  statusStep: 1 | 2 | 3 | 4;
  items: FlagshipCartItem[];
}

export interface FlagshipReview {
  id: string;
  author: string;
  city: string;
  productName: string;
  rating: number;
  date: string;
  comment: string;
  image: string;
}

export const FLAGSHIP_FREESHIP_THRESHOLD = 499000;
export const FLAGSHIP_SHIPPING_FEE = 30000;

export const FLAGSHIP_STORAGE_KEYS = {
  cart: 'kova_flagship_cart_v1',
  orders: 'kova_flagship_orders_v1',
  wishlist: 'kova_flagship_wishlist_v1',
} as const;

export const FLAGSHIP_VOUCHERS: Record<
  string,
  { type: 'percent' | 'fixed'; value: number; minOrder: number; label: string }
> = {
  WELCOME10: {
    type: 'percent',
    value: 10,
    minOrder: 0,
    label: 'Giảm 10% cho đơn đầu tiên',
  },
  KOVA200: {
    type: 'fixed',
    value: 200000,
    minOrder: 1500000,
    label: 'Giảm 200.000đ cho đơn từ 1.500.000đ',
  },
};

export const FLAGSHIP_PRODUCTS: FlagshipProduct[] = [
  {
    id: 'kova-01',
    sku: 'KV-CT01',
    name: 'Áo Khoác Măng Tô Len Cashmere Hai Hàng Khuy',
    category: 'Áo khoác',
    price: 2890000,
    originalPrice: 3450000,
    tag: '-16%',
    isBestSeller: true,
    images: [IMAGES.p6KovaCoat, IMAGES.p6KovaHero, IMAGES.p6KovaLookbook],
    colors: [
      { name: 'Đen Than', hex: '#141414' },
      { name: 'Xám Đá', hex: '#4B5056' },
      { name: 'Nâu Cát', hex: '#9A7B4F' },
    ],
    sizes: [
      { size: 'S', stock: 8 },
      { size: 'M', stock: 14 },
      { size: 'L', stock: 9 },
      { size: 'XL', stock: 4, priceDelta: 100000 },
    ],
    shortDesc: 'Phom vai kiến trúc sắc nét, dệt từ 80% len lông cừu Úc & 20% cashmere giữ ấm nhẹ tênh.',
    description:
      'Thiết kế biểu tượng mùa Thu Đông của KOVA WEAR với đường ve áo chữ K sắc sảo, cấu trúc khâu tay thủ công bên trong giúp giữ phom đứng dáng suốt nhiều năm sử dụng mà không tạo cảm giác nặng vai.',
    fabricCare:
      '80% Virgin Wool, 20% Cashmere · Lớp lót lụa Cupro thoáng khí. Khuyến nghị giặt khô chuyên dụng, không sấy nhiệt cao, treo bằng móc vai bản rộng.',
    shippingPolicy:
      'Miễn phí giao hàng hỏa tốc 24h cho đơn từ 499.000đ. Đổi size hoặc hoàn trả nguyên giá trong 30 ngày kể từ lúc nhận hàng.',
    rating: 4.9,
    reviewCount: 284,
  },
  {
    id: 'kova-02',
    sku: 'KV-BZ02',
    name: 'Áo Blazer Dáng Suông Len Linen Ý',
    category: 'Blazer & Suit',
    price: 1950000,
    tag: 'New',
    isNew: true,
    isBestSeller: true,
    images: [IMAGES.p6KovaBlazer, IMAGES.p6KovaLookbook, IMAGES.p6KovaHero],
    colors: [
      { name: 'Be Cát', hex: '#C6B39A' },
      { name: 'Đen Tuyền', hex: '#181818' },
      { name: 'Xanh Rêu', hex: '#2F3E34' },
    ],
    sizes: [
      { size: 'S', stock: 12 },
      { size: 'M', stock: 18 },
      { size: 'L', stock: 11 },
      { size: 'XL', stock: 5 },
    ],
    shortDesc: 'Cấu trúc một hàng khuy thanh thoát, bề mặt dệt thoáng nhẹ mặc đẹp quanh năm từ công sở đến sự kiện.',
    description:
      'Blazer dáng suông vừa vặn theo tỷ lệ hình thể Á Đông, không độn vai dày cứng. Khuy sừng tự nhiên khắc chìm logo tinh giản, dễ phối cùng áo thun 280GSM hoặc quần xếp ly đồng bộ.',
    fabricCare:
      '55% Linen tự nhiên, 45% Wool lạnh nhập khẩu Ý. Giặt khô hoặc ủi hơi nước ở nhiệt độ trung bình.',
    shippingPolicy:
      'Giao hàng hỏa tốc 24h nội thành, toàn quốc 2–3 ngày. Miễn phí đổi size tận nhà trong 30 ngày.',
    rating: 5.0,
    reviewCount: 192,
  },
  {
    id: 'kova-03',
    sku: 'KV-KN03',
    name: 'Áo Len Cổ Lọ Dệt Gân Merino Siêu Mịn',
    category: 'Áo len & Sơ mi',
    price: 1190000,
    tag: 'Best Seller',
    isBestSeller: true,
    images: [IMAGES.p6KovaKnit, IMAGES.p6KovaLookbook, IMAGES.p6KovaCoat],
    colors: [
      { name: 'Trắng Ngà', hex: '#F3EFE6' },
      { name: 'Đen Than', hex: '#1C1C1C' },
      { name: 'Ghi Xám', hex: '#8A8D91' },
    ],
    sizes: [
      { size: 'S', stock: 20 },
      { size: 'M', stock: 26 },
      { size: 'L', stock: 15 },
      { size: 'XL', stock: 7 },
    ],
    shortDesc: 'Sợi len Merino 19.5 micron mềm mịn tuyệt đối, không gây ngứa cổ, co giãn đàn hồi tự nhiên.',
    description:
      'Kỹ thuật dệt gân dọc tinh tế tạo hiệu ứng thon gọn, cổ đứng vừa ôm nhẹ giữ ấm nhưng vẫn thoáng khí. Là lớp nền hoàn hảo dưới măng tô hoặc mặc rời tối giản.',
    fabricCare:
      '100% Extra-Fine Merino Wool. Giặt tay nước lạnh với dầu gội len, phơi ngang trên mặt phẳng để giữ phom.',
    shippingPolicy:
      'Freeship toàn quốc với đơn từ 499.000đ. Bảo hành xử lý xù lông miễn phí trong 6 tháng.',
    rating: 4.9,
    reviewCount: 341,
  },
  {
    id: 'kova-04',
    sku: 'KV-SH04',
    name: 'Áo Sơ Mi Poplin Nhật Bản Phom Rộng',
    category: 'Áo len & Sơ mi',
    price: 890000,
    tag: 'New',
    isNew: true,
    images: [IMAGES.p6KovaShirt, IMAGES.p6KovaLookbook, IMAGES.p6KovaKnit],
    colors: [
      { name: 'Rêu Trầm', hex: '#434E3C' },
      { name: 'Trắng Tinh', hex: '#F9F9F9' },
      { name: 'Đen Mờ', hex: '#202022' },
    ],
    sizes: [
      { size: 'S', stock: 16 },
      { size: 'M', stock: 22 },
      { size: 'L', stock: 19 },
      { size: 'XL', stock: 8 },
    ],
    shortDesc: 'Vải Cotton Poplin mật độ sợi cao 120/2 từ Nhật, bề mặt mịn mượt, ít nhăn và đứng cổ cả ngày.',
    description:
      'Đường may cuốn sườn 7 mũi/cm chuẩn sơ mi may đo, tà áo lượn nhẹ dễ sơ vin hoặc thả ngoài phóng khoáng. Tông màu rêu trầm độc quyền lấy cảm hứng từ thiên nhiên Bắc Âu.',
    fabricCare:
      '100% Organic Japanese Cotton Poplin. Giặt máy chế độ nhẹ dưới 30°C, ủi hơi nhẹ khi còn ẩm.',
    shippingPolicy:
      'Freeship toàn quốc với đơn từ 499.000đ. Đổi trả linh hoạt 30 ngày không cần lý do.',
    rating: 4.8,
    reviewCount: 167,
  },
  {
    id: 'kova-05',
    sku: 'KV-TR05',
    name: 'Quần Tây Xếp Ly Ống Rộng Len Mỏng',
    category: 'Quần âu',
    price: 1290000,
    tag: 'Best Seller',
    isBestSeller: true,
    images: [IMAGES.p6KovaKnit, IMAGES.p6KovaShirt, IMAGES.p6KovaBlazer],
    colors: [
      { name: 'Xám Than', hex: '#383B3F' },
      { name: 'Đen Tuyền', hex: '#141414' },
      { name: 'Be Cát', hex: '#C2B096' },
    ],
    sizes: [
      { size: 'S', stock: 14 },
      { size: 'M', stock: 21 },
      { size: 'L', stock: 13 },
      { size: 'XL', stock: 6 },
    ],
    shortDesc: 'Hai đường xếp ly sâu rủ mượt thẳng tắp, cạp cao tôn dáng chân dài mà vẫn cực kỳ thoải mái khi ngồi.',
    description:
      'Thiết kế quần âu kinh điển của KOVA WEAR với độ rủ tự nhiên của chất liệu Tropical Wool pha Tencel, thoáng mát cả mùa hè lẫn thu đông.',
    fabricCare:
      '65% Tropical Wool, 35% Tencel. Khuyến nghị giặt khô hoặc giặt tay nhẹ nước lạnh, treo kẹp cạp quần.',
    shippingPolicy:
      'Hỗ trợ lên lai miễn phí tại showroom và đổi size tận nhà trong 30 ngày.',
    rating: 4.9,
    reviewCount: 256,
  },
  {
    id: 'kova-06',
    sku: 'KV-CT06',
    name: 'Áo Khoác Trench Coat Hai Lớp Chống Thấm',
    category: 'Áo khoác',
    price: 2490000,
    originalPrice: 2950000,
    tag: '-16%',
    isNew: true,
    images: [IMAGES.localBrandTrench, IMAGES.p6KovaHero, IMAGES.p6KovaLookbook],
    colors: [
      { name: 'Kaki Cổ Điển', hex: '#B7A48B' },
      { name: 'Đen Than', hex: '#1B1B1D' },
    ],
    sizes: [
      { size: 'S', stock: 6 },
      { size: 'M', stock: 11 },
      { size: 'L', stock: 7 },
      { size: 'XL', stock: 3, priceDelta: 100000 },
    ],
    shortDesc: 'Chất liệu Cotton Gabardine xử lý trượt nước nhẹ, đai thắt lưng bản vừa tạo tỷ lệ eo thanh lịch.',
    description:
      'Áo Trench Coat tối giản hóa chi tiết thừa để giữ đường nét hiện đại vượt thời gian. Hai túi chéo sâu tiện dụng và lớp lót họa tiết kẻ mờ tinh tế bên trong.',
    fabricCare:
      '100% High-Density Cotton Gabardine phủ lớp chống thấm sinh học. Giặt khô để duy trì độ bền lớp phủ.',
    shippingPolicy:
      'Freeship hỏa tốc 24h + Hộp quà Signature KOVA WEAR cứng cáp kèm túi bọc áo chống bụi.',
    rating: 4.9,
    reviewCount: 148,
  },
  {
    id: 'kova-07',
    sku: 'KV-ST07',
    name: 'Bộ Suit Linen Cao Cấp Phom Kiến Trúc',
    category: 'Blazer & Suit',
    price: 2380000,
    tag: 'New',
    isNew: true,
    images: [IMAGES.p6KovaBlazer, IMAGES.wholesaleLinen, IMAGES.p6KovaLookbook],
    colors: [
      { name: 'Be Sáng', hex: '#D3C4AE' },
      { name: 'Trắng Kem', hex: '#ECE7DC' },
      { name: 'Xanh Rêu', hex: '#38463B' },
    ],
    sizes: [
      { size: 'S', stock: 9 },
      { size: 'M', stock: 12 },
      { size: 'L', stock: 8 },
      { size: 'XL', stock: 4 },
    ],
    shortDesc: 'Trọn bộ áo Blazer & quần suông đồng chất vải Linen Bỉ nguyên sợi, sang trọng và mát nhẹ.',
    description:
      'Cắt rập chuẩn 3D giúp phom áo không bám sát da, giữ sự thanh lịch tuyệt đối trong những buổi gặp gỡ đối tác hay du lịch nghỉ dưỡng.',
    fabricCare:
      '100% Belgian Flax Linen đã xử lý giảm co rút. Giặt nhẹ nước mát và ủi hơi nước.',
    shippingPolicy:
      'Miễn phí vận chuyển toàn quốc. Đổi size từng món (áo hoặc quần) miễn phí trong 30 ngày.',
    rating: 5.0,
    reviewCount: 119,
  },
  {
    id: 'kova-08',
    sku: 'KV-TR08',
    name: 'Quần Suông Lụa Pha Wool Cạp Cao',
    category: 'Quần âu',
    price: 1350000,
    images: [IMAGES.p6KovaHero, IMAGES.p6KovaShirt, IMAGES.p6KovaBlazer],
    colors: [
      { name: 'Trắng Ngà', hex: '#F2EDE2' },
      { name: 'Đen Tuyền', hex: '#141414' },
    ],
    sizes: [
      { size: 'S', stock: 11 },
      { size: 'M', stock: 15 },
      { size: 'L', stock: 10 },
      { size: 'XL', stock: 5 },
    ],
    shortDesc: 'Độ bóng mờ tinh tế từ sợi lụa tơ tằm kết hợp độ đứng dáng của len mỏng, uyển chuyển theo từng bước đi.',
    description:
      'Mẫu quần trắng ngà xuất hiện trong chiến dịch Thu Đông 2026 của KOVA WEAR. Lớp lót lụa mỏng ngang đùi đảm bảo kín đáo tuyệt đối.',
    fabricCare: '70% Virgin Wool, 30% Mulberry Silk. Giặt khô chuyên dụng.',
    shippingPolicy: 'Miễn phí vận chuyển cho đơn từ 499.000đ. Đổi trả 30 ngày.',
    rating: 4.9,
    reviewCount: 94,
  },
  {
    id: 'kova-09',
    sku: 'KV-CT09',
    name: 'Áo Khoác Len Dệt Nổi Phom Hộp Tối Giản',
    category: 'Áo khoác',
    price: 1590000,
    originalPrice: 1890000,
    tag: '-16%',
    images: [IMAGES.p6KovaLookbook, IMAGES.p6KovaCoat, IMAGES.p6KovaKnit],
    colors: [
      { name: 'Xám Than', hex: '#34363A' },
      { name: 'Kem Ấm', hex: '#E5DCCB' },
    ],
    sizes: [
      { size: 'S', stock: 7 },
      { size: 'M', stock: 13 },
      { size: 'L', stock: 9 },
      { size: 'XL', stock: 4 },
    ],
    shortDesc: 'Phom hộp ngang hông hiện đại, kết hợp đường dệt mật độ cao giữ phom như một chiếc áo khoác nhẹ.',
    description:
      'Dễ dàng chuyển đổi giữa trang phục dạo phố cuối tuần và văn phòng sáng tạo. Túi đắp ẩn khéo léo cùng hàng khuy đồng hun tối giản.',
    fabricCare: '85% Merino Wool, 15% Recycled Nylon tăng độ bền cấu trúc. Giặt tay nước lạnh.',
    shippingPolicy: 'Miễn phí vận chuyển toàn quốc & Đổi trả 30 ngày.',
    rating: 4.8,
    reviewCount: 83,
  },
  {
    id: 'kova-10',
    sku: 'KV-SH10',
    name: 'Áo Thun Dày 280GSM Cotton Hữu Cơ',
    category: 'Áo len & Sơ mi',
    price: 590000,
    tag: 'Best Seller',
    isBestSeller: true,
    images: [IMAGES.p6KovaShirt, IMAGES.p6KovaBlazer, IMAGES.p6KovaKnit],
    colors: [
      { name: 'Trắng Sứ', hex: '#F7F7F5' },
      { name: 'Đen Than', hex: '#141414' },
      { name: 'Rêu Trầm', hex: '#434E3C' },
      { name: 'Be Cát', hex: '#C6B39A' },
    ],
    sizes: [
      { size: 'S', stock: 34 },
      { size: 'M', stock: 42 },
      { size: 'L', stock: 29 },
      { size: 'XL', stock: 16 },
    ],
    shortDesc: 'Định lượng 280GSM dày dặn đứng phom, bo cổ 2.5cm không bai dão sau 50 lần giặt.',
    description:
      'Sản phẩm nền tảng mà mọi tủ đồ tối giản đều cần. Sợi bông hữu cơ chải kỹ mang lại cảm giác mát mịn, bề mặt ít xù và phom dáng gọn gàng.',
    fabricCare: '100% Organic Combed Cotton 280GSM. Giặt máy bình thường dưới 40°C.',
    shippingPolicy: 'Freeship khi mua cùng đơn từ 499.000đ. Đổi trả 30 ngày.',
    rating: 4.9,
    reviewCount: 412,
  },
];

export const FLAGSHIP_REVIEWS: FlagshipReview[] = [
  {
    id: 'rv-1',
    author: 'Nguyễn Minh Thư',
    city: 'Quận 1, TP.HCM',
    productName: 'Áo Blazer Dáng Suông Len Linen Ý',
    rating: 5,
    date: '14/12/2026',
    comment:
      'Chất vải sờ vào mát tay và đứng dáng vượt mong đợi. Mình đặt chiều hôm trước mà sáng hôm sau đã nhận được hộp quà rất chỉn chu.',
    image: IMAGES.p6KovaBlazer,
  },
  {
    id: 'rv-2',
    author: 'Trần Quang Huy',
    city: 'Ba Đình, Hà Nội',
    productName: 'Áo Khoác Măng Tô Len Cashmere',
    rating: 5,
    date: '11/12/2026',
    comment:
      'Phom vai lên cực kỳ gọn gàng, nhẹ hơn hẳn các áo măng tô cũ mình từng mặc nhưng vẫn rất ấm. Quét VietQR xác nhận đơn trong 5 giây.',
    image: IMAGES.p6KovaCoat,
  },
  {
    id: 'rv-3',
    author: 'Lê Ngọc Khánh',
    city: 'Hải Châu, Đà Nẵng',
    productName: 'Áo Len Cổ Lọ Dệt Gân Merino',
    rating: 5,
    date: '08/12/2026',
    comment:
      'Da mình khá nhạy cảm nhưng mặc len Merino của KOVA hoàn toàn êm dịu, không châm chích chút nào. Màu trắng ngà ngoài đời sang lắm.',
    image: IMAGES.p6KovaKnit,
  },
  {
    id: 'rv-4',
    author: 'Phạm Hoàng Nam',
    city: 'Thủ Đức, TP.HCM',
    productName: 'Áo Sơ Mi Poplin Nhật Bản',
    rating: 5,
    date: '03/12/2026',
    comment:
      'Màu xanh rêu trầm cực kỳ lạ và dễ phối với quần tây đen. Giặt xong treo lên là gần như phẳng phiu không cần ủi kỹ.',
    image: IMAGES.p6KovaShirt,
  },
];

export const INITIAL_FLAGSHIP_ORDERS: FlagshipOrder[] = [
  {
    orderCode: 'KV-202601',
    createdAt: '17/12/2026 · 09:20',
    customerName: 'Nguyễn Minh Thư',
    phone: '0909123456',
    address: '42 Lê Lợi, Phường Bến Nghé, Quận 1, TP.HCM',
    paymentMethod: 'VietQR',
    voucherCode: 'WELCOME10',
    discountAmount: 195000,
    shippingFee: 0,
    subtotal: 1950000,
    total: 1755000,
    statusStep: 3,
    items: [
      {
        key: 'kova-02-Be Cát-M',
        productId: 'kova-02',
        name: 'Áo Blazer Dáng Suông Len Linen Ý',
        image: IMAGES.p6KovaBlazer,
        colorName: 'Be Cát',
        colorHex: '#C6B39A',
        size: 'M',
        unitPrice: 1950000,
        qty: 1,
      },
    ],
  },
  {
    orderCode: 'KV-202602',
    createdAt: '16/12/2026 · 15:45',
    customerName: 'Trần Quang Huy',
    phone: '0912345678',
    address: '18 Phan Đình Phùng, Ba Đình, Hà Nội',
    paymentMethod: 'COD',
    discountAmount: 0,
    shippingFee: 0,
    subtotal: 2890000,
    total: 2890000,
    statusStep: 4,
    items: [
      {
        key: 'kova-01-Đen Than-L',
        productId: 'kova-01',
        name: 'Áo Khoác Măng Tô Len Cashmere Hai Hàng Khuy',
        image: IMAGES.p6KovaCoat,
        colorName: 'Đen Than',
        colorHex: '#141414',
        size: 'L',
        unitPrice: 2890000,
        qty: 1,
      },
    ],
  },
];

export function buildFlagshipVietQRUrl(amount: number, orderCode: string): string {
  const safeAmount = Math.max(1000, Math.round(amount));
  const addInfo = encodeURIComponent(`KOVA WEAR ${orderCode}`);
  const accountName = encodeURIComponent('KOVA WEAR FLAGSHIP');
  return `https://img.vietqr.io/image/MB-0343758848-compact2.png?amount=${safeAmount}&addInfo=${addInfo}&accountName=${accountName}`;
}

export function loadFlagshipStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function saveFlagshipStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted frames
  }
}
