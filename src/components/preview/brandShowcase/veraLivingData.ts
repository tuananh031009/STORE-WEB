import { IMAGES } from '../../../data/templates';

export type VeraCollectionId = 'monolith' | 'atelier' | 'lumina';
export type VeraProductLine = 'Phòng khách' | 'Phòng ăn' | 'Lưu trữ' | 'Ánh sáng';
export type VeraMaterialTone = 'Đá Travertine' | 'Gỗ Óc Chó' | 'Vải Bouclé Kem' | 'Đồng Trầm & Alabaster';

export interface VeraSwatch {
  id: string;
  name: string;
  nameEn: string;
  hex: string;
  materialNote: string;
  image: string;
}

export interface VeraProduct {
  id: string;
  code: string;
  name: string;
  nameEn: string;
  collectionId: VeraCollectionId;
  collectionName: string;
  productLine: VeraProductLine;
  materialTone: VeraMaterialTone;
  year: string;
  designer: string;
  shortTagline: string;
  designStory: string;
  image: string;
  hoverImage: string;
  gallery: { url: string; caption: string }[];
  swatches: VeraSwatch[];
  specs: {
    dimensions: string;
    primaryMaterial: string;
    finish: string;
    origin: string;
    standard: string;
    warranty: string;
    leadTime: string;
  };
  brochureCode: string;
}

export interface VeraCollection {
  id: VeraCollectionId;
  code: string;
  name: string;
  subtitle: string;
  subtitleEn: string;
  pieceCount: number;
  image: string;
  aspectClass: string;
}

export interface VeraCraftPillar {
  id: string;
  index: string;
  title: string;
  titleEn: string;
  subtitle: string;
  description: string;
  metrics: { label: string; value: string }[];
  image: string;
  caption: string;
}

export interface VeraGalleryProject {
  id: string;
  title: string;
  location: string;
  year: string;
  architect: string;
  image: string;
  aspect: 'wide' | 'tall' | 'square';
  featuredProductIds: string[];
  story: string;
}

export interface VeraShowroom {
  id: string;
  city: 'TP.HCM' | 'Hà Nội' | 'Đà Nẵng';
  name: string;
  badge: string;
  address: string;
  hotline: string;
  hours: string;
  area: string;
  image: string;
  coordinatesLabel: string;
  services: string[];
}

export interface VeraJournalArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  body: string[];
}

export const VERA_COLLECTIONS: VeraCollection[] = [
  {
    id: 'monolith',
    code: '01',
    name: 'Monolith Travertine',
    subtitle: 'Vẻ đẹp tĩnh tại từ những khối đá Travertine Tivoli nguyên bản được mài mờ thủ công.',
    subtitleEn: 'Architectural stillness sculpted from solid honed Italian Travertine blocks.',
    pieceCount: 3,
    image: IMAGES.p7VeraDining,
    aspectClass: 'md:col-span-2 aspect-[16/10]',
  },
  {
    id: 'atelier',
    code: '02',
    name: 'Atelier Walnut',
    subtitle: 'Gỗ Óc Chó Bắc Mỹ tuyển chọn, nối mộng âm dương tinh xảo tôn vinh đường vân tự nhiên.',
    subtitleEn: 'Hand-joined American walnut celebrating organic silhouettes and quiet joinery.',
    pieceCount: 4,
    image: IMAGES.p7VeraLounge,
    aspectClass: 'aspect-[4/5]',
  },
  {
    id: 'lumina',
    code: '03',
    name: 'Lumina Alabaster',
    subtitle: 'Sự giao thoa giữa đá Alabaster xuyên sáng Tây Ban Nha và đồng thau chải xước trầm mặc.',
    subtitleEn: 'Translucent Spanish alabaster paired with brushed antique bronze illumination.',
    pieceCount: 2,
    image: IMAGES.p7VeraLighting,
    aspectClass: 'aspect-[4/5]',
  },
];

export const VERA_PRODUCTS: VeraProduct[] = [
  {
    id: 'vl-01',
    code: 'VL-01',
    name: 'Bàn Ăn Kiến Trúc Sola Travertine',
    nameEn: 'Sola Travertine Architectural Dining Table',
    collectionId: 'monolith',
    collectionName: 'Monolith Travertine',
    productLine: 'Phòng ăn',
    materialTone: 'Đá Travertine',
    year: '2026',
    designer: 'Studio Vera Milano × Hà Nội',
    shortTagline: 'Mặt đá Travertine Ý nguyên tấm trên đôi trụ gỗ Óc Chó soi rãnh.',
    designStory:
      'Lấy cảm hứng từ hàng cột mái vòm La Mã tối giản, Sola cân bằng sự vững chãi của phiến đá Travertine mài mờ dày 40mm cùng đường rãnh dọc mềm mại trên thân trụ gỗ Óc Chó tự nhiên, tạo nên tâm điểm tĩnh tại cho không gian sum vầy.',
    image: IMAGES.p7VeraDining,
    hoverImage: IMAGES.p7VeraShowroom,
    gallery: [
      { url: IMAGES.p7VeraDining, caption: 'Phối cảnh chính trong không gian phòng ăn ngập sáng' },
      { url: IMAGES.p7VeraShowroom, caption: 'Góc trưng bày thực tế tại Flagship Gallery Thảo Điền' },
      { url: IMAGES.p7VeraCraft, caption: 'Chi tiết bề mặt đá Travertine & mộng gỗ hoàn thiện thủ công' },
    ],
    swatches: [
      {
        id: 'travertine-ivory',
        name: 'Đá Travertine Kem Ngà · Trụ Óc Chó',
        nameEn: 'Ivory Honed Travertine · Smoked Walnut',
        hex: '#D9CEBD',
        materialNote: 'Đá Travertine Tivoli mài mờ lỗ tự nhiên, phủ nano chống thấm chuẩn Ý',
        image: IMAGES.p7VeraDining,
      },
      {
        id: 'travertine-sand',
        name: 'Đá Travertine Cát Ấm · Trụ Sồi Hun',
        nameEn: 'Warm Sand Travertine · Fumed Oak',
        hex: '#B8A68E',
        materialNote: 'Sắc đá cát ấm dịu kết hợp gỗ Sồi châu Âu hun khói trầm',
        image: IMAGES.p7VeraShowroom,
      },
      {
        id: 'walnut-monolith',
        name: 'Gỗ Óc Chó Nguyên Khối · Phay Rãnh',
        nameEn: 'Solid Fluted American Walnut',
        hex: '#5B402D',
        materialNote: 'Phiên bản mặt gỗ nguyên khối dầu lau thực vật hữu cơ',
        image: IMAGES.p7VeraCraft,
      },
    ],
    specs: {
      dimensions: 'Dài 2600 × Rộng 1100 × Cao 750 mm (Tùy chỉnh đến 3200 mm)',
      primaryMaterial: 'Đá Travertine Ý nguyên khối (Tivoli), Gỗ Óc Chó Mỹ FAS',
      finish: 'Mài mờ thủ công (Honed Matte) & Dầu lau hữu cơ Rubio Monocoat',
      origin: 'Chế tác tại Xưởng Atelier Vera — Đá nhập khẩu Ý',
      standard: 'Chứng nhận gỗ bền vững FSC · Không phát thải VOC',
      warranty: '10 năm kết cấu · Bảo dưỡng bề mặt định kỳ tại gia',
      leadTime: 'Chế tác theo đơn đặt hàng: 28 – 35 ngày làm việc',
    },
    brochureCode: 'SPEC-VL01-2026.PDF',
  },
  {
    id: 'vl-02',
    code: 'VL-02',
    name: 'Ghế Thư Giãn Điêu Khắc Aura Lounge',
    nameEn: 'Aura Sculptural Walnut Lounge Chair',
    collectionId: 'atelier',
    collectionName: 'Atelier Walnut',
    productLine: 'Phòng khách',
    materialTone: 'Gỗ Óc Chó',
    year: '2026',
    designer: 'Nguyễn Minh Quân · Vera Atelier',
    shortTagline: 'Khung gỗ Óc Chó uốn cong liền mạch ôm trọn đệm Bouclé Bỉ êm ái.',
    designStory:
      'Mỗi chiếc ghế Aura đòi hỏi hơn 64 giờ đục gọt và đánh bóng thủ công để đạt được đường cong không góc cạnh trên phần tay vịn. Khi chạm tay vào, sự ấm áp của thớ gỗ tự nhiên hòa quyện cùng độ bồng bềnh của vải Bouclé dệt từ len cừu non.',
    image: IMAGES.p7VeraLounge,
    hoverImage: IMAGES.p7VeraCraft,
    gallery: [
      { url: IMAGES.p7VeraLounge, caption: 'Góc nghiêng 3/4 tôn lên đường cong khung gỗ liền khối' },
      { url: IMAGES.p7VeraCraft, caption: 'Nghệ nhân kiểm tra và đánh nhám thủ công mối ghép mộng' },
      { url: IMAGES.p7VeraShowroom, caption: 'Bố trí trong phòng trải nghiệm ánh sáng tự nhiên' },
    ],
    swatches: [
      {
        id: 'boucle-oat',
        name: 'Vải Bouclé Yến Mạch · Óc Chó Trầm',
        nameEn: 'Oatmeal Bouclé · Dark Walnut',
        hex: '#E6DFD3',
        materialNote: 'Vải Bouclé nhập khẩu Bỉ 680gsm chống bám bẩn nhẹ',
        image: IMAGES.p7VeraLounge,
      },
      {
        id: 'linen-stone',
        name: 'Linen Xám Đá · Óc Chó Tự Nhiên',
        nameEn: 'Stone Linen · Natural Walnut',
        hex: '#9E978D',
        materialNote: 'Vải lanh thuần tự nhiên thoáng khí cho khí hậu nhiệt đới',
        image: IMAGES.p7VeraLounge,
      },
      {
        id: 'leather-cognac',
        name: 'Da Bò Aniline Đồng · Sồi Hun Khói',
        nameEn: 'Cognac Aniline Leather · Smoked Oak',
        hex: '#8C5B3E',
        materialNote: 'Da nguyên tấm thảo mộc Ý lên nước bóng đẹp theo thời gian',
        image: IMAGES.p7VeraCraft,
      },
    ],
    specs: {
      dimensions: 'Rộng 780 × Sâu 840 × Cao 740 mm (Chiều cao mặt ngồi 410 mm)',
      primaryMaterial: 'Gỗ Óc Chó Mỹ nguyên khối, Đệm lông vũ & mút đàn hồi đa lớp',
      finish: 'Sơn dầu thực vật giữ nguyên vân gỗ mở · Khâu tay đường viền đệm',
      origin: 'Chế tác thủ công tại Atelier Việt Nam · Vải nhập khẩu Bỉ',
      standard: 'OEKO-TEX Standard 100 · FSC Certified Timber',
      warranty: '08 năm khung gỗ · 03 năm đệm & chất liệu bọc',
      leadTime: 'Có sẵn tại Showroom hoặc đặt bọc theo yêu cầu: 18 ngày',
    },
    brochureCode: 'SPEC-VL02-2026.PDF',
  },
  {
    id: 'vl-03',
    code: 'VL-03',
    name: 'Hệ Sofa Mô-đun Kiến Trúc Aria',
    nameEn: 'Aria Architectural Modular Sofa System',
    collectionId: 'atelier',
    collectionName: 'Atelier Walnut',
    productLine: 'Phòng khách',
    materialTone: 'Vải Bouclé Kem',
    year: '2026',
    designer: 'Studio Vera Living',
    shortTagline: 'Tỷ lệ thấp chuẩn kiến trúc cùng bệ gỗ Sồi hun khói ẩn nhẹ khỏi mặt sàn.',
    designStory:
      'Aria được kiến tạo như một hòn đảo nghỉ ngơi êm dịu giữa phòng khách rộng lớn. Thiết kế mô-đun linh hoạt cho phép kiến trúc sư phối ghép không giới hạn theo mặt bằng biệt thự hoặc penthouse, giữ nguyên đường nét thanh thoát từ mọi góc nhìn.',
    image: IMAGES.p7VeraSofa,
    hoverImage: IMAGES.p7VeraHero,
    gallery: [
      { url: IMAGES.p7VeraSofa, caption: 'Phiên bản góc chữ L kết hợp đôn trụ đá Travertine' },
      { url: IMAGES.p7VeraHero, caption: 'Hệ sofa Aria bố trí cùng bàn trà nguyên khối tại phòng khách biệt thự' },
      { url: IMAGES.p7VeraShowroom, caption: 'Trưng bày phối hợp tại Gallery Quận 1' },
    ],
    swatches: [
      {
        id: 'sand-ivory',
        name: 'Bouclé Cát Ngà · Bệ Sồi Hun',
        nameEn: 'Sand Ivory Bouclé · Smoked Oak Base',
        hex: '#DDD3C2',
        materialNote: 'Chất liệu dệt vòng nổi mềm mại, giữ phom ổn định qua nhiều năm',
        image: IMAGES.p7VeraSofa,
      },
      {
        id: 'warm-cream',
        name: 'Linen Kem Sữa · Bệ Óc Chó',
        nameEn: 'Warm Cream Linen · Walnut Base',
        hex: '#EFE9DE',
        materialNote: 'Sợi lanh dệt thô sang trọng, có thể tháo vỏ vệ sinh chuyên dụng',
        image: IMAGES.p7VeraHero,
      },
      {
        id: 'forest-moss',
        name: 'Nhung Lì Xanh Rừng · Bệ Đen Mờ',
        nameEn: 'Deep Forest Velvet · Matte Obsidian',
        hex: '#1B3B2B',
        materialNote: 'Phiên bản sắc trầm kiến trúc dành cho không gian có độ tương phản cao',
        image: IMAGES.p7VeraSofa,
      },
    ],
    specs: {
      dimensions: 'Rộng 3400 × Sâu 1080 × Cao 720 mm (Gồm 12 cấu hình mô-đun)',
      primaryMaterial: 'Khung gỗ Sồi châu Âu sấy lò, Đệm lông ngỗng nhân tạo & lò xo túi',
      finish: 'Vải dệt châu Âu chống mài mòn 80.000 chu kỳ Martindale',
      origin: 'Thiết kế & Hoàn thiện bởi Vera Living Atelier',
      standard: 'Chống cháy tiêu chuẩn BS 5852 · Không chứa Formaldehyde',
      warranty: '10 năm hệ khung kết cấu · Bảo hành đệm 05 năm',
      leadTime: 'Tùy biến cấu hình & vải bọc: 21 – 28 ngày làm việc',
    },
    brochureCode: 'SPEC-VL03-2026.PDF',
  },
  {
    id: 'vl-04',
    code: 'VL-04',
    name: 'Đèn Bàn Đá Xuyên Sáng Orbis Alabaster',
    nameEn: 'Orbis Spanish Alabaster Table Lamp',
    collectionId: 'lumina',
    collectionName: 'Lumina Alabaster',
    productLine: 'Ánh sáng',
    materialTone: 'Đồng Trầm & Alabaster',
    year: '2026',
    designer: 'Lumina Object Lab × Vera',
    shortTagline: 'Chao đá Alabaster Tây Ban Nha tiện tay đặt trên trụ đồng thau đánh xước.',
    designStory:
      'Không có hai chiếc đèn Orbis nào giống hệt nhau. Từng vòm đá Alabaster tự nhiên mang đường vân khoáng thạch độc bản, khi bật nguồn sáng 2700K sẽ lan tỏa thứ ánh sáng hổ phách ấm dịu như nắng chiều cuối ngày.',
    image: IMAGES.p7VeraLighting,
    hoverImage: IMAGES.p7VeraCredenza,
    gallery: [
      { url: IMAGES.p7VeraLighting, caption: 'Ánh sáng xuyên qua từng thớ vân đá Alabaster tự nhiên' },
      { url: IMAGES.p7VeraCredenza, caption: 'Phối cảnh trưng bày trên hệ tủ Console mặt đá' },
    ],
    swatches: [
      {
        id: 'aged-bronze',
        name: 'Đồng Cổ Chải Xước · Đá Alabaster Ấm',
        nameEn: 'Brushed Antique Bronze · Warm Alabaster',
        hex: '#8F6D45',
        materialNote: 'Đồng thau nguyên chất xử lý oxi hóa nhẹ thủ công không phai màu',
        image: IMAGES.p7VeraLighting,
      },
      {
        id: 'obsidian-brass',
        name: 'Đồng Đen Mờ · Đá Alabaster Trắng',
        nameEn: 'Patina Obsidian · White Alabaster',
        hex: '#262422',
        materialNote: 'Tông đen tuyền tôn lên độ trong tinh khiết của chao đá',
        image: IMAGES.p7VeraLighting,
      },
    ],
    specs: {
      dimensions: 'Đường kính chao 280 × Cao 420 mm · Trọng lượng 6.8 kg',
      primaryMaterial: 'Đá Alabaster nguyên khối (Aragon, Tây Ban Nha) & Đồng thau đúc',
      finish: 'Mài mịn satin · Chiết áp cảm ứng tăng giảm độ sáng 3 mức',
      origin: 'Đá nhập khẩu Tây Ban Nha · Lắp ráp kiểm định tại Atelier',
      standard: 'LED CRI > 95 · Nhiệt độ màu 2200K–2700K · Chuẩn an toàn CE',
      warranty: '05 năm thân đèn & mạch điện tử',
      leadTime: 'Luôn có sẵn số lượng giới hạn tại Showroom',
    },
    brochureCode: 'SPEC-VL04-2026.PDF',
  },
  {
    id: 'vl-05',
    code: 'VL-05',
    name: 'Tủ Credenza Nan Dọc Kanso',
    nameEn: 'Kanso Fluted Walnut & Travertine Credenza',
    collectionId: 'atelier',
    collectionName: 'Atelier Walnut',
    productLine: 'Lưu trữ',
    materialTone: 'Gỗ Óc Chó',
    year: '2026',
    designer: 'Studio Vera Living',
    shortTagline: 'Mặt cánh gỗ Óc Chó phay nan nhịp điệu kết hợp phiến đá Travertine nguyên tấm.',
    designStory:
      'Kanso tôn vinh nghệ thuật tiết chế trong lưu trữ. Các đường nan gỗ dọc tạo hiệu ứng đổ bóng thay đổi theo ánh sáng trong ngày, trong khi hệ bản lề giảm chấn ẩn và tay nắm đồng mảnh giữ trọn vẻ tĩnh lặng cho tổng thể.',
    image: IMAGES.p7VeraCredenza,
    hoverImage: IMAGES.p7VeraCraft,
    gallery: [
      { url: IMAGES.p7VeraCredenza, caption: 'Bề mặt nan dọc gỗ Óc Chó kết hợp mặt đá Travertine' },
      { url: IMAGES.p7VeraCraft, caption: 'Quy trình hoàn thiện gỗ và phụ kiện đồng thau nguyên khối' },
    ],
    swatches: [
      {
        id: 'fluted-walnut',
        name: 'Óc Chó Nan Dọc · Mặt Đá Kem',
        nameEn: 'Fluted Walnut · Ivory Travertine Top',
        hex: '#5D412E',
        materialNote: 'Gỗ Óc Chó tự nhiên tuyển vân đồng đều kết hợp tay nắm đồng chải',
        image: IMAGES.p7VeraCredenza,
      },
      {
        id: 'smoked-oak',
        name: 'Sồi Hun Khói · Mặt Đá Xám Tro',
        nameEn: 'Smoked Oak · Silver Travertine Top',
        hex: '#3F3731',
        materialNote: 'Tông trầm kiến trúc cho phòng khách hoặc phòng làm việc lãnh đạo',
        image: IMAGES.p7VeraCredenza,
      },
    ],
    specs: {
      dimensions: 'Dài 2200 × Sâu 480 × Cao 780 mm (4 khoang ngăn điều chỉnh)',
      primaryMaterial: 'Gỗ Óc Chó Bắc Mỹ, Đá Travertine 25mm, Tay nắm đồng thau',
      finish: 'Sơn mờ lộ vân 10% độ bóng · Bản lề Blum giảm chấn nhập khẩu Áo',
      origin: 'Chế tác thủ công tại Xưởng Vera Living',
      standard: 'FSC Certified · Tiêu chuẩn khí thải E0 Châu Âu',
      warranty: '08 năm kết cấu gỗ & phụ kiện cơ khí',
      leadTime: 'Chế tác theo kích thước không gian: 21 ngày làm việc',
    },
    brochureCode: 'SPEC-VL05-2026.PDF',
  },
  {
    id: 'vl-06',
    code: 'VL-06',
    name: 'Bàn Trà Đá Nguyên Khối Brutalist Plinth',
    nameEn: 'Brutalist Raw-Edge Travertine Coffee Table',
    collectionId: 'monolith',
    collectionName: 'Monolith Travertine',
    productLine: 'Phòng khách',
    materialTone: 'Đá Travertine',
    year: '2026',
    designer: 'Studio Vera Milano × Hà Nội',
    shortTagline: 'Cạnh đá đục thô tự nhiên đối lập hoàn hảo với mặt phẳng mài mịn tinh tế.',
    designStory:
      'Brutalist Plinth giữ nguyên nét hoang sơ của tảng đá vôi trầm tích triệu năm nơi viền cạnh được đẽo thủ công bằng búa đá, nhưng lại có mặt bàn mài mịn êm tay để nâng đỡ tách trà và sách nghệ thuật.',
    image: IMAGES.p7VeraHero,
    hoverImage: IMAGES.p7VeraSofa,
    gallery: [
      { url: IMAGES.p7VeraHero, caption: 'Điểm nhấn trung tâm giữa không gian phòng khách tối giản' },
      { url: IMAGES.p7VeraSofa, caption: 'Kết hợp hài hòa cùng hệ Sofa Aria và đôn đá trụ tròn' },
    ],
    swatches: [
      {
        id: 'raw-travertine',
        name: 'Travertine Đục Thô Kem Ấm',
        nameEn: 'Raw-Chiseled Warm Travertine',
        hex: '#D7C8B2',
        materialNote: 'Mặt trên mài phẳng mịn, bốn cạnh đẽo thủ công giữ vân địa chất',
        image: IMAGES.p7VeraHero,
      },
      {
        id: 'honed-limestone',
        name: 'Đá Vôi Mài Phẳng Bồ Đào Nha',
        nameEn: 'Honed Portuguese Limestone',
        hex: '#E4DDD2',
        materialNote: 'Phiên bản cạnh vát mịn thanh lịch, sắc kem sáng thuần khiết',
        image: IMAGES.p7VeraSofa,
      },
    ],
    specs: {
      dimensions: 'Dài 1450 × Rộng 950 × Cao 320 mm · Trọng lượng 142 kg',
      primaryMaterial: '100% Đá Travertine nguyên khối tuyển chọn trực tiếp tại mỏ Ý',
      finish: 'Phủ chống ố sinh học thấm sâu không làm biến đổi màu đá',
      origin: 'Khai thác tại Tivoli, Ý · Hoàn thiện cạnh thủ công',
      standard: 'Chứng nhận nguồn gốc đá tự nhiên · Kèm đệm chân chống xước sàn',
      warranty: '15 năm vật liệu đá tự nhiên',
      leadTime: 'Chế tác & kiểm định vận chuyển chuyên dụng: 24 ngày',
    },
    brochureCode: 'SPEC-VL06-2026.PDF',
  },
  {
    id: 'vl-07',
    code: 'VL-07',
    name: 'Đôn Trụ Đá Điêu Khắc Pillar Side Table',
    nameEn: 'Pillar Monolithic Travertine Side Table',
    collectionId: 'monolith',
    collectionName: 'Monolith Travertine',
    productLine: 'Phòng khách',
    materialTone: 'Đá Travertine',
    year: '2026',
    designer: 'Studio Vera Living',
    shortTagline: 'Khối trụ đá tiện tròn tối giản, dễ dàng di chuyển như một tác phẩm điêu khắc.',
    designStory:
      'Pillar mang hình khối hình học tinh giản tuyệt đối để tôn vinh những đường vân trầm tích chạy ngang thân đá. Phù hợp đặt cạnh ghế thư giãn, sofa hoặc làm bệ trưng bày bình gốm thủ công.',
    image: IMAGES.p7VeraSofa,
    hoverImage: IMAGES.p7VeraCraft,
    gallery: [
      { url: IMAGES.p7VeraSofa, caption: 'Đôn trụ Pillar kết hợp hài hòa bên hệ Sofa Aria' },
      { url: IMAGES.p7VeraCraft, caption: 'Cận cảnh lỗ khoáng tự nhiên đặc trưng của đá Travertine' },
    ],
    swatches: [
      {
        id: 'pillar-ivory',
        name: 'Travertine Vân Ngang Kem',
        nameEn: 'Vein-Cut Ivory Travertine',
        hex: '#D4C7B4',
        materialNote: 'Cắt dọc thớ đá để phô diễn từng lớp vân ngang mềm mại',
        image: IMAGES.p7VeraSofa,
      },
      {
        id: 'pillar-silver',
        name: 'Travertine Xám Bạc',
        nameEn: 'Silver Ash Travertine',
        hex: '#A7A198',
        materialNote: 'Sắc xám trung tính mang cảm hứng kiến trúc đương đại',
        image: IMAGES.p7VeraCraft,
      },
    ],
    specs: {
      dimensions: 'Đường kính 420 × Cao 480 mm · Trọng lượng 48 kg',
      primaryMaterial: 'Đá Travertine nguyên khối rỗng tâm kỹ thuật tối ưu trọng lượng',
      finish: 'Mài mờ lỗ hở tự nhiên (Unfilled Honed) phủ bảo vệ matte',
      origin: 'Nhập khẩu phôi đá Ý · Gia công CNC chính xác & mài tay',
      standard: 'Kèm đế nỉ cao cấp bảo vệ sàn gỗ tự nhiên',
      warranty: '10 năm vật liệu đá',
      leadTime: 'Có sẵn tại 4 Showroom trên toàn quốc',
    },
    brochureCode: 'SPEC-VL07-2026.PDF',
  },
  {
    id: 'vl-08',
    code: 'VL-08',
    name: 'Ghế Ăn Thủ Công Nara Woven Cord',
    nameEn: 'Nara Solid Oak & Danish Paper Cord Chair',
    collectionId: 'atelier',
    collectionName: 'Atelier Walnut',
    productLine: 'Phòng ăn',
    materialTone: 'Gỗ Óc Chó',
    year: '2026',
    designer: 'Nguyễn Minh Quân · Vera Atelier',
    shortTagline: 'Khung gỗ Sồi ghép mộng không đinh vít kết hợp mặt đan dây giấy Đan Mạch.',
    designStory:
      'Mỗi mặt ghế Nara sử dụng 128 mét dây giấy xoắn thủ công Đan Mạch được nghệ nhân đan tay liên tục trong 6 giờ. Thiết kế nhẹ nhàng, thoáng đãng và càng ngồi càng ôm theo đường nét cơ thể.',
    image: IMAGES.p7VeraDining,
    hoverImage: IMAGES.p7VeraLounge,
    gallery: [
      { url: IMAGES.p7VeraDining, caption: 'Bộ ghế Nara phối cùng bàn ăn đá Travertine Sola' },
      { url: IMAGES.p7VeraLounge, caption: 'Sự đồng bộ về chất liệu gỗ tự nhiên trong bộ sưu tập Atelier' },
    ],
    swatches: [
      {
        id: 'natural-oak',
        name: 'Gỗ Sồi Tự Nhiên · Dây Đan Kem',
        nameEn: 'Natural White Oak · Natural Cord',
        hex: '#C49F72',
        materialNote: 'Gỗ Sồi trắng châu Âu hoàn thiện dầu sáp ong tự nhiên',
        image: IMAGES.p7VeraDining,
      },
      {
        id: 'dark-walnut',
        name: 'Gỗ Óc Chó Trầm · Dây Đan Than',
        nameEn: 'Smoked Walnut · Charcoal Cord',
        hex: '#573F2E',
        materialNote: 'Sắc gỗ đậm tạo chiều sâu cho phòng ăn ánh sáng ấm',
        image: IMAGES.p7VeraLounge,
      },
    ],
    specs: {
      dimensions: 'Rộng 520 × Sâu 500 × Cao 790 mm (Mặt ngồi cao 455 mm)',
      primaryMaterial: 'Gỗ Sồi trắng / Óc Chó nguyên khối · Dây giấy Đan Mạch 3 lớp',
      finish: 'Ghép mộng truyền thống · Phủ dầu thực vật thân thiện làn da',
      origin: 'Đan tay thủ công tại Xưởng Vera Atelier',
      standard: 'Kiểm định chịu tải 150 kg · FSC 100%',
      warranty: '06 năm kết cấu khung · Hỗ trợ đan lại dây trọn đời',
      leadTime: 'Chế tác theo bộ 6–10 ghế: 15 – 20 ngày',
    },
    brochureCode: 'SPEC-VL08-2026.PDF',
  },
  {
    id: 'vl-09',
    code: 'VL-09',
    name: 'Đèn Sàn Vòm Kiến Trúc Arca Bronze',
    nameEn: 'Arca Brushed Bronze Architectural Floor Lamp',
    collectionId: 'lumina',
    collectionName: 'Lumina Alabaster',
    productLine: 'Ánh sáng',
    materialTone: 'Đồng Trầm & Alabaster',
    year: '2026',
    designer: 'Lumina Object Lab × Vera',
    shortTagline: 'Thân đồng mảnh uốn vòm thanh thoát rọi ánh sáng tập trung dịu mắt bên sofa.',
    designStory:
      'Arca vẽ nên một nét bút mảnh mai giữa không gian kiến trúc. Chụp đèn bán cầu bằng đồng thau ép nguyên khối hướng toàn bộ ánh sáng ấm xuống góc đọc sách, giữ cho căn phòng vẻ yên tĩnh và sâu lắng về đêm.',
    image: IMAGES.p7VeraHero,
    hoverImage: IMAGES.p7VeraLighting,
    gallery: [
      { url: IMAGES.p7VeraHero, caption: 'Đèn sàn Arca đứng mảnh mai bên góc cửa kính phòng khách' },
      { url: IMAGES.p7VeraLighting, caption: 'Chất liệu đồng thau chải xước đồng điệu với dòng Lumina' },
    ],
    swatches: [
      {
        id: 'bronze-matte',
        name: 'Đồng Trầm Chải Xước',
        nameEn: 'Brushed Deep Bronze',
        hex: '#6E5338',
        materialNote: 'Lớp đồng chải thủ công không phản xạ chói mắt',
        image: IMAGES.p7VeraHero,
      },
      {
        id: 'champagne-brass',
        name: 'Đồng Sâm Panh Mờ',
        nameEn: 'Satin Champagne Brass',
        hex: '#B7976B',
        materialNote: 'Ánh kim dịu nhẹ tôn lên tường vữa hiệu ứng',
        image: IMAGES.p7VeraLighting,
      },
    ],
    specs: {
      dimensions: 'Cao 1680 × Độ vươn 560 × Đế đá Ø280 mm',
      primaryMaterial: 'Đồng thau nguyên khối, Đế đối trọng đá cẩm thạch tối màu',
      finish: 'Anodized & chải xước thủ công · Công tắc đạp chân bằng đồng',
      origin: 'Lumina Object Lab × Vera Living',
      standard: 'LED Warm Dim 2700K · CRI 96 · Dây bọc lụa dệt Ý',
      warranty: '05 năm thân đèn & hệ chiếu sáng',
      leadTime: 'Giao trải nghiệm & lắp đặt trong 7 – 10 ngày',
    },
    brochureCode: 'SPEC-VL09-2026.PDF',
  },
];

export const VERA_CRAFT_PILLARS: VeraCraftPillar[] = [
  {
    id: 'stone',
    index: '01',
    title: 'Vật Liệu Nguyên Bản Tuyển Chọn',
    titleEn: 'Curated Raw Origins',
    subtitle: 'Đá Travertine Tivoli Ý & Gỗ Óc Chó Bắc Mỹ hạng FAS',
    description:
      'Mỗi phiến đá được chuyên gia của Vera trực tiếp tuyển chọn tại các mỏ đá lâu đời vùng Tivoli (Ý) dựa trên mật độ khoáng thạch và đường vân tự nhiên. Gỗ tự nhiên được sấy đạt chuẩn độ ẩm 8–10% để thích nghi hoàn hảo với khí hậu nhiệt đới ẩm Việt Nam.',
    metrics: [
      { label: 'Độ ẩm gỗ chuẩn hóa', value: '8–10%' },
      { label: 'Tỷ lệ chọn phôi đá', value: 'Top 12%' },
      { label: 'Nguồn gốc minh bạch', value: '100% FSC' },
    ],
    image: IMAGES.p7VeraDining,
    caption: 'Bề mặt đá Travertine mài mờ thủ công giữ trọn nét trầm tích nguyên sơ.',
  },
  {
    id: 'joinery',
    index: '02',
    title: 'Kỹ Nghệ Chế Tác Thủ Công',
    titleEn: 'Master Atelier Joinery',
    subtitle: 'Liên kết mộng âm dương & 64 giờ hoàn thiện bằng tay',
    description:
      'Chúng tôi từ chối sản xuất hàng loạt bằng ốc vít lộ thiên. Mọi khớp nối trên khung ghế và bàn ăn đều ứng dụng kỹ thuật ghép mộng truyền thống kết hợp đánh nhám qua 5 cấp độ giấy mịn, tạo cảm giác liền mạch như một tác phẩm điêu khắc khi chạm vào.',
    metrics: [
      { label: 'Giờ chế tác thủ công', value: '64+ giờ' },
      { label: 'Cấp độ đánh nhám mịn', value: '5 lớp' },
      { label: 'Bảo hành kết cấu', value: '10 năm' },
    ],
    image: IMAGES.p7VeraCraft,
    caption: 'Nghệ nhân kiểm tra từng milimet khớp mộng gỗ Óc Chó dưới ánh sáng tự nhiên.',
  },
  {
    id: 'sustainability',
    index: '03',
    title: 'Tiêu Chuẩn Bền Vững & An Toàn',
    titleEn: 'Timeless Sustainability',
    subtitle: 'Dầu lau thực vật 0% VOC · Tuổi thọ qua nhiều thế hệ',
    description:
      'Nội thất thực sự xa xỉ là nội thất không cần thay mới sau vài mùa xu hướng. Vera sử dụng 100% dầu lau nguồn gốc thực vật không mùi độc hại, an toàn tuyệt đối cho không gian sống gia đình và cung cấp dịch vụ bảo dưỡng, phục hồi bề mặt trọn đời.',
    metrics: [
      { label: 'Phát thải hóa chất VOC', value: '0.0%' },
      { label: 'Bảo dưỡng trọn đời', value: 'Định kỳ' },
      { label: 'Tỷ lệ vật liệu tự nhiên', value: '96%' },
    ],
    image: IMAGES.p7VeraShowroom,
    caption: 'Không gian kiến trúc bền vững, càng sử dụng lâu bề mặt càng lên nước ấm áp.',
  },
];

export const VERA_GALLERY_PROJECTS: VeraGalleryProject[] = [
  {
    id: 'proj-1',
    title: 'Biệt Thự Ánh Sáng Thảo Điền',
    location: 'Quận 2, TP. Hồ Chí Minh',
    year: '2026',
    architect: 'KTS. Trần Gia Huy · Studio K',
    image: IMAGES.p7VeraHero,
    aspect: 'wide',
    featuredProductIds: ['vl-03', 'vl-06', 'vl-09'],
    story:
      'Không gian phòng khách ngập tràn nắng chiều với tường vữa vôi ấm, hệ Sofa Aria và bàn trà đá nguyên khối Brutalist Plinth tạo nên điểm cân bằng hoàn mỹ giữa kiến trúc thô mộc và sự êm ái.',
  },
  {
    id: 'proj-2',
    title: 'Flagship Gallery Vòm Đá Travertine',
    location: 'Thảo Điền, TP. Hồ Chí Minh',
    year: '2026',
    architect: 'Vera Architecture Lab',
    image: IMAGES.p7VeraShowroom,
    aspect: 'wide',
    featuredProductIds: ['vl-01', 'vl-02', 'vl-03'],
    story:
      'Phòng trưng bày 680m² lấy cảm hứng từ tu viện Địa Trung Hải, nơi mỗi sản phẩm được đặt trên bệ đá riêng như tác phẩm bảo tàng.',
  },
  {
    id: 'proj-3',
    title: 'Phòng Ăn Penthouse Hồ Tây',
    location: 'Tây Hồ, Hà Nội',
    year: '2025',
    architect: 'Atelier Bắc Bộ',
    image: IMAGES.p7VeraDining,
    aspect: 'tall',
    featuredProductIds: ['vl-01', 'vl-08'],
    story:
      'Cửa vòm lớn đón trọn ánh sáng hồ Tây phản chiếu lên mặt bàn đá Travertine Sola và bộ 6 ghế gỗ Sồi đan dây thủ công Nara.',
  },
  {
    id: 'proj-4',
    title: 'Góc Thư Giãn Villa Sơn Trà',
    location: 'Sơn Trà, Đà Nẵng',
    year: '2025',
    architect: 'KTS. Lê Hoàng Minh',
    image: IMAGES.p7VeraLounge,
    aspect: 'tall',
    featuredProductIds: ['vl-02'],
    story:
      'Một khoảng lặng tách biệt nhìn ra biển sớm, nơi chiếc ghế Aura Lounge trở thành điểm chạm đầu tiên của mỗi buổi sáng bình yên.',
  },
  {
    id: 'proj-5',
    title: 'Sảnh Đón Biệt Thự Phú Mỹ Hưng',
    location: 'Quận 7, TP. Hồ Chí Minh',
    year: '2026',
    architect: 'Maison Interior Studio',
    image: IMAGES.p7VeraCredenza,
    aspect: 'square',
    featuredProductIds: ['vl-05', 'vl-04'],
    story:
      'Hệ tủ Credenza Kanso chạy dài theo hành lang đón sáng, tôn vinh nhịp điệu nan gỗ Óc Chó và độ tĩnh của mặt đá Travertine.',
  },
  {
    id: 'proj-6',
    title: 'Phòng Đọc Sách & Ánh Sáng Đêm',
    location: 'Ba Đình, Hà Nội',
    year: '2026',
    architect: 'Vera Bespoke Team',
    image: IMAGES.p7VeraLighting,
    aspect: 'square',
    featuredProductIds: ['vl-04', 'vl-07'],
    story:
      'Vẻ đẹp trầm lắng của ánh sáng hổ phách xuyên qua chao đá Alabaster Tây Ban Nha trên bệ đá nguyên khối.',
  },
];

export const VERA_SHOWROOMS: VeraShowroom[] = [
  {
    id: 'sr-hcm-td',
    city: 'TP.HCM',
    name: 'Vera Flagship Gallery — Thảo Điền',
    badge: 'Flagship 680m²',
    address: '28 Xuân Thủy, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh',
    hotline: '0343 758 848',
    hours: '09:00 – 20:00 (Thứ 2 – Chủ Nhật)',
    area: '680 m² · 2 tầng trưng bày & Thư viện vật liệu',
    image: IMAGES.p7VeraShowroom,
    coordinatesLabel: '10.8038° N, 106.7336° E',
    services: ['Trải nghiệm trọn bộ 3 BST', 'Thư viện 120+ mẫu đá & vải', 'Phòng tư vấn riêng cùng KTS'],
  },
  {
    id: 'sr-hcm-q1',
    city: 'TP.HCM',
    name: 'Vera Atelier Lounge — Đồng Khởi',
    badge: 'Private Salon',
    address: 'Tầng 3, 118 Đồng Khởi, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh',
    hotline: '0343 758 848',
    hours: '09:30 – 19:30 (Ưu tiên đặt lịch hẹn)',
    area: '320 m² · Không gian tư vấn Bespoke & Ánh sáng',
    image: IMAGES.p7VeraHero,
    coordinatesLabel: '10.7759° N, 106.7031° E',
    services: ['Tư vấn dự án Penthouse & Villa', 'Đặt đóng kích thước riêng', 'Thử ánh sáng dòng Lumina'],
  },
  {
    id: 'sr-hn',
    city: 'Hà Nội',
    name: 'Vera Gallery — Quảng An, Hồ Tây',
    badge: 'Northern Flagship',
    address: '42 Đặng Thai Mai, Phường Quảng An, Quận Tây Hồ, Hà Nội',
    hotline: '0343 758 848',
    hours: '09:00 – 19:30 (Thứ 2 – Chủ Nhật)',
    area: '520 m² · Biệt thự sân vườn trưng bày',
    image: IMAGES.p7VeraDining,
    coordinatesLabel: '21.0642° N, 105.8239° E',
    services: ['Trưng bày trọn bộ Monolith & Atelier', 'Tiếp đón đối tác Kiến trúc sư', 'Dịch vụ khảo sát tại nhà'],
  },
  {
    id: 'sr-dn',
    city: 'Đà Nẵng',
    name: 'Vera Coastal Studio — Sơn Trà',
    badge: 'Resort & Hospitality',
    address: '86 Võ Nguyên Giáp, Quận Sơn Trà, TP. Đà Nẵng',
    hotline: '0343 758 848',
    hours: '09:00 – 18:30 (Thứ 2 – Thứ 7)',
    area: '290 m² · Chuyên biệt Villa biển & Resort',
    image: IMAGES.p7VeraSofa,
    coordinatesLabel: '16.0614° N, 108.2478° E',
    services: ['Tư vấn vật liệu chống ẩm biển', 'Hồ sơ dự án Resort 5 sao', 'Đặt lịch tham quan riêng'],
  },
];

export const VERA_PRESS_PARTNERS = [
  { name: 'RED DOT DESIGN', sub: 'Winner 2025' },
  { name: 'ELLE DECORATION', sub: 'Featured Atelier' },
  { name: 'ARCHITECTURAL DIGEST', sub: 'Asia Edit' },
  { name: 'iF DESIGN AWARD', sub: 'Interior Craft' },
  { name: 'FSC CERTIFIED', sub: '100% Sustainable' },
  { name: 'VIỆN KIẾN TRÚC VN', sub: 'Đối tác Chiến lược' },
];

export const VERA_TIMELINE = [
  {
    year: '2011',
    title: 'Khởi Nguồn Từ Xưởng Mộc Thủ Công',
    desc: 'Thành lập xưởng chế tác đầu tiên với 8 nghệ nhân chuyên phục chế và hoàn thiện kỹ nghệ mộng gỗ tự nhiên không đinh vít.',
  },
  {
    year: '2016',
    title: 'Hợp Tác Mỏ Đá Tivoli & Thiết Kế Ý',
    desc: 'Thiết lập cầu nối nhập khẩu trực tiếp đá Travertine nguyên khối từ Ý và đồng sáng lập ngôn ngữ thiết kế tối giản kiến trúc.',
  },
  {
    year: '2021',
    title: 'Khai Trương Flagship Gallery Đầu Tiên',
    desc: 'Đưa mô hình phòng trưng bày kiểu bảo tàng (Gallery-style Showroom) vào Việt Nam, tập trung trải nghiệm chạm cảm vật liệu thực tế.',
  },
  {
    year: '2026',
    title: 'Chinh Phục Giải Thưởng Quốc Tế & 4 Gallery',
    desc: 'Sở hữu 4 Gallery tại TP.HCM, Hà Nội, Đà Nẵng cùng hơn 180 công trình biệt thự, penthouse và boutique resort cao cấp.',
  },
];

export const VERA_JOURNAL_ARTICLES: VeraJournalArticle[] = [
  {
    id: 'j-1',
    category: 'Vật liệu & Kiến trúc',
    date: 'Tháng 11, 2026',
    readTime: '5 phút đọc',
    title: 'Vì sao đá Travertine mài mờ chưa bao giờ lỗi thời trong không gian tối giản?',
    excerpt:
      'Khám phá cấu trúc lỗ khoáng tự nhiên và cách ánh sáng tự nhiên biến đổi sắc độ của phiến đá Ý qua bốn mùa trong năm.',
    image: IMAGES.p7VeraDining,
    body: [
      'Khác với vẻ bóng loáng có phần lạnh lẽo của đá công nghiệp, đá Travertine tự nhiên khai thác tại vùng Tivoli (Ý) mang trong mình sự ấm áp rất riêng nhờ cấu trúc lỗ khoáng hình thành qua hàng triệu năm trầm tích.',
      'Tại Vera Living, chúng tôi chọn phương pháp hoàn thiện mài mờ (Honed Matte) thay vì đánh bóng gương. Bề mặt mờ mịn giúp hấp thụ ánh sáng mềm mại, không gây lóa mắt dưới nắng chiều và đặc biệt tạo cảm giác êm tay mỗi khi gia chủ chạm vào.',
      'Qua thời gian sử dụng, bề mặt đá không hề cũ đi mà càng trở nên sâu sắc hơn — đúng với tinh thần "Quiet Luxury" mà các kiến trúc sư đương đại theo đuổi.',
    ],
  },
  {
    id: 'j-2',
    category: 'Nghệ nhân Atelier',
    date: 'Tháng 10, 2026',
    readTime: '4 phút đọc',
    title: '64 giờ phía sau đường cong liền khối của chiếc ghế thư giãn Aura Lounge',
    excerpt:
      'Ghé thăm xưởng chế tác Vera để chứng kiến quá trình chọn gỗ, ghép mộng âm dương và đánh nhám 5 cấp độ bằng tay.',
    image: IMAGES.p7VeraCraft,
    body: [
      'Để tạo nên phần tay vịn uốn cong tự nhiên như một nét vẽ liền mạch trên ghế Aura Lounge, người nghệ nhân phải chọn lọc những thanh gỗ Óc Chó Mỹ có hướng vân tương đồng nhất.',
      'Thay vì cắt ghép bằng đinh vít kim loại, các khớp nối được khóa bằng mộng âm dương chính xác đến từng phần mười milimet, sau đó đục gọt thủ công để xóa hoàn toàn ranh giới giữa hai khối gỗ.',
      'Sau 5 lượt đánh nhám tỉ mỉ và phủ dầu lau hữu cơ không mùi, khung ghế giữ trọn vẻ mộc mạc thanh cao cùng độ bền vượt qua nhiều thập kỷ.',
    ],
  },
  {
    id: 'j-3',
    category: 'Không gian sống',
    date: 'Tháng 09, 2026',
    readTime: '6 phút đọc',
    title: 'Nghệ thuật khoảng trắng: Đặt ít đồ hơn để căn nhà được thở',
    excerpt:
      'Cuộc trò chuyện cùng các kiến trúc sư đối tác của Vera Living về tỷ lệ hình khối, ánh sáng gián tiếp và sự tĩnh tại trong nhà ở.',
    image: IMAGES.p7VeraHero,
    body: [
      'Một ngôi nhà sang trọng thực sự hiếm khi đầy ắp đồ đạc. Sức hút của không gian đến từ tỷ lệ cân xứng giữa những món nội thất có chiều sâu vật liệu và khoảng trống để ánh sáng tự do di chuyển.',
      'Khi lựa chọn một hệ sofa dáng thấp kết hợp cùng bàn trà đá nguyên khối và một chiếc đèn sàn đồng mảnh mai, căn phòng lập tức mang nhịp thở chậm rãi và thư thái hơn sau mỗi ngày dài.',
    ],
  },
];
