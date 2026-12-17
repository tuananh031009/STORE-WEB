import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  MapPin,
  MessageCircle,
  PackageCheck,
  QrCode,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  Zap,
  Loader2,
} from 'lucide-react';
import {
  formatVND,
  type DemoOrderRecord,
  type StoreTemplate,
} from '../../data/templates';
import type { StoreMemberProfile } from './StoreMemberAuthModal';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { SafeImage } from '../SafeImage';

export interface StoreCartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  variantLabel: string;
  unitPrice: number;
  qty: number;
}

interface StoreCheckoutViewProps {
  template: StoreTemplate;
  cart: StoreCartItem[];
  storeMember?: StoreMemberProfile | null;
  isMobileViewport: boolean;
  onBackToShop: () => void;
  onCompleteOrder: (order: DemoOrderRecord) => void;
  onGoToTracking: (orderCode: string) => void;
  onShowToast: (msg: string) => void;
}

const VOUCHERS: Record<
  string,
  { label: string; type: 'percent' | 'freeship'; value: number }
> = {
  WEBSTORE10: { label: 'Giảm 10% tổng đơn hàng', type: 'percent', value: 0.1 },
  FREESHIP: { label: 'Miễn phí vận chuyển toàn quốc', type: 'freeship', value: 0 },
};

export function StoreCheckoutView({
  template,
  cart,
  storeMember,
  isMobileViewport,
  onBackToShop,
  onCompleteOrder,
  onGoToTracking,
  onShowToast,
}: StoreCheckoutViewProps) {
  const { user } = useAuth();
  const [customerName, setCustomerName] = useState(storeMember?.name ?? '');
  const [phone, setPhone] = useState(storeMember?.phone ?? '');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'VietQR' | 'COD' | 'Zalo'>('VietQR');
  const [voucherInput, setVoucherInput] = useState(storeMember ? 'WEBSTORE10' : '');
  const [appliedVoucher, setAppliedVoucher] = useState<string | null>(
    storeMember ? 'WEBSTORE10' : null,
  );
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedToCloud, setSavedToCloud] = useState(false);
  const [createdOrder, setCreatedOrder] = useState<DemoOrderRecord | null>(null);
  const [copiedTransfer, setCopiedTransfer] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const baseShipping =
    deliveryMethod === 'express' ? 35000 : subtotal >= 500000 ? 0 : 30000;
  const shippingFee =
    appliedVoucher === 'FREESHIP' ? 0 : baseShipping;
  const discountAmount =
    appliedVoucher === 'WEBSTORE10' ? Math.round(subtotal * 0.1) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const previewTransferCode = `WS${Math.floor(1000 + (subtotal % 8999))}`;

  const handleFillSample = () => {
    setCustomerName('Nguyễn Khánh Linh');
    setPhone('0909 888 666');
    setAddress('245 Cách Mạng Tháng 8, Quận 3, TP.HCM');
    setNote('Giao giờ hành chính, gọi trước 15 phút giúp mình.');
    setFormError(null);
    onShowToast('Đã điền nhanh thông tin khách hàng mẫu.');
  };

  const handleApplyVoucher = (codeRaw?: string) => {
    const code = (codeRaw ?? voucherInput).trim().toUpperCase();
    if (!code) return;
    if (VOUCHERS[code]) {
      setAppliedVoucher(code);
      setVoucherInput(code);
      setVoucherError(null);
      onShowToast(`Áp dụng thành công mã ${code}: ${VOUCHERS[code].label}`);
    } else {
      setVoucherError('Mã không hợp lệ. Hãy thử WEBSTORE10 hoặc FREESHIP.');
    }
  };

  const handleCopyTransfer = () => {
    navigator.clipboard?.writeText(previewTransferCode).catch(() => {});
    setCopiedTransfer(true);
    onShowToast(`Đã sao chép nội dung chuyển khoản: ${previewTransferCode}`);
    setTimeout(() => setCopiedTransfer(false), 1800);
  };

  const generateOrderCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(6);
    if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < 6; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    let suffix = '';
    for (let i = 0; i < 6; i += 1) {
      suffix += chars.charAt(bytes[i] % chars.length);
    }
    return `WDS-${suffix}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setFormError(
        'Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng (hoặc bấm "Điền nhanh mẫu").',
      );
      return;
    }
    if (cart.length === 0) {
      setFormError('Giỏ hàng đang trống. Vui lòng thêm sản phẩm trước khi đặt hàng.');
      return;
    }

    setFormError(null);
    setSubmitting(true);

    const code = generateOrderCode();
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const summary =
      cart.length === 1
        ? `${cart[0].name} (x${cart[0].qty})`
        : `${cart[0].name} (x${cart[0].qty}) và ${cart.length - 1} sản phẩm khác`;

    const fullAddress = note.trim() ? `${address.trim()} · Ghi chú: ${note.trim()}` : address.trim();
    const dbStatus = paymentMethod === 'VietQR' ? 'confirmed' : 'pending';

    try {
      const { error } = await supabase.from('orders').insert({
        order_code: code,
        user_id: user?.id ?? null,
        customer_name: customerName.trim(),
        customer_phone: phone.trim(),
        customer_address: fullAddress,
        items: cart.map(({ productId, name, image, variantLabel, unitPrice, qty }) => ({
          productId,
          name,
          image,
          variantLabel,
          unitPrice,
          qty,
        })),
        total_amount: finalTotal,
        payment_method: paymentMethod,
        status: dbStatus,
      });

      if (error) {
        setFormError(
          'Không thể lưu đơn hàng lên máy chủ lúc này. Vui lòng thử bấm Xác nhận đặt hàng lại.',
        );
        return;
      }

      const order: DemoOrderRecord = {
        code,
        createdAt: `Vừa đặt · ${hh}:${mm}`,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: fullAddress,
        paymentMethod,
        total: finalTotal,
        statusStep: paymentMethod === 'VietQR' ? 2 : 1,
        itemsSummary: summary,
      };

      setSavedToCloud(true);
      setCreatedOrder(order);
      onCompleteOrder(order);
    } catch {
      setFormError('Kết nối mạng bị gián đoạn khi đặt hàng. Vui lòng thử lại.');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto py-8 px-4">
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 text-center shadow-[0_24px_60px_-24px_rgba(15,23,42,0.16)]">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-5">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-emerald-700 font-semibold">
            {savedToCloud
              ? 'Đặt hàng thành công · Đã lưu vào hệ thống'
              : 'Đặt hàng thành công'}
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight mt-2">
            Cảm ơn {createdOrder.customerName}!
          </h3>
          <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
            Đơn hàng của bạn tại <strong className="text-slate-900">{template.storeBrandName}</strong> đã được hệ thống ghi nhận và sẵn sàng tra cứu trực tiếp bằng mã đơn hoặc số điện thoại.
          </p>

          <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-200/90 p-5 text-left space-y-3 text-sm">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <span className="text-slate-500">Mã đơn hàng</span>
              <span className="font-mono font-bold text-slate-950 text-base">
                #{createdOrder.code}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Sản phẩm</span>
              <span className="font-medium text-slate-900 text-right max-w-[65%] truncate">
                {createdOrder.itemsSummary}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Thanh toán</span>
              <span className="font-semibold text-slate-900">
                {createdOrder.paymentMethod === 'VietQR'
                  ? 'Chuyển khoản VietQR Tự động'
                  : createdOrder.paymentMethod === 'COD'
                  ? 'Thanh toán khi nhận hàng (COD)'
                  : 'Chốt đơn nhanh qua Zalo'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500">Địa chỉ giao</span>
              <span className="text-slate-700 text-right max-w-[65%]">
                {createdOrder.address}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200">
              <span className="font-semibold text-slate-900">Tổng thanh toán</span>
              <span className="text-lg font-extrabold text-slate-950">
                {formatVND(createdOrder.total)}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => onGoToTracking(createdOrder.code)}
              className={`inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${template.brandTheme.primaryBtn}`}
            >
              <PackageCheck className="w-4 h-4" />
              Theo dõi đơn #{createdOrder.code}
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 hover:bg-slate-50 text-sm font-semibold transition-colors cursor-pointer"
            >
              Tiếp tục mua sắm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay lại gian hàng
        </button>

        <button
          type="button"
          onClick={handleFillSample}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-700 hover:bg-indigo-100 text-xs font-semibold transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Điền nhanh thông tin mẫu
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className={`grid ${isMobileViewport ? 'grid-cols-1 gap-4' : 'grid-cols-1 lg:grid-cols-12 gap-6'}`}
      >
        {/* Left: Customer, Shipping & Payment */}
        <div className={`${isMobileViewport ? 'space-y-4' : 'lg:col-span-7 space-y-5'}`}>
          {/* Step 1: Shipping Address */}
          <div className={`rounded-2xl bg-white border border-slate-200 space-y-3.5 ${isMobileViewport ? 'p-3.5' : 'p-5'}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-slate-950 text-white text-xs font-bold flex items-center justify-center">
                1
              </span>
              <h4 className="text-base font-bold text-slate-950">
                Thông tin người nhận hàng
              </h4>
            </div>

            {formError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {formError}
              </div>
            )}

            <div className={`grid gap-3 ${isMobileViewport ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Họ và tên <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="VD: Nguyễn Khánh Linh"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Số điện thoại <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0909 888 666"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Địa chỉ nhận hàng <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Ghi chú giao hàng (tuỳ chọn)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Giao giờ hành chính, cho xem hàng trước khi nhận..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
              />
            </div>
          </div>

          {/* Step 2: Delivery Method */}
          <div className={`rounded-2xl bg-white border border-slate-200 space-y-3 ${isMobileViewport ? 'p-3.5' : 'p-5'}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-slate-950 text-white text-xs font-bold flex items-center justify-center">
                2
              </span>
              <h4 className="text-sm sm:text-base font-bold text-slate-950">
                Phương thức vận chuyển
              </h4>
            </div>

            <div className={`grid gap-2.5 ${isMobileViewport ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
              <button
                type="button"
                onClick={() => setDeliveryMethod('standard')}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  deliveryMethod === 'standard'
                    ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950">
                    <Truck className="w-4 h-4 text-slate-700" />
                    Giao tiêu chuẩn
                  </span>
                  <span className="text-xs font-bold text-emerald-700">
                    {subtotal >= 500000 ? 'Miễn phí' : '30.000đ'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Nhận hàng trong 1–3 ngày · Miễn phí đơn từ 500k
                </p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryMethod('express')}
                className={`text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  deliveryMethod === 'express'
                    ? 'border-slate-950 bg-slate-50 ring-1 ring-slate-950'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-950">
                    <Zap className="w-4 h-4 text-amber-600" />
                    Hỏa tốc 2 giờ
                  </span>
                  <span className="text-xs font-bold text-slate-900">35.000đ</span>
                </div>
                <p className="text-[11px] text-slate-500 mt-1.5">
                  Giao ngay trong 2 giờ nội thành TP.HCM & Hà Nội
                </p>
              </button>
            </div>
          </div>

          {/* Step 3: Payment Method */}
          <div className={`rounded-2xl bg-white border border-slate-200 space-y-3.5 ${isMobileViewport ? 'p-3.5' : 'p-5'}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-slate-950 text-white text-xs font-bold flex items-center justify-center">
                3
              </span>
              <h4 className="text-sm sm:text-base font-bold text-slate-950">
                Phương thức thanh toán
              </h4>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'VietQR', label: 'VietQR', icon: QrCode },
                  { id: 'COD', label: 'COD', icon: Banknote },
                  { id: 'Zalo', label: 'Zalo', icon: MessageCircle },
                ] as const
              ).map((tab) => {
                const Icon = tab.icon;
                const active = paymentMethod === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setPaymentMethod(tab.id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 rounded-xl border text-[11px] sm:text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-slate-950 bg-slate-950 text-white shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {paymentMethod === 'VietQR' && (
              <div
                className={`rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center gap-3.5 ${
                  isMobileViewport ? 'flex-col' : 'flex-col sm:flex-row'
                }`}
              >
                {/* Visual crisp QR code box */}
                <div className="w-28 h-28 rounded-xl bg-white border border-slate-200 p-2 shrink-0 flex flex-col items-center justify-center shadow-xs">
                  <svg viewBox="0 0 100 100" className="w-full h-full text-slate-950">
                    <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                    <rect x="68" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                    <rect x="4" y="68" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                    <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                    <rect x="40" y="8" width="8" height="8" fill="currentColor" />
                    <rect x="52" y="16" width="8" height="16" fill="currentColor" />
                    <rect x="40" y="40" width="18" height="18" fill="currentColor" />
                    <rect x="66" y="42" width="10" height="10" fill="currentColor" />
                    <rect x="82" y="46" width="12" height="8" fill="currentColor" />
                    <rect x="42" y="66" width="12" height="12" fill="currentColor" />
                    <rect x="62" y="66" width="14" height="8" fill="currentColor" />
                    <rect x="80" y="66" width="14" height="14" fill="currentColor" />
                    <rect x="60" y="82" width="24" height="12" fill="currentColor" />
                  </svg>
                </div>
                <div className="flex-1 text-xs space-y-1.5 text-center sm:text-left">
                  <p className="font-bold text-slate-950">
                    Quét VietQR — Tự động xác nhận sau 5 giây
                  </p>
                  <p className="text-slate-600">
                    Ngân hàng: <strong className="text-slate-900">MB Bank</strong> · STK:{' '}
                    <strong className="font-mono text-slate-900">0909 888 9999</strong>
                  </p>
                  <p className="text-slate-600">
                    Chủ TK: <strong className="text-slate-900">{template.storeBrandName}</strong>
                  </p>
                  <div className="pt-1 flex items-center justify-center sm:justify-start gap-2">
                    <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-mono font-bold text-slate-950">
                      ND: {previewTransferCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyTransfer}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-950 text-white font-semibold hover:bg-slate-800 cursor-pointer"
                    >
                      {copiedTransfer ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedTransfer ? 'Đã chép' : 'Sao chép'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === 'COD' && (
              <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-3.5 text-xs text-emerald-900 leading-relaxed">
                Khách được mở gói hàng kiểm tra đúng mẫu, đúng size trước khi thanh toán tiền mặt cho shipper.
              </div>
            )}

            {paymentMethod === 'Zalo' && (
              <div className="rounded-xl bg-sky-50 border border-sky-200 p-3.5 text-xs text-sky-900 leading-relaxed">
                Hệ thống sẽ tự động tạo tin nhắn giỏ hàng gồm đầy đủ tên sản phẩm, size và tổng tiền để gửi thẳng sang Zalo Shop tư vấn thêm.
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary & Voucher */}
        <div className={`${isMobileViewport ? '' : 'lg:col-span-5'}`}>
          <div
            className={`rounded-2xl bg-white border border-slate-200 space-y-4 ${
              isMobileViewport ? 'p-3.5' : 'p-5 sticky top-4'
            }`}
          >
            <h4 className="text-base font-bold text-slate-950">
              Đơn hàng của bạn ({cart.reduce((s, i) => s + i.qty, 0)} sản phẩm)
            </h4>

            <div className="max-h-56 overflow-y-auto space-y-3 pr-1">
              {cart.map((item) => (
                <div key={item.key} className="flex items-center gap-3">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-900 truncate">{item.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {item.variantLabel} · SL: {item.qty}
                    </p>
                  </div>
                  <p className="text-xs font-bold text-slate-950 shrink-0">
                    {formatVND(item.unitPrice * item.qty)}
                  </p>
                </div>
              ))}
            </div>

            {/* Voucher input */}
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Nhập mã giảm giá..."
                    className="w-full pl-8 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold uppercase text-slate-900 focus:outline-none focus:bg-white focus:border-slate-950"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => handleApplyVoucher()}
                  className="px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Áp dụng
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(['WEBSTORE10', 'FREESHIP'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => handleApplyVoucher(code)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                      appliedVoucher === code
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-400'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
              {voucherError && (
                <p className="text-[11px] text-rose-600 font-medium">{voucherError}</p>
              )}
            </div>

            {/* Totals */}
            <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span className="font-semibold text-slate-900">{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-emerald-700">
                  {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span>Giảm giá ({appliedVoucher})</span>
                  <span>-{formatVND(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between items-baseline pt-2.5 border-t border-slate-200">
                <span className="text-sm font-bold text-slate-950">Tổng cộng</span>
                <span className="text-xl font-extrabold text-slate-950">
                  {formatVND(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className={`w-full py-3.5 rounded-xl text-sm font-bold transition-all cursor-pointer shadow-md inline-flex items-center justify-center gap-2 disabled:opacity-65 disabled:cursor-not-allowed ${template.brandTheme.primaryBtn}`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang lưu đơn hàng...</span>
                </>
              ) : (
                <span>Xác nhận đặt hàng · {formatVND(finalTotal)}</span>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              <span>Bảo mật thông tin · Đổi trả dễ dàng trong 7 ngày</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
