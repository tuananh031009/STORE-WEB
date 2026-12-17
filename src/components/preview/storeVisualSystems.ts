import type { LucideIcon } from 'lucide-react';
import {
  Award,
  Clock,
  Flame,
  Leaf,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  Zap,
} from 'lucide-react';

export type HeroCarouselVariant =
  | 'split-lookbook'
  | 'tech-hardware'
  | 'editorial-magazine'
  | 'botanical-split'
  | 'culinary-showcase';

export interface StoreTrustItem {
  icon: LucideIcon;
  title: string;
  sub: string;
}

export interface StoreVisualSystem {
  isDark: boolean;
  carouselVariant: HeroCarouselVariant;
  canvasBg: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  headerClass: string;
  headerNavActive: string;
  headerNavIdle: string;
  brandWordmarkClass: string;
  searchInputClass: string;
  iconBtnClass: string;
  cardClass: string;
  cardImageBg: string;
  cardRadiusClass: string;
  cardAspectClass: string;
  cardTitleClass: string;
  cardPriceClass: string;
  cardSubBtnClass: string;
  filterBarClass: string;
  filterTabActive: string;
  filterTabIdle: string;
  selectClass: string;
  pdpSurfaceClass: string;
  pdpMutedBoxClass: string;
  pdpPriceBoxClass: string;
  pdpOptionActive: string;
  pdpOptionIdle: string;
  trustCardClass: string;
  trustIconClass: string;
  footerClass: string;
  mobileBarClass: string;
  mobileTabActive: string;
  mobileTabIdle: string;
  accentHex: string;
  carouselAccentBg: string;
  carouselCtaClass: string;
  carouselPillLabel: string;
  sectionEyebrow: string;
  sectionHeading: string;
  trustItems: StoreTrustItem[];
}

export function getStoreVisualSystem(
  templateId: string,
  hotline: string,
): StoreVisualSystem {
  switch (templateId) {
    case 'wholesale-fashion':
      return {
        isDark: false,
        carouselVariant: 'split-lookbook',
        canvasBg: 'bg-[#F6F2EA] text-[#1E1915]',
        textPrimary: 'text-[#1E1915]',
        textSecondary: 'text-[#5A4E43]',
        textMuted: 'text-[#87796B]',
        headerClass: 'bg-[#FFFDF9]/95 border-[#E2D8C8]',
        headerNavActive: 'text-[#1E1915] border-[#9A4B16]',
        headerNavIdle: 'border-transparent text-[#6E6053] hover:text-[#1E1915]',
        brandWordmarkClass: 'font-extrabold tracking-[0.04em] uppercase text-[#1E1915]',
        searchInputClass:
          'bg-[#F3EDE2] border-[#DDD2C0] text-[#1E1915] placeholder:text-[#8E7F70] focus:bg-white focus:border-[#9A4B16]',
        iconBtnClass:
          'bg-[#FFFDF9] border-[#DDD2C0] text-[#4A3F35] hover:bg-[#F3EDE2]',
        cardClass:
          'rounded-xl bg-[#FFFDF9] border border-[#E4DACB] hover:border-[#C7A782] hover:shadow-[0_18px_40px_-22px_rgba(30,25,21,0.22)]',
        cardImageBg: 'bg-[#EFE8DC]',
        cardRadiusClass: 'rounded-xl',
        cardAspectClass: 'aspect-[4/3]',
        cardTitleClass: 'font-bold text-[#1E1915] group-hover:text-[#9A4B16]',
        cardPriceClass: 'text-[#9A4B16]',
        cardSubBtnClass:
          'bg-[#F3EDE2] hover:bg-[#E7DCCB] text-[#1E1915]',
        filterBarClass: 'bg-[#FFFDF9] border-[#E2D8C8]',
        filterTabActive: 'bg-[#1E1915] text-[#FAF5EC] shadow-xs',
        filterTabIdle: 'text-[#6E6053] hover:text-[#1E1915]',
        selectClass: 'bg-[#FFFDF9] border-[#E2D8C8] text-[#3B3129]',
        pdpSurfaceClass: 'bg-[#FFFDF9] border-[#E2D8C8]',
        pdpMutedBoxClass: 'bg-[#F5EFE5] border-[#E2D8C8]',
        pdpPriceBoxClass: 'bg-[#FAF3E6] border-[#E7CFA8]',
        pdpOptionActive: 'border-[#1E1915] bg-[#1E1915] text-[#FAF5EC]',
        pdpOptionIdle: 'border-[#DDD2C0] bg-white text-[#3B3129] hover:border-[#9A4B16]',
        trustCardClass: 'bg-[#FFFDF9] border-[#E4DACB]',
        trustIconClass: 'bg-[#F3E8D6] text-[#9A4B16]',
        footerClass: 'bg-[#1E1915] border-[#332A23] text-[#D6CBBF]',
        mobileBarClass: 'bg-[#FFFDF9]/96 border-[#E2D8C8]',
        mobileTabActive: 'text-[#9A4B16]',
        mobileTabIdle: 'text-[#7C6F62]',
        accentHex: '#9A4B16',
        carouselAccentBg: 'bg-[#1E1915]',
        carouselCtaClass: 'bg-[#D97706] hover:bg-[#B45309] text-white',
        carouselPillLabel: 'XƯỞNG MAY TRỰC TIẾP · KHÔNG QUA TRUNG GIAN',
        sectionEyebrow: 'BẢNG HÀNG SỈ MỚI VỀ',
        sectionHeading: 'Mẫu bán chạy tại kho An Nhiên',
        trustItems: [
          { icon: Package, title: 'Sỉ từ 5 sản phẩm', sub: 'Lấy trộn size & màu' },
          { icon: Truck, title: 'Gửi chành & GHTK', sub: 'Đóng bao đi 63 tỉnh' },
          { icon: RefreshCw, title: 'Đổi lỗi SX 14 ngày', sub: 'Bao kiểm hàng kỹ' },
          { icon: Phone, title: 'Zalo Kho Sỉ 24/7', sub: hotline },
        ],
      };

    case 'tech-store':
      return {
        isDark: true,
        carouselVariant: 'tech-hardware',
        canvasBg: 'bg-[#090D16] text-[#F1F5F9]',
        textPrimary: 'text-[#F8FAFC]',
        textSecondary: 'text-[#CBD5E1]',
        textMuted: 'text-[#94A3B8]',
        headerClass: 'bg-[#0D1321]/95 border-[#1E293B]',
        headerNavActive: 'text-[#38BDF8] border-[#38BDF8]',
        headerNavIdle: 'border-transparent text-[#94A3B8] hover:text-white',
        brandWordmarkClass: 'font-extrabold tracking-[0.06em] uppercase text-white',
        searchInputClass:
          'bg-[#131C2E] border-[#24324A] text-white placeholder:text-[#64748B] focus:bg-[#162136] focus:border-[#38BDF8]',
        iconBtnClass:
          'bg-[#131C2E] border-[#24324A] text-[#CBD5E1] hover:bg-[#1B2840] hover:text-white',
        cardClass:
          'rounded-xl bg-[#111827] border border-[#1F2C44] hover:border-[#38BDF8]/60 hover:shadow-[0_20px_48px_-22px_rgba(56,189,248,0.28)]',
        cardImageBg: 'bg-white',
        cardRadiusClass: 'rounded-xl',
        cardAspectClass: 'aspect-[4/3]',
        cardTitleClass: 'font-bold text-white group-hover:text-[#38BDF8]',
        cardPriceClass: 'text-[#38BDF8]',
        cardSubBtnClass:
          'bg-[#1A2438] hover:bg-[#24324D] text-[#E2E8F0] border border-[#2B3A57]',
        filterBarClass: 'bg-[#111827] border-[#1F2C44]',
        filterTabActive: 'bg-[#0284C7] text-white shadow-xs',
        filterTabIdle: 'text-[#94A3B8] hover:text-white',
        selectClass: 'bg-[#111827] border-[#24324A] text-[#E2E8F0]',
        pdpSurfaceClass: 'bg-[#111827] border-[#1F2C44]',
        pdpMutedBoxClass: 'bg-[#162033] border-[#24324A]',
        pdpPriceBoxClass: 'bg-[#0E1E36] border-[#1D4ED8]/40',
        pdpOptionActive: 'border-[#38BDF8] bg-[#0284C7] text-white',
        pdpOptionIdle: 'border-[#24324A] bg-[#162033] text-[#CBD5E1] hover:border-[#38BDF8]',
        trustCardClass: 'bg-[#111827] border-[#1F2C44]',
        trustIconClass: 'bg-[#0E2440] text-[#38BDF8]',
        footerClass: 'bg-[#060910] border-[#1E293B] text-[#94A3B8]',
        mobileBarClass: 'bg-[#0D1321]/96 border-[#1E293B]',
        mobileTabActive: 'text-[#38BDF8]',
        mobileTabIdle: 'text-[#64748B]',
        accentHex: '#0284C7',
        carouselAccentBg: 'bg-[#0B1220]',
        carouselCtaClass: 'bg-[#0284C7] hover:bg-[#0369A1] text-white',
        carouselPillLabel: 'FLAGSHIP STORE · CHÍNH HÃNG VN/A · TRẢ GÓP 0%',
        sectionEyebrow: 'CÔNG NGHỆ & THIẾT BỊ FLAGSHIP',
        sectionHeading: 'Sản phẩm chính hãng sẵn showroom',
        trustItems: [
          { icon: Zap, title: 'Giao hỏa tốc 2H', sub: 'Nội thành TP.HCM & HN' },
          { icon: ShieldCheck, title: 'Chính hãng VN/A', sub: 'Nguyên seal · Full VAT' },
          { icon: RefreshCw, title: '1 đổi 1 trong 30 ngày', sub: 'Lỗi phần cứng NSX' },
          { icon: Award, title: 'Bảo hành IMEI', sub: hotline },
        ],
      };

    case 'local-brand':
      return {
        isDark: false,
        carouselVariant: 'editorial-magazine',
        canvasBg: 'bg-[#FAF7F2] text-[#171513]',
        textPrimary: 'text-[#171513]',
        textSecondary: 'text-[#524B45]',
        textMuted: 'text-[#877E75]',
        headerClass: 'bg-[#FAF7F2]/95 border-[#E6DFD5]',
        headerNavActive: 'text-[#171513] border-[#881337]',
        headerNavIdle: 'border-transparent text-[#6E655E] hover:text-[#171513]',
        brandWordmarkClass: 'font-holiday-serif italic text-base sm:text-lg tracking-wide text-[#171513]',
        searchInputClass:
          'bg-[#F2ECE3] border-[#DFD6C9] text-[#171513] placeholder:text-[#8F867D] focus:bg-white focus:border-[#171513]',
        iconBtnClass:
          'bg-[#FAF7F2] border-[#DFD6C9] text-[#2F2A26] hover:bg-[#EFE8DD]',
        cardClass:
          'rounded-sm bg-white border border-[#E8E1D7] hover:border-[#171513] hover:shadow-[0_20px_44px_-24px_rgba(23,21,19,0.2)]',
        cardImageBg: 'bg-[#F2ECE3]',
        cardRadiusClass: 'rounded-sm',
        cardAspectClass: 'aspect-[4/4]',
        cardTitleClass: 'font-semibold tracking-tight text-[#171513] group-hover:text-[#881337]',
        cardPriceClass: 'text-[#171513]',
        cardSubBtnClass:
          'bg-[#F4EFE7] hover:bg-[#E9E0D3] text-[#171513]',
        filterBarClass: 'bg-white border-[#E6DFD5]',
        filterTabActive: 'bg-[#171513] text-[#FAF7F2]',
        filterTabIdle: 'text-[#6E655E] hover:text-[#171513]',
        selectClass: 'bg-white border-[#E6DFD5] text-[#2F2A26]',
        pdpSurfaceClass: 'bg-white border-[#E6DFD5]',
        pdpMutedBoxClass: 'bg-[#F7F3EC] border-[#E6DFD5]',
        pdpPriceBoxClass: 'bg-[#F8F3ED] border-[#E6D6D9]',
        pdpOptionActive: 'border-[#171513] bg-[#171513] text-white',
        pdpOptionIdle: 'border-[#DFD6C9] bg-white text-[#2F2A26] hover:border-[#171513]',
        trustCardClass: 'bg-white border-[#E8E1D7]',
        trustIconClass: 'bg-[#F5EBEF] text-[#881337]',
        footerClass: 'bg-[#171513] border-[#2C2724] text-[#D2C9BF]',
        mobileBarClass: 'bg-[#FAF7F2]/96 border-[#E6DFD5]',
        mobileTabActive: 'text-[#881337]',
        mobileTabIdle: 'text-[#7C736B]',
        accentHex: '#881337',
        carouselAccentBg: 'bg-[#171513]',
        carouselCtaClass: 'bg-[#FAF7F2] hover:bg-white text-[#171513]',
        carouselPillLabel: 'ATELIER CAPSULE · AUTUMN / WINTER EDITION',
        sectionEyebrow: 'BỘ SƯU TẬP THIẾT KẾ GIỚI HẠN',
        sectionHeading: 'Thiết kế tuyển chọn từ Mộc Studio',
        trustItems: [
          { icon: Sparkles, title: 'Vải tuyển chọn', sub: 'Form may đo tinh tế' },
          { icon: Truck, title: 'Freeship từ 500k', sub: 'Hộp quà signature' },
          { icon: RefreshCw, title: 'Đổi size tận nhà', sub: 'Miễn phí trong 7 ngày' },
          { icon: Phone, title: 'Stylist tư vấn', sub: hotline },
        ],
      };

    case 'cosmetics':
      return {
        isDark: false,
        carouselVariant: 'botanical-split',
        canvasBg: 'bg-[#F2F6F3] text-[#123127]',
        textPrimary: 'text-[#123127]',
        textSecondary: 'text-[#3F5D51]',
        textMuted: 'text-[#6A8378]',
        headerClass: 'bg-[#FCFDFC]/95 border-[#D6E3DB]',
        headerNavActive: 'text-[#123127] border-[#2E6B53]',
        headerNavIdle: 'border-transparent text-[#527063] hover:text-[#123127]',
        brandWordmarkClass: 'font-holiday-serif font-bold tracking-wide text-[#123127]',
        searchInputClass:
          'bg-[#ECF2EE] border-[#CFE0D5] text-[#123127] placeholder:text-[#708B7F] focus:bg-white focus:border-[#2E6B53]',
        iconBtnClass:
          'bg-white border-[#D6E3DB] text-[#284A3E] hover:bg-[#EAF1EC]',
        cardClass:
          'rounded-2xl bg-white border border-[#D8E5DD] hover:border-[#6EA089] hover:shadow-[0_18px_40px_-22px_rgba(18,49,39,0.2)]',
        cardImageBg: 'bg-[#EDF3EF]',
        cardRadiusClass: 'rounded-2xl',
        cardAspectClass: 'aspect-[4/3]',
        cardTitleClass: 'font-bold text-[#123127] group-hover:text-[#1E6B4F]',
        cardPriceClass: 'text-[#1B5E44]',
        cardSubBtnClass:
          'bg-[#ECF3EE] hover:bg-[#DCE9E1] text-[#123127]',
        filterBarClass: 'bg-white border-[#D6E3DB]',
        filterTabActive: 'bg-[#123127] text-[#F2F6F3] shadow-xs',
        filterTabIdle: 'text-[#4E6B5F] hover:text-[#123127]',
        selectClass: 'bg-white border-[#D6E3DB] text-[#254539]',
        pdpSurfaceClass: 'bg-white border-[#D6E3DB]',
        pdpMutedBoxClass: 'bg-[#F1F6F3] border-[#D6E3DB]',
        pdpPriceBoxClass: 'bg-[#EAF4EE] border-[#BBD9C7]',
        pdpOptionActive: 'border-[#123127] bg-[#123127] text-white',
        pdpOptionIdle: 'border-[#CFE0D5] bg-white text-[#254539] hover:border-[#2E6B53]',
        trustCardClass: 'bg-white border-[#D8E5DD]',
        trustIconClass: 'bg-[#E5F2EA] text-[#1E6B4F]',
        footerClass: 'bg-[#123127] border-[#214A3C] text-[#C6D9CF]',
        mobileBarClass: 'bg-[#FCFDFC]/96 border-[#D6E3DB]',
        mobileTabActive: 'text-[#1E6B4F]',
        mobileTabIdle: 'text-[#6A8378]',
        accentHex: '#1E6B4F',
        carouselAccentBg: 'bg-[#123127]',
        carouselCtaClass: 'bg-[#123127] hover:bg-[#1A4537] text-white',
        carouselPillLabel: 'BOTANICAL LAB · CHUẨN DA LIỄU · THUẦN CHAY',
        sectionEyebrow: 'CHĂM SÓC DA LÀNH TÍNH',
        sectionHeading: 'Công thức chiết xuất thực vật nổi bật',
        trustItems: [
          { icon: Leaf, title: 'Thuần chay dịu nhẹ', sub: 'Không cồn & hương liệu' },
          { icon: ShieldCheck, title: 'Chính hãng tem phụ', sub: 'Đủ kiểm định & VAT' },
          { icon: RefreshCw, title: 'Cam kết đổi trả', sub: 'Hỗ trợ nếu kích ứng' },
          { icon: Phone, title: 'Soi da & tư vấn', sub: hotline },
        ],
      };

    case 'food-order':
    default:
      return {
        isDark: false,
        carouselVariant: 'culinary-showcase',
        canvasBg: 'bg-[#FFFBF2] text-[#163A28]',
        textPrimary: 'text-[#163A28]',
        textSecondary: 'text-[#4C5F54]',
        textMuted: 'text-[#7A847D]',
        headerClass: 'bg-white/95 border-[#EFE2CE]',
        headerNavActive: 'text-[#D95D24] border-[#D95D24]',
        headerNavIdle: 'border-transparent text-[#52655A] hover:text-[#163A28]',
        brandWordmarkClass: 'font-extrabold tracking-tight text-[#163A28]',
        searchInputClass:
          'bg-[#FAF2E4] border-[#EADAC1] text-[#163A28] placeholder:text-[#8E8272] focus:bg-white focus:border-[#D95D24]',
        iconBtnClass:
          'bg-white border-[#EADAC1] text-[#284A39] hover:bg-[#FAF2E4]',
        cardClass:
          'rounded-2xl bg-white border border-[#EFE2CE] hover:border-[#E3A076] hover:shadow-[0_18px_40px_-22px_rgba(217,93,36,0.22)]',
        cardImageBg: 'bg-[#FAF2E4]',
        cardRadiusClass: 'rounded-2xl',
        cardAspectClass: 'aspect-[4/3]',
        cardTitleClass: 'font-bold text-[#163A28] group-hover:text-[#D95D24]',
        cardPriceClass: 'text-[#D95D24]',
        cardSubBtnClass:
          'bg-[#FAF2E4] hover:bg-[#F3E4CB] text-[#163A28]',
        filterBarClass: 'bg-white border-[#EFE2CE]',
        filterTabActive: 'bg-[#D95D24] text-white shadow-xs',
        filterTabIdle: 'text-[#52655A] hover:text-[#163A28]',
        selectClass: 'bg-white border-[#EFE2CE] text-[#284A39]',
        pdpSurfaceClass: 'bg-white border-[#EFE2CE]',
        pdpMutedBoxClass: 'bg-[#FDF6EA] border-[#EFE2CE]',
        pdpPriceBoxClass: 'bg-[#FEF3E6] border-[#F6CFAF]',
        pdpOptionActive: 'border-[#D95D24] bg-[#D95D24] text-white',
        pdpOptionIdle: 'border-[#EADAC1] bg-white text-[#284A39] hover:border-[#D95D24]',
        trustCardClass: 'bg-white border-[#EFE2CE]',
        trustIconClass: 'bg-[#FEECE1] text-[#D95D24]',
        footerClass: 'bg-[#163A28] border-[#23523B] text-[#CDE0D5]',
        mobileBarClass: 'bg-white/96 border-[#EFE2CE]',
        mobileTabActive: 'text-[#D95D24]',
        mobileTabIdle: 'text-[#75847C]',
        accentHex: '#D95D24',
        carouselAccentBg: 'bg-[#163A28]',
        carouselCtaClass: 'bg-[#D95D24] hover:bg-[#BE4D1A] text-white',
        carouselPillLabel: 'BẾP EAT CLEAN TƯƠI MỖI NGÀY · GIAO NÓNG 30 PHÚT',
        sectionEyebrow: 'THỰC ĐƠN ĐẶT MÓN TRỰC TUYẾN',
        sectionHeading: 'Món ngon đủ dinh dưỡng giao nóng tận nơi',
        trustItems: [
          { icon: Clock, title: 'Giao nóng 30 phút', sub: 'Hộp giấy giữ nhiệt' },
          { icon: Flame, title: 'Rõ Calo & Macro', sub: 'Nấu mới từng đơn' },
          { icon: Leaf, title: 'Rau củ chuẩn VietGAP', sub: 'Không dầu chiên lại' },
          { icon: Phone, title: 'Hotline Bếp Mộc', sub: hotline },
        ],
      };
  }
}
