import React, { useState } from 'react';
import {
  X,
  Bookmark,
  Trash2,
  ArrowRight,
  CheckCircle2,
  Download,
  ExternalLink,
  Calendar,
  MapPin,
  FileText,
  Sparkles,
  Phone,
  Clock,
} from 'lucide-react';
import { SafeImage } from '../../SafeImage';
import { CONTACT_CHANNELS } from '../../FloatingZaloButton';
import {
  VERA_PRODUCTS,
  VERA_SHOWROOMS,
  type VeraGalleryProject,
  type VeraJournalArticle,
  type VeraProduct,
  type VeraShowroom,
} from './veraLivingData';

export interface SavedInquiryItem {
  productId: string;
  swatchName: string;
  addedAt: string;
}

export interface ConsultationContext {
  mode: 'product' | 'showroom' | 'inquiry_list' | 'general';
  title: string;
  subtitle: string;
  prefilledSubject: string;
  prefilledShowroom?: string;
}

/* ============================================================================
 * 1. INQUIRY LIST DRAWER (Thay thế hoàn toàn cho Giỏ hàng)
 * ========================================================================== */
interface InquiryDrawerProps {
  open: boolean;
  items: SavedInquiryItem[];
  lang: 'vi' | 'en';
  onClose: () => void;
  onRemoveItem: (productId: string) => void;
  onSelectProduct: (product: VeraProduct) => void;
  onRequestConsultation: () => void;
}

export const BrandInquiryDrawer: React.FC<InquiryDrawerProps> = ({
  open,
  items,
  lang,
  onClose,
  onRemoveItem,
  onSelectProduct,
  onRequestConsultation,
}) => {
  if (!open) return null;

  const resolvedItems = items
    .map((entry) => ({
      entry,
      product: VERA_PRODUCTS.find((p) => p.id === entry.productId),
    }))
    .filter((x): x is { entry: SavedInquiryItem; product: VeraProduct } => Boolean(x.product));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#141414]/45 backdrop-blur-[2px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <aside className="relative z-10 w-full max-w-[430px] h-full bg-[#F8F6F2] text-[#141414] border-l border-[#E4DDD2] shadow-2xl flex flex-col animate-drawer-left">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#E4DDD2] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
              {lang === 'vi' ? 'Hồ sơ tuyển chọn' : 'Curated Dossier'}
            </p>
            <h3 className="font-holiday-serif text-xl text-[#141414] mt-0.5">
              {lang === 'vi' ? 'Danh Sách Quan Tâm' : 'Inquiry List'}{' '}
              <span className="text-sm font-sans text-[#6E6E6E]">({resolvedItems.length})</span>
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng danh sách quan tâm"
            className="w-9 h-9 rounded-full border border-[#DCD4C8] hover:border-[#141414] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Saved Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4 preview-scroll">
          {resolvedItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 px-4">
              <div className="w-12 h-12 rounded-full border border-[#DCD4C8] flex items-center justify-center text-[#A67C52] mb-4">
                <Bookmark className="w-5 h-5" />
              </div>
              <p className="font-holiday-serif text-lg text-[#141414]">
                {lang === 'vi' ? 'Chưa có thiết kế nào được lưu' : 'Your curated list is empty'}
              </p>
              <p className="text-xs text-[#6E6E6E] mt-2 max-w-[260px] leading-relaxed">
                {lang === 'vi'
                  ? 'Lưu lại những tác phẩm nội thất bạn quan tâm để nhận hồ sơ thông số chi tiết và tư vấn riêng từ chuyên gia Vera.'
                  : 'Save architectural pieces you admire to request tailored specifications and private consultation.'}
              </p>
            </div>
          ) : (
            resolvedItems.map(({ entry, product }) => (
              <div
                key={product.id}
                className="flex gap-4 p-3.5 bg-white border border-[#E7E1D7] hover:border-[#CBBCA6] transition-colors"
              >
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onSelectProduct(product);
                  }}
                  className="w-20 h-24 shrink-0 overflow-hidden bg-[#EFEBE4] cursor-pointer"
                >
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] tracking-[0.18em] uppercase text-[#A67C52] font-semibold">
                        {product.code} · {product.collectionName}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(product.id)}
                        aria-label={`Bỏ ${product.name}`}
                        className="text-[#8B857D] hover:text-[#141414] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(product);
                      }}
                      className="text-left font-holiday-serif text-[15px] text-[#141414] hover:text-[#A67C52] transition-colors leading-snug mt-1 cursor-pointer"
                    >
                      {lang === 'vi' ? product.name : product.nameEn}
                    </button>
                    <p className="text-[11px] text-[#6E6E6E] mt-1 line-clamp-1">
                      {lang === 'vi' ? 'Hoàn thiện:' : 'Finish:'} {entry.swatchName}
                    </p>
                  </div>

                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#1B3B2B] font-medium mt-2">
                    {lang === 'vi' ? 'Chế tác & Báo giá theo yêu cầu' : 'Bespoke Quote on Request'}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-5 border-t border-[#E4DDD2] bg-white space-y-3">
          <p className="text-[11px] text-[#6E6E6E] leading-relaxed">
            {lang === 'vi'
              ? 'Chuyên viên kiến trúc của VERA LIVING sẽ gửi báo giá dự án, mẫu vật liệu thực tế và lịch hẹn Showroom trong vòng 2 giờ.'
              : 'A VERA LIVING architectural specialist will respond with a tailored quotation and material samples within 2 hours.'}
          </p>
          <button
            type="button"
            disabled={resolvedItems.length === 0}
            onClick={onRequestConsultation}
            className="w-full py-3.5 px-5 bg-[#141414] hover:bg-[#2A2724] disabled:bg-[#CFC8BC] text-[#F8F6F2] text-xs uppercase tracking-[0.18em] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <span>
              {lang === 'vi'
                ? 'Gửi yêu cầu tư vấn cho các sản phẩm này'
                : 'Request Consultation for Selected Pieces'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </aside>
    </div>
  );
};

/* ============================================================================
 * 2. CONSULTATION / SHOWROOM BOOKING / QUOTE MODAL
 * ========================================================================== */
interface ConsultationModalProps {
  context: ConsultationContext | null;
  lang: 'vi' | 'en';
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const BrandConsultationModal: React.FC<ConsultationModalProps> = ({
  context,
  lang,
  onClose,
  onShowToast,
}) => {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [showroom, setShowroom] = useState(
    context?.prefilledShowroom || VERA_SHOWROOMS[0].name
  );
  const [visitDate, setVisitDate] = useState('2026-12-22');
  const [note, setNote] = useState('');
  const [submittedCode, setSubmittedCode] = useState<string | null>(null);

  if (!context) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !phone.trim()) return;
    const code = `VL-${Math.floor(10000 + Math.random() * 89999)}`;
    setSubmittedCode(code);
    onShowToast(
      lang === 'vi'
        ? `Đã tiếp nhận yêu cầu ${code} — Chuyên viên Vera sẽ liên hệ sớm.`
        : `Inquiry ${code} received — Our specialist will contact you shortly.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-[3px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-lg bg-[#F8F6F2] text-[#141414] border border-[#DDD5C9] shadow-2xl overflow-hidden animate-modal-pop max-h-[92vh] flex flex-col">
        <div className="px-6 py-5 border-b border-[#E4DDD2] flex items-start justify-between gap-4 bg-white">
          <div>
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
              VERA LIVING PRIVATE CONCIERGE
            </p>
            <h3 className="font-holiday-serif text-xl sm:text-2xl text-[#141414] mt-1">
              {context.title}
            </h3>
            <p className="text-xs text-[#6E6E6E] mt-1">{context.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu tư vấn"
            className="w-8 h-8 rounded-full border border-[#DCD4C8] hover:border-[#141414] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto preview-scroll">
          {submittedCode ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#1B3B2B] text-[#F8F6F2] flex items-center justify-center">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <div className="space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
                  {lang === 'vi' ? 'Xác nhận tiếp nhận hồ sơ' : 'Concierge Confirmation'} ·{' '}
                  {submittedCode}
                </p>
                <h4 className="font-holiday-serif text-2xl text-[#141414]">
                  {lang === 'vi' ? 'Cảm ơn quý khách đã kết nối' : 'Thank You for Reaching Out'}
                </h4>
                <p className="text-xs text-[#6E6E6E] max-w-sm mx-auto leading-relaxed">
                  {lang === 'vi'
                    ? `Chuyên viên tư vấn cấp cao của VERA LIVING đã nhận thông tin từ ${fullName} và sẽ phản hồi kèm hồ sơ chi tiết qua số ${phone}.`
                    : `Our senior architectural advisor has received your request and will contact ${fullName} shortly.`}
                </p>
              </div>

              <div className="p-4 bg-white border border-[#E4DDD2] text-left text-xs space-y-1.5">
                <p className="text-[#6E6E6E]">
                  <strong className="text-[#141414]">Nội dung quan tâm:</strong>{' '}
                  {context.prefilledSubject}
                </p>
                {context.mode === 'showroom' && (
                  <p className="text-[#6E6E6E]">
                    <strong className="text-[#141414]">Gallery hẹn gặp:</strong> {showroom} ({visitDate})
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                <a
                  href={CONTACT_CHANNELS.zaloUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-3 px-4 bg-[#1B3B2B] hover:bg-[#142D20] text-[#F8F6F2] text-xs uppercase tracking-[0.15em] font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Nhắn nhanh qua Zalo ({CONTACT_CHANNELS.phoneDisplay})</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="py-3 px-5 border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-white text-xs uppercase tracking-[0.15em] font-semibold transition-colors cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-3.5 bg-white border border-[#E4DDD2] text-xs">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#A67C52] font-semibold mb-1">
                  {lang === 'vi' ? 'Danh mục yêu cầu' : 'Selected Reference'}
                </p>
                <p className="text-[#141414] font-medium leading-relaxed">
                  {context.prefilledSubject}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                    Họ và tên *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="VD: Nguyễn Minh Anh"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-sm text-[#141414]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                    Số điện thoại / Zalo *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="09xx xxx xxx"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-sm text-[#141414]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                  Email nhận báo giá &amp; Catalogue
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tenban@studio.vn"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-sm text-[#141414]"
                />
              </div>

              {context.mode === 'showroom' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                      Chọn Showroom trải nghiệm
                    </label>
                    <select
                      value={showroom}
                      onChange={(e) => setShowroom(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-xs text-[#141414]"
                    >
                      {VERA_SHOWROOMS.map((sr) => (
                        <option key={sr.id} value={sr.name}>
                          {sr.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                      Ngày dự kiến ghé thăm
                    </label>
                    <input
                      type="date"
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-xs text-[#141414]"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#6E6E6E] font-semibold mb-1.5">
                  Ghi chú không gian / Kích thước tùy chỉnh
                </label>
                <textarea
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Chia sẻ diện tích phòng, phong cách kiến trúc hoặc thời điểm cần hoàn thiện..."
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DDD5C9] focus:border-[#141414] focus:outline-none text-sm text-[#141414] resize-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 px-5 bg-[#141414] hover:bg-[#2A2724] text-[#F8F6F2] text-xs uppercase tracking-[0.18em] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {context.mode === 'showroom'
                    ? 'Xác nhận đặt lịch trải nghiệm'
                    : 'Gửi yêu cầu báo giá & tư vấn'}
                </span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. BROCHURE / TECHNICAL SPEC SHEET PREVIEW & DOWNLOAD MODAL
 * ========================================================================== */
interface BrochureModalProps {
  product: VeraProduct | 'catalogue' | null;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}

export const BrandBrochureModal: React.FC<BrochureModalProps> = ({
  product,
  onClose,
  onShowToast,
}) => {
  if (!product) return null;

  const isCatalogue = product === 'catalogue';

  const handleDownloadSpec = () => {
    const content = isCatalogue
      ? [
          'VERA LIVING — FLAGSHIP LOOKBOOK & ARCHITECTURAL CATALOGUE 2026',
          '==============================================================',
          'Triết lý: Kiến tạo sự tĩnh tại từ Đá Travertine Ý & Gỗ Óc Chó Bắc Mỹ.',
          '',
          'DANH MỤC 03 BỘ SƯU TẬP CHỦ LỰC:',
          '01. Monolith Travertine — Bàn ăn Sola (VL-01), Bàn trà Brutalist Plinth (VL-06), Đôn Pillar (VL-07)',
          '02. Atelier Walnut — Ghế Aura Lounge (VL-02), Hệ Sofa Aria (VL-03), Tủ Kanso (VL-05), Ghế Nara (VL-08)',
          '03. Lumina Alabaster — Đèn bàn Orbis (VL-04), Đèn sàn Arca Bronze (VL-09)',
          '',
          'HỆ THỐNG FLAGSHIP GALLERY:',
          '- TP.HCM: 28 Xuân Thủy, Thảo Điền & 118 Đồng Khởi, Quận 1',
          '- Hà Nội: 42 Đặng Thai Mai, Quảng An, Tây Hồ',
          '- Đà Nẵng: 86 Võ Nguyên Giáp, Sơn Trà',
          'Hotline Concierge: 0343 758 848 · veraliving.webdepshop.vn',
        ].join('\n')
      : [
          `VERA LIVING — TECHNICAL SPECIFICATION SHEET (${product.brochureCode})`,
          '==============================================================',
          `Mã thiết kế: ${product.code}`,
          `Tên tác phẩm: ${product.name} (${product.nameEn})`,
          `Bộ sưu tập: ${product.collectionName}`,
          `Nhà thiết kế: ${product.designer} (${product.year})`,
          '',
          'THÔNG SỐ KỸ THUẬT:',
          `- Kích thước: ${product.specs.dimensions}`,
          `- Chất liệu chính: ${product.specs.primaryMaterial}`,
          `- Hoàn thiện bề mặt: ${product.specs.finish}`,
          `- Xuất xứ chế tác: ${product.specs.origin}`,
          `- Tiêu chuẩn: ${product.specs.standard}`,
          `- Bảo hành: ${product.specs.warranty}`,
          `- Thời gian chế tác: ${product.specs.leadTime}`,
          '',
          'Liên hệ tư vấn dự án & nhận mẫu vật liệu: Zalo 0343 758 848',
        ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isCatalogue
      ? 'VERA-LIVING-Catalogue-2026.txt'
      : `${product.code}-Technical-Spec.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onShowToast(
      isCatalogue
        ? 'Đã tải Hồ sơ năng lực & Catalogue VERA LIVING 2026.'
        : `Đã tải bản thông số kỹ thuật ${product.brochureCode}.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/65 backdrop-blur-[3px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-2xl bg-[#F8F6F2] text-[#141414] border border-[#DDD5C9] shadow-2xl overflow-hidden animate-modal-pop max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 bg-[#141414] text-[#F8F6F2] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <FileText className="w-4 h-4 text-[#A67C52]" />
            <span className="text-[11px] uppercase tracking-[0.2em] font-semibold">
              {isCatalogue ? 'VERA LIVING — CATALOGUE 2026' : `TECHNICAL SHEET · ${product.brochureCode}`}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bản xem trước brochure"
            className="w-8 h-8 rounded-full border border-white/20 hover:border-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto preview-scroll space-y-5">
          {isCatalogue ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center bg-white p-5 border border-[#E4DDD2]">
                <div className="aspect-[4/3] overflow-hidden bg-[#EFEBE4]">
                  <SafeImage
                    src={VERA_SHOWROOMS[0].image}
                    alt="VERA LIVING Catalogue 2026"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-2.5">
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#A67C52] font-semibold">
                    Edition 2026 · 148 Trang
                  </p>
                  <h4 className="font-holiday-serif text-2xl text-[#141414] leading-tight">
                    Hồ Sơ Năng Lực &amp; Tuyển Tập Thiết Kế Kiến Trúc
                  </h4>
                  <p className="text-xs text-[#6E6E6E] leading-relaxed">
                    Bao gồm bản vẽ tỷ lệ 2D/3D CAD, bảng mẫu đá Travertine Tivoli, gỗ Óc Chó FSC và 18 công trình biệt thự tiêu biểu trên toàn quốc.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { k: '03', v: 'Bộ sưu tập chủ lực' },
                  { k: '120+', v: 'Mẫu vật liệu & hoàn thiện' },
                  { k: 'CAD / BIM', v: 'Hỗ trợ file Kiến trúc sư' },
                ].map((item) => (
                  <div key={item.v} className="p-3.5 bg-white border border-[#E4DDD2]">
                    <p className="font-holiday-serif text-lg text-[#141414]">{item.k}</p>
                    <p className="text-[11px] text-[#6E6E6E] mt-0.5">{item.v}</p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="bg-white border border-[#E4DDD2] p-5 space-y-4">
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="w-28 h-32 shrink-0 overflow-hidden bg-[#EFEBE4]">
                  <SafeImage
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="space-y-1.5">
                  <span className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-semibold">
                    {product.code} · {product.collectionName}
                  </span>
                  <h4 className="font-holiday-serif text-xl text-[#141414]">{product.name}</h4>
                  <p className="text-xs text-[#6E6E6E] leading-relaxed">{product.designStory}</p>
                </div>
              </div>

              <div className="divide-y divide-[#EFEAE2] border-t border-[#EFEAE2] text-xs">
                {[
                  ['Kích thước tiêu chuẩn', product.specs.dimensions],
                  ['Chất liệu chính', product.specs.primaryMaterial],
                  ['Hoàn thiện bề mặt', product.specs.finish],
                  ['Xuất xứ & Chế tác', product.specs.origin],
                  ['Tiêu chuẩn chứng nhận', product.specs.standard],
                  ['Bảo hành & Bảo dưỡng', product.specs.warranty],
                ].map(([label, val]) => (
                  <div key={label} className="py-2.5 grid grid-cols-1 sm:grid-cols-3 gap-1">
                    <span className="text-[#6E6E6E] font-medium">{label}</span>
                    <span className="sm:col-span-2 text-[#141414]">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 border border-[#CFC7BB] hover:border-[#141414] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleDownloadSpec}
              className="px-6 py-2.5 bg-[#141414] hover:bg-[#2A2724] text-[#F8F6F2] text-xs uppercase tracking-[0.16em] font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{isCatalogue ? 'Tải Catalogue 2026' : 'Tải bản thông số kỹ thuật'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. EDITORIAL GALLERY LIGHTBOX + SHOWROOM MAP + JOURNAL READER MODALS
 * ========================================================================== */
interface GalleryLightboxProps {
  project: VeraGalleryProject | null;
  onClose: () => void;
  onOpenProduct: (product: VeraProduct) => void;
}

export const BrandGalleryLightbox: React.FC<GalleryLightboxProps> = ({
  project,
  onClose,
  onOpenProduct,
}) => {
  if (!project) return null;

  const featuredProducts = project.featuredProductIds
    .map((id) => VERA_PRODUCTS.find((p) => p.id === id))
    .filter((p): p is VeraProduct => Boolean(p));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#141414]/88 backdrop-blur-xs">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-5xl bg-[#181715] text-[#F8F6F2] border border-white/15 overflow-hidden animate-modal-pop max-h-[92vh] grid grid-cols-1 lg:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng chế độ xem ảnh"
          className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-[#141414]/80 border border-white/25 hover:border-white text-white flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="lg:col-span-8 bg-black flex items-center justify-center max-h-[55vh] lg:max-h-[85vh] overflow-hidden">
          <SafeImage
            src={project.image}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="lg:col-span-4 p-6 flex flex-col justify-between overflow-y-auto preview-scroll space-y-5">
          <div className="space-y-3">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#C89F72] font-semibold">
              Editorial Project · {project.year}
            </p>
            <h3 className="font-holiday-serif text-2xl leading-snug">{project.title}</h3>
            <p className="text-xs text-white/65 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C89F72]" />
              <span>{project.location}</span>
            </p>
            <p className="text-xs text-white/75 leading-relaxed pt-1">{project.story}</p>
            <p className="text-[11px] text-white/50">Kiến trúc sư: {project.architect}</p>
          </div>

          <div className="space-y-2.5 pt-4 border-t border-white/12">
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C89F72] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />
              <span>Tác phẩm xuất hiện trong không gian</span>
            </p>
            <div className="space-y-2">
              {featuredProducts.map((prod) => (
                <button
                  key={prod.id}
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenProduct(prod);
                  }}
                  className="w-full flex items-center gap-3 p-2.5 bg-white/5 hover:bg-white/12 border border-white/10 text-left transition-colors cursor-pointer"
                >
                  <div className="w-11 h-12 shrink-0 overflow-hidden bg-white/10">
                    <SafeImage
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] uppercase tracking-[0.16em] text-[#C89F72]">
                      {prod.code}
                    </p>
                    <p className="text-xs font-medium text-white truncate">{prod.name}</p>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ShowroomMapModalProps {
  showroom: VeraShowroom | null;
  onClose: () => void;
  onBookShowroom: (sr: VeraShowroom) => void;
}

export const BrandShowroomMapModal: React.FC<ShowroomMapModalProps> = ({
  showroom,
  onClose,
  onBookShowroom,
}) => {
  if (!showroom) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/60 backdrop-blur-[3px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative z-10 w-full max-w-xl bg-[#F8F6F2] text-[#141414] border border-[#DDD5C9] shadow-2xl overflow-hidden animate-modal-pop">
        <div className="px-6 py-4 bg-white border-b border-[#E4DDD2] flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#A67C52] font-semibold">
              Bản đồ định vị Gallery · {showroom.city}
            </p>
            <h4 className="font-holiday-serif text-lg">{showroom.name}</h4>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bản đồ"
            className="w-8 h-8 rounded-full border border-[#DCD4C8] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stylized Minimal Architectural Map Illustration */}
        <div className="relative h-56 bg-[#EAE4D9] overflow-hidden border-b border-[#DDD5C9]">
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage:
                'linear-gradient(to right, #A67C52 1px, transparent 1px), linear-gradient(to bottom, #A67C52 1px, transparent 1px)',
              backgroundSize: '36px 36px',
            }}
          />
          <svg viewBox="0 0 600 240" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <path d="M-20 170 Q180 140 320 120 T620 75" stroke="#FFFFFF" strokeWidth="10" fill="none" />
            <path d="M180 -10 L250 250" stroke="#FFFFFF" strokeWidth="7" fill="none" />
            <path d="M410 -10 L360 250" stroke="#F8F6F2" strokeWidth="5" fill="none" />
          </svg>
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
            <div className="px-3.5 py-1.5 bg-[#141414] text-[#F8F6F2] text-[11px] font-semibold tracking-wider uppercase shadow-lg">
              VERA LIVING · {showroom.city}
            </div>
            <div className="w-3 h-3 rounded-full bg-[#A67C52] border-2 border-white shadow mt-1.5" />
            <span className="mt-1 px-2 py-0.5 bg-white/90 text-[10px] font-mono text-[#6E6E6E]">
              {showroom.coordinatesLabel}
            </span>
          </div>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-2 text-xs text-[#4C4945]">
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#A67C52] shrink-0 mt-0.5" />
              <span>{showroom.address}</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#A67C52] shrink-0" />
              <span>{showroom.hours}</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#A67C52] shrink-0" />
              <span>Hotline riêng: {showroom.hotline}</span>
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookShowroom(showroom);
              }}
              className="flex-1 py-3 bg-[#141414] hover:bg-[#2A2724] text-[#F8F6F2] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              Đặt lịch hẹn tại Showroom này
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(showroom.address)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-3 border border-[#141414] text-[#141414] hover:bg-[#141414] hover:text-white text-xs uppercase tracking-[0.14em] font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

interface JournalReaderModalProps {
  article: VeraJournalArticle | null;
  onClose: () => void;
}

export const BrandJournalModal: React.FC<JournalReaderModalProps> = ({ article, onClose }) => {
  if (!article) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#141414]/65 backdrop-blur-[3px]">
      <div className="absolute inset-0" onClick={onClose} aria-hidden="true" />
      <article className="relative z-10 w-full max-w-2xl bg-[#F8F6F2] text-[#141414] border border-[#DDD5C9] shadow-2xl overflow-hidden animate-modal-pop max-h-[90vh] flex flex-col">
        <div className="relative h-56 sm:h-64 shrink-0 overflow-hidden bg-[#141414]">
          <SafeImage src={article.image} alt={article.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#141414]/75 via-transparent to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng bài viết"
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#141414]/75 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 text-[#F8F6F2]">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#E6C9A2]">
              {article.category} · {article.date} · {article.readTime}
            </p>
            <h3 className="font-holiday-serif text-xl sm:text-2xl mt-1 leading-snug">
              {article.title}
            </h3>
          </div>
        </div>

        <div className="p-6 sm:p-8 overflow-y-auto preview-scroll space-y-4">
          {article.body.map((paragraph, idx) => (
            <p key={idx} className="text-sm text-[#3A3835] leading-[1.85]">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
};
