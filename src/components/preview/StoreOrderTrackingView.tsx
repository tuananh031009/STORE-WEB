import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Loader2,
  MapPin,
  Package,
  Phone,
  Search,
  Truck,
  User,
} from 'lucide-react';
import {
  formatVND,
  type DemoOrderRecord,
  type StoreTemplate,
} from '../../data/templates';
import { supabase, type OrderRow } from '../../lib/supabase';

interface StoreOrderTrackingViewProps {
  template: StoreTemplate;
  orders: DemoOrderRecord[];
  initialOrderCode?: string | null;
  isMobileViewport?: boolean;
}

const STEPS = [
  { step: 1, title: 'Đã tiếp nhận', desc: 'Hệ thống xác nhận đơn', icon: ClipboardList },
  { step: 2, title: 'Đang đóng gói', desc: 'Kiểm hàng & xuất kho', icon: Package },
  { step: 3, title: 'Đang giao hàng', desc: 'Shipper đang tới', icon: Truck },
  { step: 4, title: 'Giao thành công', desc: 'Hoàn tất đơn hàng', icon: CheckCircle2 },
] as const;

function mapDbStatusToStep(status: string | null | undefined): 1 | 2 | 3 | 4 {
  const s = (status ?? '').toLowerCase();
  if (s === 'delivered' || s === 'completed' || s === 'done') return 4;
  if (s === 'shipping' || s === 'in_transit' || s === 'shipped') return 3;
  if (s === 'confirmed' || s === 'packing' || s === 'processing' || s === 'paid') return 2;
  return 1;
}

function mapPaymentMethod(raw: string | null | undefined): DemoOrderRecord['paymentMethod'] {
  if (raw === 'COD') return 'COD';
  if (raw === 'Zalo') return 'Zalo';
  return 'VietQR';
}

function formatDbOrderDate(iso: string | null | undefined): string {
  if (!iso) return 'Đơn hệ thống';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Đơn hệ thống';
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

function mapOrderRowToDemoRecord(row: OrderRow): DemoOrderRecord {
  const items = Array.isArray(row.items) ? row.items : [];
  let itemsSummary = 'Đơn hàng Web Store';
  if (items.length === 1) {
    itemsSummary = `${items[0].name} (x${items[0].qty})`;
  } else if (items.length > 1) {
    itemsSummary = `${items[0].name} (x${items[0].qty}) và ${items.length - 1} sản phẩm khác`;
  }

  return {
    code: row.order_code,
    createdAt: formatDbOrderDate(row.created_at),
    customerName: row.customer_name,
    phone: row.customer_phone,
    address: row.customer_address,
    paymentMethod: mapPaymentMethod(row.payment_method),
    total: Number(row.total_amount) || 0,
    statusStep: mapDbStatusToStep(row.status),
    itemsSummary,
  };
}

export function StoreOrderTrackingView({
  template,
  orders,
  initialOrderCode,
  isMobileViewport = false,
}: StoreOrderTrackingViewProps) {
  const [remoteOrders, setRemoteOrders] = useState<DemoOrderRecord[]>([]);
  const [query, setQuery] = useState(initialOrderCode ?? orders[0]?.code ?? '');
  const [selectedOrder, setSelectedOrder] = useState<DemoOrderRecord | null>(
    () => orders.find((o) => o.code === initialOrderCode) ?? orders[0] ?? null,
  );
  const [searching, setSearching] = useState(false);
  const [notFound, setNotFound] = useState(false);

  // Merge local/session orders + recent remote Supabase orders cleanly (deduplicated by code)
  const mergedOrders = useMemo(() => {
    const map = new Map<string, DemoOrderRecord>();
    for (const ord of remoteOrders) {
      map.set(ord.code.toUpperCase(), ord);
    }
    for (const ord of orders) {
      if (!map.has(ord.code.toUpperCase())) {
        map.set(ord.code.toUpperCase(), ord);
      }
    }
    return Array.from(map.values());
  }, [orders, remoteOrders]);

  // Fetch recent orders from Supabase safely on mount (never errors UI if empty or RLS restricted)
  useEffect(() => {
    let cancelled = false;

    const loadRecentOrders = async () => {
      try {
        const { data, error } = await supabase
          .from('orders')
          .select(
            'id, order_code, user_id, customer_name, customer_phone, customer_address, items, total_amount, payment_method, status, created_at',
          )
          .order('created_at', { ascending: false })
          .limit(6);

        if (cancelled || error || !data) return;
        const mapped = (data as OrderRow[]).map(mapOrderRowToDemoRecord);
        setRemoteOrders(mapped);

        if (initialOrderCode) {
          const matched = mapped.find(
            (o) => o.code.toUpperCase() === initialOrderCode.toUpperCase(),
          );
          if (matched) {
            setSelectedOrder(matched);
            setNotFound(false);
          }
        }
      } catch {
        // Silently keep local/demo orders if offline
      }
    };

    void loadRecentOrders();
    return () => {
      cancelled = true;
    };
  }, [initialOrderCode]);

  useEffect(() => {
    if (initialOrderCode) {
      setQuery(initialOrderCode);
      const found = mergedOrders.find(
        (o) => o.code.toUpperCase() === initialOrderCode.toUpperCase(),
      );
      if (found) {
        setSelectedOrder(found);
        setNotFound(false);
      }
    }
  }, [initialOrderCode, mergedOrders]);

  const handleSearch = useCallback(
    async (searchRaw?: string) => {
      const cleaned = (searchRaw ?? query).trim().replace(/^#/, '');
      if (!cleaned) return;
      const lowerQ = cleaned.toLowerCase();
      const compactPhoneQ = lowerQ.replace(/\s+/g, '');

      // 1. Check in-memory merged list first for instant response
      const localMatch = mergedOrders.find(
        (o) =>
          o.code.toLowerCase() === lowerQ ||
          o.code.toLowerCase().includes(lowerQ) ||
          o.phone.replace(/\s+/g, '').includes(compactPhoneQ),
      );

      if (localMatch) {
        setSelectedOrder(localMatch);
        setNotFound(false);
        return;
      }

      // 2. Query Supabase `orders` table directly by order_code or customer_phone
      setSearching(true);
      setNotFound(false);
      try {
        const { data: byCode } = await supabase
          .from('orders')
          .select(
            'id, order_code, user_id, customer_name, customer_phone, customer_address, items, total_amount, payment_method, status, created_at',
          )
          .ilike('order_code', cleaned)
          .limit(1);

        if (byCode && byCode.length > 0) {
          const mapped = mapOrderRowToDemoRecord(byCode[0] as OrderRow);
          setRemoteOrders((prev) =>
            prev.some((p) => p.code === mapped.code) ? prev : [mapped, ...prev],
          );
          setSelectedOrder(mapped);
          setNotFound(false);
          return;
        }

        const escapedForLike = cleaned.replace(/[%_\\]/g, '\\$&');
        const { data: byPhone } = await supabase
          .from('orders')
          .select(
            'id, order_code, user_id, customer_name, customer_phone, customer_address, items, total_amount, payment_method, status, created_at',
          )
          .ilike('customer_phone', `%${escapedForLike}%`)
          .order('created_at', { ascending: false })
          .limit(1);

        if (byPhone && byPhone.length > 0) {
          const mapped = mapOrderRowToDemoRecord(byPhone[0] as OrderRow);
          setRemoteOrders((prev) =>
            prev.some((p) => p.code === mapped.code) ? prev : [mapped, ...prev],
          );
          setSelectedOrder(mapped);
          setNotFound(false);
          return;
        }

        setSelectedOrder(null);
        setNotFound(true);
      } catch {
        setSelectedOrder(null);
        setNotFound(true);
      } finally {
        setSearching(false);
      }
    },
    [query, mergedOrders],
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-2">
      {/* Search Box */}
      <div
        className={`rounded-2xl bg-white border border-slate-200 shadow-xs ${
          isMobileViewport ? 'p-3.5' : 'p-5 sm:p-6'
        }`}
      >
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-500 font-semibold">
          Tra cứu hành trình đơn hàng
        </p>
        <h3
          className={`font-extrabold text-slate-950 mt-1 ${
            isMobileViewport ? 'text-base' : 'text-xl'
          }`}
        >
          Theo dõi đơn hàng {template.storeBrandName}
        </h3>
        <p className="text-xs text-slate-500 mt-1.5">
          Nhập mã đơn hàng (VD: WDS-XXXXXX) hoặc số điện thoại đặt hàng để kiểm tra trực tiếp.
        </p>

        <div
          className={`mt-3.5 flex gap-2 ${
            isMobileViewport ? 'flex-col' : 'flex-col sm:flex-row'
          }`}
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleSearch()}
              placeholder="Nhập mã đơn (VD: WDS-84K29M) hoặc SĐT..."
              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950"
            />
          </div>
          <button
            type="button"
            disabled={searching}
            onClick={() => void handleSearch()}
            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-65 ${template.brandTheme.primaryBtn}`}
          >
            {searching ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang tra cứu...</span>
              </>
            ) : (
              <span>Tra cứu ngay</span>
            )}
          </button>
        </div>

        {/* Quick order pills */}
        {mergedOrders.length > 0 && (
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-slate-500 font-medium">Đơn gần đây:</span>
            {mergedOrders.slice(0, 6).map((ord) => (
              <button
                key={ord.code}
                type="button"
                onClick={() => {
                  setQuery(ord.code);
                  void handleSearch(ord.code);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                  selectedOrder?.code === ord.code
                    ? 'bg-slate-950 text-white border-slate-950'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-400'
                }`}
              >
                #{ord.code}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Not found */}
      {notFound && (
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-5 text-center text-sm text-rose-700">
          Không tìm thấy đơn hàng khớp với <strong>&ldquo;{query}&rdquo;</strong>. Hãy kiểm tra lại
          mã đơn hoặc chọn một trong các mã đơn ở trên.
        </div>
      )}

      {/* Order Timeline Card */}
      {selectedOrder && (
        <div
          className={`animate-panel-enter rounded-2xl bg-white border border-slate-200 space-y-5 shadow-xs ${
            isMobileViewport ? 'p-3.5' : 'p-5 sm:p-6'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm sm:text-base font-extrabold text-slate-950">
                  #{selectedOrder.code}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] sm:text-[11px] font-semibold">
                  {STEPS[selectedOrder.statusStep - 1].title}
                </span>
              </div>
              <p className="text-[11px] text-slate-500 mt-1">{selectedOrder.createdAt}</p>
            </div>

            <div className="text-right tabular-nums">
              <p className="text-[11px] text-slate-500">Tổng giá trị đơn</p>
              <p className="text-base sm:text-lg font-extrabold text-slate-950">
                {formatVND(selectedOrder.total)}
              </p>
            </div>
          </div>

          {/* 4-Step Progress Bar */}
          <div
            className={`grid gap-2.5 ${
              isMobileViewport ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'
            }`}
          >
            {STEPS.map((item) => {
              const Icon = item.icon;
              const reached = selectedOrder.statusStep >= item.step;
              const isCurrent = selectedOrder.statusStep === item.step;
              return (
                <div
                  key={item.step}
                  className={`rounded-xl p-3.5 border transition-all ${
                    isCurrent
                      ? 'bg-slate-950 text-white border-slate-950 shadow-sm'
                      : reached
                        ? 'bg-emerald-50/70 text-emerald-950 border-emerald-200'
                        : 'bg-slate-50 text-slate-400 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <Icon className="w-4 h-4" />
                    <span className="text-[10px] font-mono font-bold opacity-80">
                      0{item.step}
                    </span>
                  </div>
                  <p className="text-xs font-bold leading-snug">{item.title}</p>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      isCurrent
                        ? 'text-slate-300'
                        : reached
                          ? 'text-emerald-700'
                          : 'text-slate-400'
                    }`}
                  >
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Order Details */}
          <div
            className={`rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 grid gap-3 text-xs ${
              isMobileViewport ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'
            }`}
          >
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500">Người nhận</p>
                <p className="font-bold text-slate-900 mt-0.5">{selectedOrder.customerName}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500">Số điện thoại</p>
                <p className="font-bold text-slate-900 mt-0.5">{selectedOrder.phone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 sm:col-span-2">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-slate-500">Địa chỉ giao hàng</p>
                <p className="font-semibold text-slate-900 mt-0.5">{selectedOrder.address}</p>
              </div>
            </div>
            <div className="sm:col-span-2 pt-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
              <span className="text-slate-600">
                Chi tiết: <strong className="text-slate-900">{selectedOrder.itemsSummary}</strong>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-slate-800">
                Thanh toán: {selectedOrder.paymentMethod}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
