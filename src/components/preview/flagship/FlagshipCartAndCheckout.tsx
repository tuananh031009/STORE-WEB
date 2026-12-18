import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Minus,
  Package,
  Plus,
  QrCode,
  Search,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { formatVND } from '../../../data/templates';
import {
  buildFlagshipVietQRUrl,
  FLAGSHIP_FREESHIP_THRESHOLD,
  FLAGSHIP_SHIPPING_FEE,
  FLAGSHIP_VOUCHERS,
  type FlagshipCartItem,
  type FlagshipOrder,
} from '../../../data/flagshipLuxuryData';
import { CONTACT_CHANNELS } from '../../FloatingZaloButton';
import { SafeImage } from '../../SafeImage';
import { supabase } from '../../../lib/supabase';

/* ============================================================================
 * 1. SLIDE-OVER CART DRAWER
 * ============================================================================ */
interface FlagshipCartDrawerProps {
  open: boolean;
  items: FlagshipCartItem[];
  voucherCode: string;
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onApplyVoucher: (code: string) => void;
  onProceedCheckout: () => void;
  onShowToast: (msg: string) => void;
}

export function FlagshipCartDrawer({
  open,
  items,
  voucherCode,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onApplyVoucher,
  onProceedCheckout,
  onShowToast,
}: FlagshipCartDrawerProps) {
  const [voucherInput, setVoucherInput] = useState(voucherCode);

  if (!open) return null;

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
  const voucher = voucherCode ? FLAGSHIP_VOUCHERS[voucherCode] : undefined;
  const discountAmount = voucher
    ? subtotal >= voucher.minOrder
      ? voucher.type === 'percent'
        ? Math.round((subtotal * voucher.value) / 100)
        : voucher.value
      : 0
    : 0;
  const shippingFee =
    subtotal === 0 || subtotal >= FLAGSHIP_FREESHIP_THRESHOLD ? 0 : FLAGSHIP_SHIPPING_FEE;
  const grandTotal = Math.max(0, subtotal - discountAmount + shippingFee);

  const remainForFreeship = Math.max(0, FLAGSHIP_FREESHIP_THRESHOLD - subtotal);
  const freeshipPct = Math.min(100, Math.round((subtotal / FLAGSHIP_FREESHIP_THRESHOLD) * 100));

  const handleVoucherSubmit = (e: FormEvent) => {
    e.preventDefault();
    const normalized = voucherInput.trim().toUpperCase();
    if (!normalized) {
      onApplyVoucher('');
      return;
    }
    const found = FLAGSHIP_VOUCHERS[normalized];
    if (!found) {
      onShowToast('Mã giảm giá không hợp lệ. Thử mã WELCOME10 hoặc KOVA200.');
      return;
    }
    if (subtotal < found.minOrder) {
      onShowToast(`Mã ${normalized} áp dụng cho đơn từ ${formatVND(found.minOrder)}.`);
      return;
    }
    onApplyVoucher(normalized);
    onShowToast(`Đã áp dụng mã ${normalized} — ${found.label}.`);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]">
      <div className="flex-1" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-label="Giỏ hàng KOVA WEAR"
        className="animate-panel-enter w-full max-w-[420px] h-full bg-white text-[#111111] flex flex-col shadow-2xl border-l border-[#EAEAEA]"
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#EAEAEA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-[#111111]" strokeWidth={1.75} />
            <h2 className="text-sm font-semibold tracking-wide uppercase">
              Giỏ hàng ({items.reduce((s, i) => s + i.qty, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng giỏ hàng"
            className="w-8 h-8 inline-flex items-center justify-center hover:bg-[#F5F5F5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Freeship Progress Bar */}
        <div className="px-5 py-3 bg-[#F7F7F5] border-b border-[#EAEAEA] space-y-2">
          <div className="flex items-center justify-between text-xs">
            {remainForFreeship > 0 ? (
              <p className="text-[#444444]">
                Mua thêm{' '}
                <strong className="text-[#111111] tabular-nums">
                  {formatVND(remainForFreeship)}
                </strong>{' '}
                để được <strong>Miễn phí vận chuyển</strong>
              </p>
            ) : (
              <p className="text-[#24342B] font-medium flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>Đơn hàng của bạn đã được Miễn phí vận chuyển 24h</span>
              </p>
            )}
          </div>
          <div className="h-1 w-full bg-[#E5E5E2] overflow-hidden">
            <div
              className="h-full bg-[#111111] transition-all duration-300"
              style={{ width: `${freeshipPct}%` }}
            />
          </div>
        </div>

        {/* Cart Item List */}
        <div className="flex-1 overflow-y-auto divide-y divide-[#EFEFEF] px-5">
          {items.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <ShoppingBag className="w-10 h-10 mx-auto text-[#BDBDBD]" strokeWidth={1.3} />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#111111]">Giỏ hàng của bạn đang trống</p>
                <p className="text-xs text-[#666666]">
                  Khám phá bộ sưu tập mới 2026 và nhận ưu đãi 10% với mã WELCOME10.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 bg-[#111111] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#2A2A2A] transition-colors cursor-pointer"
              >
                Tiếp tục mua sắm
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.key} className="py-4 flex gap-3.5">
                <div className="w-20 aspect-[3/4] bg-[#F5F5F5] shrink-0 overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs sm:text-sm font-medium text-[#111111] leading-snug line-clamp-2">
                        {item.name}
                      </p>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Xóa ${item.name}`}
                        className="text-[#888888] hover:text-[#111111] p-1 cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="mt-1 text-[11px] text-[#666666] flex items-center gap-1.5">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-black/15 inline-block"
                        style={{ backgroundColor: item.colorHex }}
                      />
                      <span>{item.colorName}</span>
                      <span>·</span>
                      <span>Size {item.size}</span>
                    </p>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-[#DFDFDF]">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, -1)}
                        aria-label="Giảm số lượng"
                        className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-8 text-center text-xs font-medium tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.key, 1)}
                        aria-label="Tăng số lượng"
                        className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#F5F5F5] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <span className="text-xs sm:text-sm font-semibold text-[#111111] tabular-nums">
                      {formatVND(item.unitPrice * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer: Voucher + Subtotal + Checkout Button */}
        {items.length > 0 && (
          <div className="border-t border-[#EAEAEA] p-5 bg-white space-y-4">
            <form onSubmit={handleVoucherSubmit} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-[#888888] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value)}
                    placeholder="Nhập mã ưu đãi (VD: WELCOME10)"
                    className="w-full pl-8 pr-3 py-2 text-xs border border-[#DCDCDC] focus:border-[#111111] focus:outline-none uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 border border-[#111111] text-xs font-semibold hover:bg-[#111111] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  Áp dụng
                </button>
              </div>
              <div className="flex items-center justify-between text-[11px] text-[#666666]">
                <button
                  type="button"
                  onClick={() => {
                    setVoucherInput('WELCOME10');
                    onApplyVoucher('WELCOME10');
                    onShowToast('Đã áp dụng mã WELCOME10 giảm 10%.');
                  }}
                  className="underline underline-offset-2 hover:text-[#111111] cursor-pointer"
                >
                  Dùng nhanh: WELCOME10 (-10%)
                </button>
                {voucherCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setVoucherInput('');
                      onApplyVoucher('');
                    }}
                    className="text-rose-700 hover:underline cursor-pointer"
                  >
                    Gỡ mã {voucherCode}
                  </button>
                )}
              </div>
            </form>

            <div className="space-y-1.5 text-xs border-t border-[#F0F0F0] pt-3">
              <div className="flex justify-between text-[#555555]">
                <span>Tạm tính</span>
                <span className="tabular-nums">{formatVND(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#24342B] font-medium">
                  <span>Ưu đãi ({voucherCode})</span>
                  <span className="tabular-nums">-{formatVND(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#555555]">
                <span>Vận chuyển</span>
                <span className="tabular-nums">
                  {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-bold text-[#111111] pt-2 border-t border-[#EFEFEF]">
                <span>Tổng cộng</span>
                <span className="tabular-nums">{formatVND(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedCheckout}
              className="w-full min-h-[46px] bg-[#111111] hover:bg-[#292929] text-white text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Tiến hành thanh toán</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

/* ============================================================================
 * 2. STREAMLINED 1-STEP CHECKOUT & ORDER CONFIRMATION
 * ============================================================================ */
interface FlagshipCheckoutViewProps {
  items: FlagshipCartItem[];
  voucherCode: string;
  currentUserId?: string | null;
  onBackHome: () => void;
  onOrderCreated: (order: FlagshipOrder) => void;
  onGoTracking: (orderCode: string) => void;
  onShowToast: (msg: string) => void;
}

export function FlagshipCheckoutView({
  items,
  voucherCode,
  currentUserId,
  onBackHome,
  onOrderCreated,
  onGoTracking,
  onShowToast,
}: FlagshipCheckoutViewProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [note, setNote] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'VietQR' | 'COD'>('VietQR');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<FlagshipOrder | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [qrFailed, setQrFailed] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0);
  const voucher = voucherCode ? FLAGSHIP_VOUCHERS[voucherCode] : undefined;
  const discountAmount = voucher
    ? subtotal >= voucher.minOrder
      ? voucher.type === 'percent'
        ? Math.round((subtotal * voucher.value) / 100)
        : voucher.value
      : 0
    : 0;
  const shippingFee =
    subtotal === 0 || subtotal >= FLAGSHIP_FREESHIP_THRESHOLD ? 0 : FLAGSHIP_SHIPPING_FEE;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleCopyCode = (code: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    setCopiedCode(true);
    onShowToast(`Đã sao chép mã đơn ${code}`);
    window.setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      onShowToast('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Địa chỉ nhận hàng.');
      return;
    }
    setSubmitting(true);

    const randomDigits = Math.floor(1000 + Math.random() * 9000);
    const orderCode = `KV-${randomDigits}`;
    const now = new Date();
    const createdAt = `${String(now.getDate()).padStart(2, '0')}/${String(
      now.getMonth() + 1,
    ).padStart(2, '0')}/${now.getFullYear()} · ${String(now.getHours()).padStart(2, '0')}:${String(
      now.getMinutes(),
    ).padStart(2, '0')}`;

    const newOrder: FlagshipOrder = {
      orderCode,
      createdAt,
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      note: note.trim() || undefined,
      paymentMethod,
      voucherCode: discountAmount > 0 ? voucherCode : undefined,
      discountAmount,
      shippingFee,
      subtotal,
      total,
      statusStep: 1,
      items: [...items],
    };

    // Sync quietly to Supabase orders table as well without blocking local demo flow
    try {
      await supabase.from('orders').insert({
        order_code: orderCode,
        user_id: currentUserId ?? null,
        customer_name: newOrder.customerName,
        customer_phone: newOrder.phone,
        customer_address: newOrder.address,
        items: newOrder.items.map((it) => ({
          name: `${it.name} (${it.colorName} / ${it.size})`,
          qty: it.qty,
          price: it.unitPrice,
        })),
        total_amount: newOrder.total,
        payment_method: newOrder.paymentMethod,
        status: 'confirmed',
      });
    } catch {
      // LocalStorage persistence already guarantees smooth experience
    }

    onOrderCreated(newOrder);
    setCompletedOrder(newOrder);
    setSubmitting(false);
    onShowToast(`Đặt hàng thành công! Mã đơn của bạn là ${orderCode}.`);
  };

  if (completedOrder) {
    const qrUrl = buildFlagshipVietQRUrl(completedOrder.total, completedOrder.orderCode);
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
        <div className="text-center space-y-3">
          <CheckCircle2 className="w-11 h-11 text-[#24342B] mx-auto" strokeWidth={1.5} />
          <p className="text-xs tracking-[0.2em] uppercase text-[#9A7B4F] font-medium">
            Xác nhận đơn hàng thành công
          </p>
          <h2 className="font-holiday-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
            Cảm ơn {completedOrder.customerName} đã mua sắm tại KOVA WEAR
          </h2>
          <div className="inline-flex items-center gap-3 pt-1 text-sm">
            <span className="text-[#666666]">Mã đơn hàng:</span>
            <span className="font-mono font-bold text-[#111111] tracking-wider">
              {completedOrder.orderCode}
            </span>
            <button
              type="button"
              onClick={() => handleCopyCode(completedOrder.orderCode)}
              className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCDCDC] text-xs font-medium hover:border-[#111111] cursor-pointer"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCode ? 'Đã chép' : 'Sao chép'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 border border-[#E8E8E8] bg-[#FAFAFA] p-5 sm:p-7">
          {/* Left: Order Info & Items */}
          <div
            className={`${
              completedOrder.paymentMethod === 'VietQR' ? 'md:col-span-7' : 'md:col-span-12'
            } space-y-4`}
          >
            <h3 className="text-xs font-semibold uppercase tracking-widest text-[#111111] border-b border-[#E5E5E5] pb-2">
              Chi tiết giao hàng &amp; sản phẩm
            </h3>
            <div className="text-xs text-[#444444] space-y-1.5 leading-relaxed">
              <p>
                <span className="text-[#777777]">Người nhận:</span>{' '}
                <strong className="text-[#111111]">{completedOrder.customerName}</strong> ·{' '}
                <span className="font-mono">{completedOrder.phone}</span>
              </p>
              <p>
                <span className="text-[#777777]">Địa chỉ:</span> {completedOrder.address}
              </p>
              <p>
                <span className="text-[#777777]">Thanh toán:</span>{' '}
                <strong className="text-[#111111]">
                  {completedOrder.paymentMethod === 'VietQR'
                    ? 'Chuyển khoản VietQR tự động'
                    : 'COD — Thanh toán khi nhận hàng'}
                </strong>
              </p>
            </div>

            <div className="divide-y divide-[#EAEAEA] border-t border-[#EAEAEA] pt-2">
              {completedOrder.items.map((item) => (
                <div key={item.key} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-medium text-[#111111] truncate">{item.name}</p>
                    <p className="text-[#777777]">
                      {item.colorName} · Size {item.size} × {item.qty}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums shrink-0">
                    {formatVND(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#DCDCDC] pt-3 flex items-center justify-between text-sm font-bold text-[#111111]">
              <span>Tổng thanh toán</span>
              <span className="tabular-nums">{formatVND(completedOrder.total)}</span>
            </div>
          </div>

          {/* Right: Dynamic VietQR Card */}
          {completedOrder.paymentMethod === 'VietQR' && (
            <div className="md:col-span-5 bg-white border border-[#E5E5E5] p-4 flex flex-col items-center text-center space-y-3">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-[#24342B]">
                Quét mã VietQR tự điền số tiền
              </p>
              <div className="w-44 h-44 bg-[#F7F7F5] border border-[#E5E5E5] flex items-center justify-center overflow-hidden p-1.5">
                {!qrFailed ? (
                  <img
                    src={qrUrl}
                    alt={`Mã VietQR đơn ${completedOrder.orderCode}`}
                    referrerPolicy="no-referrer"
                    onError={() => setQrFailed(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-2 text-[#444444]">
                    <QrCode className="w-14 h-14 text-[#111111]" strokeWidth={1.3} />
                    <span className="text-[10px] font-mono">MB Bank · 0343758848</span>
                  </div>
                )}
              </div>
              <div className="text-[11px] text-[#555555] space-y-0.5 tabular-nums">
                <p>
                  Số tiền: <strong className="text-[#111111]">{formatVND(completedOrder.total)}</strong>
                </p>
                <p>
                  Nội dung: <strong className="font-mono text-[#111111]">KOVA WEAR {completedOrder.orderCode}</strong>
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onGoTracking(completedOrder.orderCode)}
            className="min-h-[44px] px-6 py-2.5 bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Theo dõi trạng thái đơn
          </button>
          <a
            href={CONTACT_CHANNELS.zaloUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-6 py-2.5 border border-[#111111] text-[#111111] hover:bg-[#F5F5F5] text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <span>Gửi đơn qua Zalo</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={onBackHome}
            className="min-h-[44px] px-5 py-2.5 text-xs font-medium text-[#555555] hover:text-[#111111] underline underline-offset-4 cursor-pointer"
          >
            Tiếp tục xem BST
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#111111] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Quay lại cửa hàng</span>
      </button>

      <h1 className="font-holiday-serif text-2xl sm:text-3xl font-semibold text-[#111111] mb-8">
        Thanh toán 1 bước
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Shipping + Payment */}
        <div className="lg:col-span-7 space-y-7">
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] border-b border-[#E5E5E5] pb-2">
              01. Thông tin giao hàng
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#333333] mb-1.5">
                  Họ và tên *
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="VD: Nguyễn Minh Anh"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D8D8] focus:border-[#111111] focus:outline-none bg-white"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#333333] mb-1.5">
                  Số điện thoại *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="VD: 0909 123 456"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#D8D8D8] focus:border-[#111111] focus:outline-none bg-white tabular-nums"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#333333] mb-1.5">
                Địa chỉ nhận hàng *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D8D8] focus:border-[#111111] focus:outline-none bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#333333] mb-1.5">
                Ghi chú giao hàng (tùy chọn)
              </label>
              <input
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Giao giờ hành chính, gói hộp quà"
                className="w-full px-3.5 py-2.5 text-sm border border-[#D8D8D8] focus:border-[#111111] focus:outline-none bg-white"
              />
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] border-b border-[#E5E5E5] pb-2">
              02. Phương thức thanh toán
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMethod('VietQR')}
                className={`p-4 text-left border transition-colors cursor-pointer space-y-1.5 ${
                  paymentMethod === 'VietQR'
                    ? 'border-[#111111] bg-[#F7F7F5]'
                    : 'border-[#E0E0E0] hover:border-[#999999]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111] inline-flex items-center gap-1.5">
                    <QrCode className="w-4 h-4" />
                    Chuyển khoản VietQR
                  </span>
                  {paymentMethod === 'VietQR' && <Check className="w-4 h-4 text-[#111111]" />}
                </div>
                <p className="text-[11px] text-[#666666] leading-relaxed">
                  Tự tạo mã QR đúng số tiền &amp; mã đơn hàng. Ưu tiên xử lý đóng gói ngay.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('COD')}
                className={`p-4 text-left border transition-colors cursor-pointer space-y-1.5 ${
                  paymentMethod === 'COD'
                    ? 'border-[#111111] bg-[#F7F7F5]'
                    : 'border-[#E0E0E0] hover:border-[#999999]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#111111] inline-flex items-center gap-1.5">
                    <Truck className="w-4 h-4" />
                    Thanh toán COD
                  </span>
                  {paymentMethod === 'COD' && <Check className="w-4 h-4 text-[#111111]" />}
                </div>
                <p className="text-[11px] text-[#666666] leading-relaxed">
                  Kiểm tra sản phẩm nguyên tem nhãn rồi mới thanh toán tiền mặt cho shipper.
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5 border border-[#E5E5E5] bg-[#FAFAFA] p-5 sm:p-6 space-y-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#111111] border-b border-[#E5E5E5] pb-2">
            Tóm tắt đơn hàng ({items.reduce((s, i) => s + i.qty, 0)} sản phẩm)
          </h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={item.key} className="flex gap-3 items-center">
                <div className="w-14 aspect-[3/4] bg-white border border-[#EAEAEA] shrink-0 overflow-hidden">
                  <SafeImage
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#111111] line-clamp-1">{item.name}</p>
                  <p className="text-[11px] text-[#666666]">
                    {item.colorName} · Size {item.size} · SL {item.qty}
                  </p>
                </div>
                <span className="text-xs font-semibold tabular-nums shrink-0">
                  {formatVND(item.unitPrice * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="space-y-2 border-t border-[#E5E5E5] pt-4 text-xs">
            <div className="flex justify-between text-[#555555]">
              <span>Tạm tính</span>
              <span className="tabular-nums">{formatVND(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#24342B] font-medium">
                <span>Mã ưu đãi ({voucherCode})</span>
                <span className="tabular-nums">-{formatVND(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#555555]">
              <span>Vận chuyển tiêu chuẩn 24h</span>
              <span className="tabular-nums">
                {shippingFee === 0 ? 'Miễn phí' : formatVND(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#111111] pt-3 border-t border-[#DCDCDC]">
              <span>Tổng thanh toán</span>
              <span className="tabular-nums">{formatVND(total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full min-h-[48px] bg-[#111111] hover:bg-[#292929] disabled:opacity-50 text-white text-xs font-semibold uppercase tracking-[0.14em] transition-colors cursor-pointer"
          >
            {submitting ? 'Đang tạo đơn hàng...' : `Đặt hàng · ${formatVND(total)}`}
          </button>

          <p className="text-[11px] text-[#666666] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#24342B]" />
            <span>Bảo mật thông tin · Đổi trả miễn phí trong 30 ngày</span>
          </p>
        </div>
      </form>
    </div>
  );
}

/* ============================================================================
 * 3. ORDER TRACKING VIEW
 * ============================================================================ */
interface FlagshipTrackingViewProps {
  orders: FlagshipOrder[];
  initialQuery?: string;
  onBackHome: () => void;
}

const TRACKING_STEPS = [
  { step: 1, title: 'Đã tiếp nhận', desc: 'Hệ thống đã xác nhận đơn' },
  { step: 2, title: 'Đang đóng gói', desc: 'Kiểm tra & đóng hộp Signature' },
  { step: 3, title: 'Đang giao hàng', desc: 'Shipper đang trên đường giao' },
  { step: 4, title: 'Hoàn thành', desc: 'Giao thành công & kích hoạt bảo hành' },
] as const;

export function FlagshipTrackingView({
  orders,
  initialQuery = '',
  onBackHome,
}: FlagshipTrackingViewProps) {
  const [query, setQuery] = useState(initialQuery || orders[0]?.orderCode || 'KV-202601');
  const [searchedQuery, setSearchedQuery] = useState(
    initialQuery || orders[0]?.orderCode || 'KV-202601',
  );

  const normalized = searchedQuery.trim().toLowerCase();
  const matchedOrder = orders.find(
    (o) =>
      o.orderCode.toLowerCase() === normalized ||
      o.phone.replace(/\s+/g, '') === normalized.replace(/\s+/g, ''),
  );

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    setSearchedQuery(query);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#555555] hover:text-[#111111] cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Quay lại cửa hàng</span>
      </button>

      <div className="space-y-2">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B4F] font-medium">
          KOVA WEAR · Order Tracking
        </p>
        <h1 className="font-holiday-serif text-2xl sm:text-3xl font-semibold text-[#111111]">
          Tra cứu hành trình đơn hàng
        </h1>
        <p className="text-xs sm:text-sm text-[#555555]">
          Nhập Mã đơn hàng hoặc Số điện thoại đặt hàng để xem tiến độ xử lý thực tế.
        </p>
      </div>

      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#888888] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nhập mã đơn (VD: KV-202601) hoặc SĐT..."
            className="w-full pl-10 pr-4 py-3 text-sm border border-[#D4D4D4] focus:border-[#111111] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="min-h-[46px] px-7 bg-[#111111] hover:bg-[#292929] text-white text-xs font-semibold uppercase tracking-widest cursor-pointer"
        >
          Tra cứu
        </button>
      </form>

      {/* Quick Pick Saved / Demo Orders */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-[#666666]">
        <span>Đơn gần đây:</span>
        {orders.slice(0, 4).map((ord) => (
          <button
            key={ord.orderCode}
            type="button"
            onClick={() => {
              setQuery(ord.orderCode);
              setSearchedQuery(ord.orderCode);
            }}
            className={`px-2.5 py-1 border font-mono text-[11px] transition-colors cursor-pointer ${
              matchedOrder?.orderCode === ord.orderCode
                ? 'border-[#111111] bg-[#111111] text-white'
                : 'border-[#DCDCDC] hover:border-[#111111] text-[#111111]'
            }`}
          >
            {ord.orderCode}
          </button>
        ))}
      </div>

      {matchedOrder ? (
        <div className="border border-[#E5E5E5] bg-white p-5 sm:p-8 space-y-7">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEEEEE] pb-4">
            <div>
              <p className="text-xs text-[#666666]">
                Mã đơn hàng · <span className="font-mono font-bold text-[#111111]">{matchedOrder.orderCode}</span>
              </p>
              <p className="text-xs text-[#777777] mt-0.5">
                Đặt lúc {matchedOrder.createdAt} · {matchedOrder.paymentMethod}
              </p>
            </div>
            <p className="text-base font-bold text-[#111111] tabular-nums">
              {formatVND(matchedOrder.total)}
            </p>
          </div>

          {/* 4-Step Progress Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {TRACKING_STEPS.map((st) => {
              const reached = matchedOrder.statusStep >= st.step;
              return (
                <div key={st.step} className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 inline-flex items-center justify-center text-[11px] font-mono font-bold ${
                        reached
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F0F0F0] text-[#999999]'
                      }`}
                    >
                      {reached ? <Check className="w-3.5 h-3.5" /> : st.step}
                    </span>
                    <div
                      className={`flex-1 h-[2px] ${
                        reached ? 'bg-[#111111]' : 'bg-[#EAEAEA]'
                      }`}
                    />
                  </div>
                  <div>
                    <p
                      className={`text-xs font-semibold ${
                        reached ? 'text-[#111111]' : 'text-[#999999]'
                      }`}
                    >
                      {st.title}
                    </p>
                    <p className="text-[11px] text-[#777777] mt-0.5 leading-snug">{st.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Customer & Items */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-t border-[#EEEEEE] pt-5 text-xs">
            <div className="space-y-1.5">
              <p className="font-semibold uppercase tracking-wider text-[#111111]">
                Người nhận hàng
              </p>
              <p className="text-[#333333] font-medium">{matchedOrder.customerName}</p>
              <p className="text-[#666666] font-mono">{matchedOrder.phone}</p>
              <p className="text-[#666666]">{matchedOrder.address}</p>
            </div>
            <div className="space-y-2">
              <p className="font-semibold uppercase tracking-wider text-[#111111]">
                Sản phẩm trong kiện hàng
              </p>
              {matchedOrder.items.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-2 text-[#444444]">
                  <span className="truncate">
                    {item.name} ({item.colorName} / {item.size}) × {item.qty}
                  </span>
                  <span className="font-semibold text-[#111111] tabular-nums shrink-0">
                    {formatVND(item.unitPrice * item.qty)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="border border-[#E5E5E5] bg-[#FAFAFA] p-10 text-center space-y-2">
          <Package className="w-8 h-8 text-[#999999] mx-auto" strokeWidth={1.4} />
          <p className="text-sm font-semibold text-[#111111]">
            Không tìm thấy đơn hàng khớp với “{searchedQuery}”
          </p>
          <p className="text-xs text-[#666666]">
            Hãy thử nhập mã mẫu <span className="font-mono font-bold">KV-202601</span> hoặc đặt thử 1 đơn mới để kiểm tra ngay.
          </p>
        </div>
      )}
    </div>
  );
}
