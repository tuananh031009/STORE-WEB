import { useState, useEffect, useCallback, useRef, type FormEvent, type ChangeEvent } from 'react';
import {
  X,
  Plus,
  Package,
  Pencil,
  Trash2,
  Upload,
  Link2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowLeft,
  ExternalLink,
  RefreshCw,
  Inbox,
  Mail,
  Copy,
  MessageCircle,
  Clock,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  supabase,
  PRODUCT_CATEGORY_OPTIONS,
  dbCategoryToLabel,
  isSafeImageUrl,
  uploadProductImageToSupabase,
  type DemoRequestRow,
  type ProductCategoryDb,
  type ProductRow,
} from '../lib/supabase';
import {
  buildFormattedLeadTicketText,
  buildGmailComposeHref,
  formatVietnamTimestamp,
  normalizeVnPhoneDigits,
  type DemoLeadInput,
} from '../lib/leadEmail';
import { formatVND, STORE_TEMPLATES, type StoreTemplate } from '../data/templates';
import { SafeImage } from './SafeImage';

interface ShopDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onProductsChanged: () => void;
  onPreviewTemplate: (template: StoreTemplate) => void;
}

interface ProductFormState {
  name: string;
  templateCategory: ProductCategoryDb;
  price: string;
  wholesalePrice: string;
  minWholesaleQty: string;
  description: string;
  imageUrl: string;
  isActive: boolean;
}

const EMPTY_FORM: ProductFormState = {
  name: '',
  templateCategory: 'wholesale_fashion',
  price: '',
  wholesalePrice: '',
  minWholesaleQty: '5',
  description: '',
  imageUrl: '',
  isActive: true,
};

interface AiDraftProduct {
  id: string;
  name: string;
  price: string;
  originalPrice: string;
  category: string;
  variants: string;
  description: string;
}

const SAMPLE_BULK_PRICE_LIST = `Áo blazer linen kem 450k sale 390k size S, M, L — vải linen tưng mềm mịn
Váy lụa cổ đổ cao cấp 1.2tr màu Trắng kem, Đen, Đỏ đô (hàng thiết kế)
Quần ống suông cạp cao 280k size S M L XL tôn dáng
Set bộ công sở vest + chân váy 690k giảm còn 590k màu Be, Xám khói`;

export function ShopDashboardModal({
  isOpen,
  onClose,
  onProductsChanged,
  onPreviewTemplate,
}: ShopDashboardModalProps) {
  const { user, displayName } = useAuth();
  const [activeTab, setActiveTab] = useState<'products' | 'leads'>('products');
  const [products, setProducts] = useState<ProductRow[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'all' | ProductCategoryDb>('all');

  const [demoRequests, setDemoRequests] = useState<DemoRequestRow[]>([]);
  const [loadingLeads, setLoadingLeads] = useState(false);
  const [leadsError, setLeadsError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'list' | 'form' | 'ai_import'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadInfo, setUploadInfo] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [mutatingId, setMutatingId] = useState<string | null>(null);

  // AI Bulk Importer state
  const [aiCategory, setAiCategory] = useState<ProductCategoryDb>('wholesale_fashion');
  const [aiRawText, setAiRawText] = useState('');
  const [aiParsing, setAiParsing] = useState(false);
  const [aiSavingBulk, setAiSavingBulk] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiDrafts, setAiDrafts] = useState<AiDraftProduct[]>([]);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const aiFileInputRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? null : prev));
    }, 3000);
  }, []);

  const fetchOwnerProducts = useCallback(async () => {
    if (!user?.id) return;
    setLoadingList(true);
    setListError(null);
    try {
      const { data, error } = await supabase
        .from('products')
        .select(
          'id, user_id, template_category, name, price, wholesale_price, min_wholesale_qty, image_url, description, specs, is_active, created_at',
        )
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        setListError('Không thể tải danh sách sản phẩm lúc này. Vui lòng thử lại.');
        return;
      }

      setProducts((data ?? []) as ProductRow[]);
    } catch {
      setListError('Kết nối máy chủ bị gián đoạn. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setLoadingList(false);
    }
  }, [user?.id]);

  const fetchDemoRequests = useCallback(async () => {
    if (!user?.id) return;
    setLoadingLeads(true);
    setLeadsError(null);
    try {
      const { data, error } = await supabase
        .from('demo_requests')
        .select('id, shop_name, phone_zalo, industry, service_type, note, status, created_at')
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) {
        setLeadsError(
          'Không thể đọc danh sách phiếu demo (kiểm tra quyền RLS bảng demo_requests trên Supabase hoặc mở trực tiếp bằng Gmail).',
        );
        return;
      }

      setDemoRequests((data ?? []) as DemoRequestRow[]);
    } catch {
      setLeadsError('Kết nối máy chủ bị gián đoạn khi tải danh sách phiếu demo.');
    } finally {
      setLoadingLeads(false);
    }
  }, [user?.id]);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab('products');
    setViewMode('list');
    setEditingId(null);
    setConfirmDeleteId(null);
    setServerError(null);
    setFormErrors({});
    setUploadInfo(null);
    void fetchOwnerProducts();
    void fetchDemoRequests();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !saving && !uploadingImage) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, fetchOwnerProducts, fetchDemoRequests, onClose, saving, uploadingImage]);

  if (!isOpen || !user) return null;

  const openCreateForm = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      templateCategory: categoryFilter === 'all' ? 'wholesale_fashion' : categoryFilter,
    });
    setFormErrors({});
    setServerError(null);
    setUploadInfo(null);
    setViewMode('form');
  };

  const openAiImportView = () => {
    setAiCategory(categoryFilter === 'all' ? 'wholesale_fashion' : categoryFilter);
    setAiError(null);
    setViewMode('ai_import');
  };

  const handleAiFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 512 * 1024) {
      setAiError('Tệp bảng giá quá lớn (tối đa 512KB). Vui lòng chia nhỏ dưới 8.000 ký tự.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      if (!content.trim()) {
        setAiError('Tệp bạn chọn đang trống, không có dữ liệu sản phẩm.');
        return;
      }
      setAiError(null);
      setAiRawText(content.slice(0, 8000));
    };
    reader.onerror = () => {
      setAiError('Không thể đọc tệp bảng giá. Vui lòng thử định dạng .csv hoặc .txt.');
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleParseWithAi = async () => {
    const trimmed = aiRawText.trim();
    if (!trimmed) {
      setAiError('Vui lòng dán bảng giá hoặc tải tệp .csv / .txt trước khi tách sản phẩm.');
      return;
    }
    if (trimmed.length > 8000) {
      setAiError('Nội dung tối đa 8.000 ký tự mỗi lần tách. Vui lòng rút gọn bớt nhé.');
      return;
    }

    setAiParsing(true);
    setAiError(null);
    try {
      const res = await fetch('/api/ai/parse-products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawText: trimmed }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        products?: Array<{
          name?: string;
          price?: number;
          originalPrice?: number | null;
          category?: string;
          variants?: string[];
          description?: string;
        }>;
        error?: string;
      };

      if (!res.ok) {
        setAiError(
          data.error || 'AI không thể phân tích bảng giá lúc này. Vui lòng kiểm tra và thử lại.',
        );
        return;
      }

      const list = Array.isArray(data.products) ? data.products : [];
      if (list.length === 0) {
        setAiError(
          'AI chưa nhận diện được sản phẩm nào có tên & giá rõ ràng. Bạn thử thêm đơn giá cạnh tên sản phẩm nhé.',
        );
        return;
      }

      setAiDrafts(
        list.map((item, idx) => ({
          id: `ai-${Date.now()}-${idx}`,
          name: (item.name || '').trim(),
          price: item.price && item.price > 0 ? String(Math.round(item.price)) : '',
          originalPrice:
            item.originalPrice && item.originalPrice > 0
              ? String(Math.round(item.originalPrice))
              : '',
          category: (item.category || '').trim(),
          variants: Array.isArray(item.variants) ? item.variants.join(', ') : '',
          description: (item.description || '').trim(),
        })),
      );
      showToast(`AI đã tách thành công ${list.length} sản phẩm! Bạn kiểm tra rồi bấm Lưu hàng loạt.`);
    } catch {
      setAiError('Mất kết nối tới máy chủ AI. Vui lòng kiểm tra mạng và thử lại.');
    } finally {
      setAiParsing(false);
    }
  };

  const handleUpdateAiDraft = (id: string, field: keyof AiDraftProduct, value: string) => {
    setAiDrafts((prev) => prev.map((row) => (row.id === id ? { ...row, [field]: value } : row)));
  };

  const handleAddEmptyAiDraft = () => {
    setAiDrafts((prev) => [
      ...prev,
      {
        id: `ai-new-${Date.now()}`,
        name: '',
        price: '',
        originalPrice: '',
        category: '',
        variants: '',
        description: '',
      },
    ]);
  };

  const handleRemoveAiDraft = (id: string) => {
    setAiDrafts((prev) => prev.filter((row) => row.id !== id));
  };

  const handleSaveAiBulk = async () => {
    if (aiSavingBulk || aiDrafts.length === 0) return;

    const validRows = aiDrafts
      .map((row) => {
        const cleanName = row.name.trim().slice(0, 160);
        const priceNum = Number(row.price.replace(/[^\d]/g, ''));
        const origNum = Number(row.originalPrice.replace(/[^\d]/g, ''));
        const specs: Record<string, string> = {};
        if (row.category.trim()) specs['Danh mục'] = row.category.trim();
        if (row.variants.trim()) specs['Phân loại'] = row.variants.trim();
        if (origNum > priceNum && priceNum > 0) {
          specs['Giá gốc'] = formatVND(origNum);
        }

        return {
          user_id: user.id,
          template_category: aiCategory,
          name: cleanName,
          price: priceNum,
          wholesale_price: null,
          min_wholesale_qty: null,
          image_url: null,
          description: row.description.trim() || null,
          specs: Object.keys(specs).length > 0 ? specs : null,
          is_active: true,
        };
      })
      .filter((row) => row.name.length > 0 && Number.isFinite(row.price) && row.price > 0);

    if (validRows.length === 0) {
      setAiError('Chưa có dòng sản phẩm hợp lệ (cần có Tên sản phẩm và Giá bán > 0).');
      return;
    }

    setAiSavingBulk(true);
    setAiError(null);
    try {
      const { error } = await supabase.from('products').insert(validRows);
      if (error) {
        setAiError(`Không thể lưu hàng loạt vào Supabase: ${error.message}`);
        return;
      }

      await fetchOwnerProducts();
      onProductsChanged();
      setAiDrafts([]);
      setAiRawText('');
      setViewMode('list');
      showToast(`Đã lưu hàng loạt ${validRows.length} sản phẩm vào cửa hàng thành công!`);
    } catch {
      setAiError('Không thể lưu sản phẩm do lỗi kết nối mạng.');
    } finally {
      setAiSavingBulk(false);
    }
  };

  const openEditForm = (item: ProductRow) => {
    setEditingId(item.id);
    setForm({
      name: item.name,
      templateCategory: item.template_category,
      price: String(item.price ?? ''),
      wholesalePrice:
        item.wholesale_price !== null && item.wholesale_price !== undefined
          ? String(item.wholesale_price)
          : '',
      minWholesaleQty: String(item.min_wholesale_qty ?? 5),
      description: item.description ?? '',
      imageUrl: item.image_url ?? '',
      isActive: item.is_active,
    });
    setFormErrors({});
    setServerError(null);
    setUploadInfo(null);
    setViewMode('form');
  };

  const handleImageFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setServerError(null);
    setUploadInfo(null);
    setFormErrors((prev) => ({ ...prev, imageUrl: '' }));
    setUploadingImage(true);

    try {
      const publicUrl = await uploadProductImageToSupabase(file, user.id);
      setForm((prev) => ({ ...prev, imageUrl: publicUrl }));
      setUploadInfo('Đã nén sang chuẩn WebP và tải ảnh lên kho lưu trữ thành công.');
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Không thể tải ảnh lên lúc này. Bạn hãy thử dán link ảnh trực tiếp.';
      setServerError(message);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveProduct = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving || uploadingImage) return;

    const nextErrors: Record<string, string> = {};
    const cleanName = form.name.trim();
    const parsedPrice = Number(form.price.replace(/[^\d]/g, ''));
    const cleanWholesaleRaw = form.wholesalePrice.replace(/[^\d]/g, '');
    const parsedWholesale = cleanWholesaleRaw ? Number(cleanWholesaleRaw) : null;
    const parsedMinQty = Math.max(2, Number(form.minWholesaleQty.replace(/[^\d]/g, '')) || 5);
    const cleanImageUrl = form.imageUrl.trim();

    if (!cleanName) {
      nextErrors.name = 'Vui lòng nhập tên sản phẩm.';
    } else if (cleanName.length > 160) {
      nextErrors.name = 'Tên sản phẩm tối đa 160 ký tự.';
    }

    if (!form.price.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      nextErrors.price = 'Vui lòng nhập giá bán lẻ hợp lệ (lớn hơn 0).';
    }

    if (parsedWholesale !== null) {
      if (!Number.isFinite(parsedWholesale) || parsedWholesale <= 0) {
        nextErrors.wholesalePrice = 'Giá sỉ phải lớn hơn 0 hoặc để trống.';
      } else if (parsedPrice > 0 && parsedWholesale >= parsedPrice) {
        nextErrors.wholesalePrice = 'Giá sỉ nên thấp hơn giá bán lẻ.';
      }
    }

    if (cleanImageUrl && !isSafeImageUrl(cleanImageUrl)) {
      nextErrors.imageUrl = 'Link ảnh phải bắt đầu bằng https:// hoặc http:// hợp lệ.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    setFormErrors({});
    setServerError(null);
    setSaving(true);

    const payload = {
      user_id: user.id,
      template_category: form.templateCategory,
      name: cleanName,
      price: parsedPrice,
      wholesale_price: parsedWholesale,
      min_wholesale_qty: parsedWholesale ? parsedMinQty : null,
      image_url: cleanImageUrl || null,
      description: form.description.trim() || null,
      is_active: form.isActive,
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from('products')
          .update(payload)
          .eq('id', editingId)
          .eq('user_id', user.id);

        if (error) {
          setServerError(`Không thể cập nhật sản phẩm: ${error.message}`);
          return;
        }
        showToast('Đã cập nhật thông tin sản phẩm.');
      } else {
        const { error } = await supabase.from('products').insert(payload);

        if (error) {
          setServerError(`Không thể thêm sản phẩm: ${error.message}`);
          return;
        }
        showToast('Đã đăng sản phẩm mới! Sản phẩm sẽ hiển thị ngay trong bản web xem thử.');
      }

      await fetchOwnerProducts();
      onProductsChanged();
      setViewMode('list');
      setEditingId(null);
    } catch {
      setServerError('Không thể lưu sản phẩm do lỗi kết nối mạng.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (item: ProductRow) => {
    if (mutatingId) return;
    setMutatingId(item.id);
    setListError(null);
    try {
      const nextActive = !item.is_active;
      const { error } = await supabase
        .from('products')
        .update({ is_active: nextActive })
        .eq('id', item.id)
        .eq('user_id', user.id);

      if (error) {
        setListError('Không thể đổi trạng thái hiển thị sản phẩm.');
        return;
      }

      setProducts((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, is_active: nextActive } : p)),
      );
      onProductsChanged();
      showToast(nextActive ? 'Đã bật hiển thị trên web mẫu.' : 'Đã ẩn sản phẩm khỏi web mẫu.');
    } finally {
      setMutatingId(null);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (mutatingId) return;
    setMutatingId(id);
    setListError(null);
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id)
        .eq('user_id', user.id);

      if (error) {
        setListError('Không thể xóa sản phẩm lúc này. Vui lòng thử lại.');
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== id));
      setConfirmDeleteId(null);
      onProductsChanged();
      showToast('Đã xóa sản phẩm khỏi kho hàng.');
    } finally {
      setMutatingId(null);
    }
  };

  const handleOpenTemplateDemo = (category: ProductCategoryDb) => {
    const matchedOption = PRODUCT_CATEGORY_OPTIONS.find((opt) => opt.value === category);
    const tpl = STORE_TEMPLATES.find((t) => t.id === matchedOption?.templateId);
    if (tpl) {
      onClose();
      onPreviewTemplate(tpl);
    }
  };

  const filteredProducts =
    categoryFilter === 'all'
      ? products
      : products.filter((item) => item.template_category === categoryFilter);

  const buildLeadFromRow = (row: DemoRequestRow): { lead: DemoLeadInput; submittedAt: string } => {
    const rawNote = row.note ?? '';
    const ticketMatch = rawNote.match(/(?:\[Phiếu|Mã phiếu):\s*(REQ-[A-Z0-9]+)/i);
    const tplMatch = rawNote.match(/(?:\[Mã mẫu|Mã mẫu):\s*([^\]]+?)(?:\]|\s*\||$)/i);
    const emailMatch = rawNote.match(/(?:\[Email|Email khách):\s*([^\s\]|]+)/i);
    const strippedNote = rawNote
      .replace(/\[Phiếu:[^\]]*\]/gi, '')
      .replace(/\[Mã mẫu:[^\]]*\]/gi, '')
      .replace(/\[Email:[^\]]*\]/gi, '')
      .trim();
    const legacyNoteMatch = rawNote.match(/Ghi chú:\s*(.+)$/i);

    const ticketCode =
      ticketMatch?.[1] || `REQ-${row.id.replace(/-/g, '').slice(0, 6).toUpperCase()}`;
    const templateCode = tplMatch?.[1]?.trim() || 'A1';
    const submittedDate = row.created_at ? new Date(row.created_at) : new Date();
    const submittedAt = formatVietnamTimestamp(submittedDate);

    return {
      lead: {
        ticketCode,
        shopName: row.shop_name,
        phone: row.phone_zalo,
        customerEmail: emailMatch?.[1],
        templateCode,
        industry: row.industry,
        need: row.service_type,
        note: legacyNoteMatch?.[1]?.trim() || strippedNote || undefined,
        savedToSupabase: true,
      },
      submittedAt,
    };
  };

  const handleCopyLeadTicket = (row: DemoRequestRow) => {
    const { lead, submittedAt } = buildLeadFromRow(row);
    const formatted = buildFormattedLeadTicketText(lead, submittedAt);
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(formatted).catch(() => {});
    }
    showToast(`Đã sao chép phiếu #${lead.ticketCode} định dạng chuẩn.`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-[#0D231A]/60 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Quản lý Shop và Phiếu Demo"
      onClick={(e) => {
        if (e.target === e.currentTarget && !saving && !uploadingImage) onClose();
      }}
    >
      <div className="w-full sm:max-w-4xl h-[92vh] sm:h-auto sm:max-h-[90vh] sm:p-[2px] rounded-t-[24px] sm:rounded-[24px] sm:holiday-border-gradient shadow-[0_32px_90px_-24px_rgba(15,41,30,0.5)] flex flex-col">
        <div className="relative flex-1 min-h-0 flex flex-col rounded-t-[24px] sm:rounded-[22px] bg-white text-[#141A17] overflow-hidden">
          {/* Toast banner inside modal */}
          {toast && (
            <div className="animate-panel-enter absolute bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-40 px-4 py-3 rounded-xl bg-[#0F291E] text-white text-xs sm:text-sm font-semibold shadow-xl flex items-center gap-2 border border-[#D4A03E]/35">
              <CheckCircle2 className="w-4 h-4 text-[#86EFAC] shrink-0" />
              <span>{toast}</span>
            </div>
          )}

          {/* Header */}
          <div className="shrink-0 px-4 sm:px-6 pt-4 pb-3 border-b border-[#E5DDD2] bg-gradient-to-r from-[#FBF9F5] via-white to-[#FBF9F5] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#E5DDD2] shadow-xs overflow-hidden inline-flex items-center justify-center shrink-0 p-1">
                  <img
                    src="/assets/aistudio/image_cd024d32.png"
                    alt="Logo Web Store"
                    className="w-full h-full object-contain"
                  />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#141A17] truncate">
                      Quản lý Shop
                    </h2>
                    <span className="px-2 py-0.5 rounded-md bg-[#FBF9F5] border border-[#D4A03E]/45 text-[11px] font-bold text-[#991B1B] tabular-nums shrink-0">
                      {activeTab === 'products' ? `${products.length} SP` : `${demoRequests.length} phiếu`}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C6660] truncate">
                    Shop: <strong className="text-[#141A17]">{displayName}</strong> · Đồng bộ trực
                    tiếp Supabase
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {activeTab === 'products' && viewMode === 'list' && (
                  <>
                    <button
                      type="button"
                      onClick={openAiImportView}
                      className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-3.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shadow-xs"
                    >
                      <Sparkles className="w-4 h-4 shrink-0 text-[#FDE68A]" />
                      <span className="hidden sm:inline">Nhập nhanh bằng AI</span>
                      <span className="sm:hidden">AI Nhập</span>
                    </button>
                    <button
                      type="button"
                      onClick={openCreateForm}
                      className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-3 sm:px-4 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4 shrink-0 text-[#F6E2B3]" />
                      <span className="hidden sm:inline">Thêm sản phẩm</span>
                      <span className="sm:hidden">Thêm</span>
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={onClose}
                  disabled={saving || uploadingImage || aiParsing || aiSavingBulk}
                  aria-label="Đóng quản lý shop"
                  className="w-9 h-9 rounded-xl bg-[#F6F1EA] hover:bg-[#EFE8DE] text-[#4A5550] hover:text-[#141A17] inline-flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Top-level Module Switcher: Sản phẩm | Phiếu Demo */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  activeTab === 'products'
                    ? 'bg-[#0F291E] text-white border-[#0F291E] shadow-2xs'
                    : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:border-[#D4A03E]/60 hover:text-[#0F291E]'
                }`}
              >
                <Package className="w-4 h-4 shrink-0" />
                <span>Sản phẩm ({products.length})</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('leads');
                  void fetchDemoRequests();
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer border ${
                  activeTab === 'leads'
                    ? 'bg-[#991B1B] text-white border-[#991B1B] shadow-2xs'
                    : 'bg-white text-[#4A5550] border-[#E5DDD2] hover:border-[#991B1B]/40 hover:text-[#991B1B]'
                }`}
              >
                <Inbox className="w-4 h-4 shrink-0" />
                <span>Phiếu Demo ({demoRequests.length})</span>
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain preview-scroll p-4 sm:p-6">
            {activeTab === 'leads' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                      Hộp thư Phiếu yêu cầu Demo khách gửi
                    </h3>
                    <p className="text-xs text-[#5C6660]">
                      Mọi phiếu khách điền đều lưu tại đây — bấm 1 chạm để nhắn Zalo hoặc mở Gmail gửi định dạng chuẩn.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void fetchDemoRequests()}
                    disabled={loadingLeads}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD2] hover:bg-[#FBF9F5] text-xs font-semibold text-[#141A17] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingLeads ? 'animate-spin' : ''}`} />
                    <span>Làm mới</span>
                  </button>
                </div>

                {leadsError && (
                  <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-[#991B1B]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{leadsError}</span>
                  </div>
                )}

                {loadingLeads ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#5C6660]">
                    <Loader2 className="w-7 h-7 animate-spin text-[#991B1B]" />
                    <p className="text-sm font-medium">Đang tải danh sách phiếu yêu cầu demo...</p>
                  </div>
                ) : demoRequests.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-[#D8CEC0] bg-[#FBF9F5] px-6 py-12 text-center space-y-3">
                    <span className="w-12 h-12 rounded-2xl bg-white border border-[#E5DDD2] text-[#991B1B] inline-flex items-center justify-center mx-auto">
                      <Inbox className="w-6 h-6" />
                    </span>
                    <div className="space-y-1 max-w-md mx-auto">
                      <h4 className="text-base font-bold text-[#141A17]">
                        Chưa có phiếu yêu cầu demo nào
                      </h4>
                      <p className="text-xs sm:text-sm text-[#5C6660] leading-relaxed">
                        Khi khách hàng gửi form "Nhận Demo miễn phí" trên trang chủ, toàn bộ thông tin sẽ hiển thị ngay tại đây để bạn xử lý.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {demoRequests.map((row) => {
                      const { lead, submittedAt } = buildLeadFromRow(row);
                      const phoneDigits = normalizeVnPhoneDigits(row.phone_zalo);
                      const zaloUrl = phoneDigits ? `https://zalo.me/${phoneDigits}` : '';
                      const gmailHref = buildGmailComposeHref(lead, submittedAt);

                      return (
                        <article
                          key={row.id}
                          className="rounded-2xl border border-[#E5DDD2] bg-white p-4 shadow-2xs space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-md bg-[#0F291E] text-[#F6E2B3] font-mono text-[10px] font-bold">
                                  {lead.ticketCode}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-[#FEF2F2] border border-[#991B1B]/20 text-[#991B1B] text-[10px] font-bold">
                                  Mẫu {lead.templateCode}
                                </span>
                                <span className="px-2 py-0.5 rounded-md bg-[#F6F1EA] text-[#37423C] text-[10px] font-semibold">
                                  {row.industry}
                                </span>
                              </div>
                              <h4 className="text-sm sm:text-base font-bold text-[#141A17]">
                                {row.shop_name}
                              </h4>
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] text-[#5C6660] tabular-nums shrink-0">
                              <Clock className="w-3.5 h-3.5 text-[#B47B1A]" />
                              <span>{submittedAt}</span>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs bg-[#FBF9F5] border border-[#EFE8DE] rounded-xl p-3">
                            <div>
                              <span className="text-[#5C6660]">SĐT / Zalo: </span>
                              <strong className="text-[#141A17] font-mono">{row.phone_zalo}</strong>
                            </div>
                            <div>
                              <span className="text-[#5C6660]">Gói quan tâm: </span>
                              <strong className="text-[#141A17]">{row.service_type}</strong>
                            </div>
                            {row.note && (
                              <div className="sm:col-span-2 pt-1.5 border-t border-[#E5DDD2]/70 text-[#37423C] leading-relaxed">
                                <span className="text-[#5C6660] font-medium">Chi tiết: </span>
                                {row.note}
                              </div>
                            )}
                          </div>

                          <div className="flex flex-wrap items-center gap-2 pt-1">
                            {zaloUrl && (
                              <a
                                href={zaloUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0068FF] hover:bg-blue-700 text-white text-xs font-semibold transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>Nhắn Zalo khách</span>
                              </a>
                            )}
                            <a
                              href={gmailHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-xs font-semibold transition-colors"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>Mở Gmail phiếu này</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyLeadTicket(row)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FBF9F5] hover:bg-[#F6F1EA] border border-[#E5DDD2] text-[#141A17] text-xs font-semibold transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Chép phiếu</span>
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-4">
                {/* Category Filter Tabs + Refresh */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 max-w-full">
                    <button
                      type="button"
                      onClick={() => setCategoryFilter('all')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                        categoryFilter === 'all'
                          ? 'bg-[#0F291E] text-[#FDE68A] border-[#0F291E]'
                          : 'bg-[#FBF9F5] text-[#4A5550] border-[#E5DDD2] hover:border-[#D4A03E]/60'
                      }`}
                    >
                      Tất cả ({products.length})
                    </button>
                    {PRODUCT_CATEGORY_OPTIONS.map((opt) => {
                      const count = products.filter(
                        (p) => p.template_category === opt.value,
                      ).length;
                      const active = categoryFilter === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCategoryFilter(opt.value)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer border ${
                            active
                              ? 'bg-[#0F291E] text-[#FDE68A] border-[#0F291E]'
                              : 'bg-[#FBF9F5] text-[#4A5550] border-[#E5DDD2] hover:border-[#D4A03E]/60'
                          }`}
                        >
                          {opt.shortLabel} ({count})
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => void fetchOwnerProducts()}
                    disabled={loadingList}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5DDD2] hover:bg-[#FBF9F5] text-xs font-semibold text-[#141A17] cursor-pointer disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${loadingList ? 'animate-spin' : ''}`} />
                    <span>Làm mới</span>
                  </button>
                </div>

                {/* Error State */}
                {listError && (
                  <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-red-700">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>{listError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void fetchOwnerProducts()}
                      className="px-3 py-1 rounded-lg bg-[#991B1B] text-white text-xs font-semibold hover:bg-[#7F1D1D] cursor-pointer shrink-0"
                    >
                      Thử lại
                    </button>
                  </div>
                )}

                {/* Loading State */}
                {loadingList ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-[#5C6660]">
                    <Loader2 className="w-7 h-7 animate-spin text-[#991B1B]" />
                    <p className="text-sm font-medium">Đang tải danh sách sản phẩm của bạn...</p>
                  </div>
                ) : filteredProducts.length === 0 ? (
                  /* Empty State */
                  <div className="rounded-2xl border border-dashed border-[#D8CEC0] bg-[#FBF9F5] px-6 py-12 text-center space-y-4">
                    <span className="w-12 h-12 rounded-2xl bg-[#FDF6E7] border border-[#E5C687] text-[#991B1B] inline-flex items-center justify-center mx-auto">
                      <Package className="w-6 h-6" />
                    </span>
                    <div className="space-y-1.5 max-w-md mx-auto">
                      <h3 className="text-base font-bold text-[#141A17]">
                        {products.length === 0
                          ? 'Kho hàng của bạn chưa có sản phẩm nào'
                          : 'Chưa có sản phẩm nào thuộc ngành này'}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A5550] leading-relaxed">
                        Đăng ngay sản phẩm đầu tiên kèm ảnh &amp; giá để xem trực tiếp trên giao
                        diện web bán hàng mẫu của Web Store.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={openAiImportView}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                        <span>Nhập nhanh hàng loạt bằng AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={openCreateForm}
                        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-semibold transition-colors cursor-pointer"
                      >
                        <Plus className="w-4 h-4 text-[#FDE68A]" />
                        <span>Đăng sản phẩm mới ngay</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  /* Products Grid */
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {filteredProducts.map((item) => {
                      const isMutating = mutatingId === item.id;
                      const isConfirmingDelete = confirmDeleteId === item.id;

                      return (
                        <article
                          key={item.id}
                          className={`rounded-2xl border p-3.5 transition-all flex flex-col justify-between gap-3 ${
                            item.is_active
                              ? 'bg-white border-slate-200 hover:border-slate-300 shadow-2xs'
                              : 'bg-slate-50/80 border-slate-200/80 opacity-80'
                          }`}
                        >
                          <div className="flex gap-3">
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                              <SafeImage
                                src={item.image_url || ''}
                                alt={item.name}
                                className="w-full h-full object-cover"
                              />
                            </div>

                            <div className="min-w-0 flex-1 space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-[10px] font-bold">
                                  {dbCategoryToLabel(item.template_category)}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                    item.is_active
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-slate-200 text-slate-600'
                                  }`}
                                >
                                  {item.is_active ? 'Đang hiện' : 'Đang ẩn'}
                                </span>
                              </div>

                              <h3 className="text-sm font-bold text-slate-950 line-clamp-2 leading-snug">
                                {item.name}
                              </h3>

                              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 tabular-nums">
                                <span className="text-sm font-extrabold text-slate-950">
                                  {formatVND(item.price)}
                                </span>
                                {item.wholesale_price && item.wholesale_price > 0 && (
                                  <span className="text-[11px] font-semibold text-indigo-700">
                                    Sỉ {formatVND(item.wholesale_price)} (từ{' '}
                                    {item.min_wholesale_qty ?? 5} cái)
                                  </span>
                                )}
                              </div>

                              {item.description && (
                                <p className="text-[11px] text-slate-500 line-clamp-1">
                                  {item.description}
                                </p>
                              )}
                            </div>
                          </div>

                          {/* Action Bar */}
                          <div className="pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            {isConfirmingDelete ? (
                              <div className="w-full flex items-center justify-between gap-2 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                                <span className="text-xs font-semibold text-rose-800">
                                  Xác nhận xóa sản phẩm này?
                                </span>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                                  >
                                    Hủy
                                  </button>
                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => void handleDeleteProduct(item.id)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer disabled:opacity-60"
                                  >
                                    {isMutating && <Loader2 className="w-3 h-3 animate-spin" />}
                                    <span>Xóa ngay</span>
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleOpenTemplateDemo(item.template_category)}
                                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Xem trên Web mẫu</span>
                                </button>

                                <div className="flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => void handleToggleActive(item)}
                                    title={item.is_active ? 'Ẩn khỏi web mẫu' : 'Hiện lên web mẫu'}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    {item.is_active ? (
                                      <EyeOff className="w-3.5 h-3.5" />
                                    ) : (
                                      <Eye className="w-3.5 h-3.5" />
                                    )}
                                    <span className="hidden sm:inline">
                                      {item.is_active ? 'Ẩn' : 'Hiện'}
                                    </span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => openEditForm(item)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                    <span>Sửa</span>
                                  </button>

                                  <button
                                    type="button"
                                    disabled={isMutating}
                                    onClick={() => setConfirmDeleteId(item.id)}
                                    aria-label="Xóa sản phẩm"
                                    className="inline-flex items-center justify-center p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition-colors cursor-pointer disabled:opacity-50"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : viewMode === 'ai_import' ? (
              /* AI Bulk Product Importer View */
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <button
                    type="button"
                    disabled={aiParsing || aiSavingBulk}
                    onClick={() => {
                      setViewMode('list');
                      setAiError(null);
                    }}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-950 cursor-pointer disabled:opacity-50"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại danh sách</span>
                  </button>

                  <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#2563EB]">
                    <Sparkles className="w-4 h-4" />
                    <span>Nhập nhanh bảng giá bằng AI (Zalo / Facebook / Excel CSV)</span>
                  </span>
                </div>

                {aiError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{aiError}</span>
                  </div>
                )}

                {/* Step 1: Paste or upload raw price list */}
                <div className="rounded-2xl bg-[#F8FAFC] border border-slate-200 p-4 sm:p-5 space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
                    <div className="sm:col-span-7">
                      <label className="block text-xs font-bold text-slate-800 mb-1">
                        Chọn mẫu web nhận danh sách sản phẩm này
                      </label>
                      <select
                        value={aiCategory}
                        disabled={aiParsing || aiSavingBulk}
                        onChange={(e) => setAiCategory(e.target.value as ProductCategoryDb)}
                        className="w-full px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      >
                        {PRODUCT_CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="sm:col-span-5 flex flex-wrap items-center justify-end gap-2">
                      <input
                        ref={aiFileInputRef}
                        type="file"
                        accept=".csv,.txt,text/csv,text/plain"
                        onChange={handleAiFileUpload}
                        className="hidden"
                      />
                      <button
                        type="button"
                        disabled={aiParsing || aiSavingBulk}
                        onClick={() => aiFileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-800 cursor-pointer disabled:opacity-50"
                      >
                        <FileSpreadsheet className="w-3.5 h-3.5 text-[#14532D]" />
                        <span>Tải file .CSV / .TXT</span>
                      </button>
                      <button
                        type="button"
                        disabled={aiParsing || aiSavingBulk}
                        onClick={() => {
                          setAiRawText(SAMPLE_BULK_PRICE_LIST);
                          setAiError(null);
                        }}
                        className="px-3 py-2 rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-xs font-semibold text-[#1E3A8A] cursor-pointer disabled:opacity-50"
                      >
                        Dán mẫu thử
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <label className="text-xs font-bold text-slate-800">
                        Dán bảng giá lộn xộn từ Zalo, Facebook hoặc Excel vào đây
                      </label>
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          aiRawText.length > 7500 ? 'text-rose-600 font-bold' : 'text-slate-500'
                        }`}
                      >
                        {aiRawText.length.toLocaleString('vi-VN')} / 8.000 ký tự
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      maxLength={8000}
                      value={aiRawText}
                      disabled={aiParsing || aiSavingBulk}
                      onChange={(e) => setAiRawText(e.target.value)}
                      placeholder="VD: Áo blazer linen kem 450k sale 390k size S M L&#10;Váy lụa cổ đổ 1.2tr màu trắng, đen&#10;Quần ống suông 280k..."
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#2563EB] resize-y"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-[11px] text-slate-500">
                      AI tự chuẩn hóa giá Việt Nam (<code className="font-mono">150k</code> →{' '}
                      <code className="font-mono">150.000đ</code>,{' '}
                      <code className="font-mono">1.2tr</code> →{' '}
                      <code className="font-mono">1.200.000đ</code>) &amp; tách sẵn size/màu.
                    </p>
                    <button
                      type="button"
                      disabled={aiParsing || aiSavingBulk || !aiRawText.trim()}
                      onClick={() => void handleParseWithAi()}
                      className="btn-shine inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold cursor-pointer disabled:opacity-50"
                    >
                      {aiParsing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>AI đang phân tích bảng giá...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-[#FDE68A]" />
                          <span>AI tự động tách sản phẩm</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Step 2: Editable Parsed Products Table */}
                {aiDrafts.length > 0 && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-sm sm:text-base font-bold text-[#141A17]">
                          Xem trước &amp; chỉnh nhanh ({aiDrafts.length} sản phẩm)
                        </h3>
                        <p className="text-xs text-slate-500">
                          Bạn có thể sửa trực tiếp tên, giá, phân loại hoặc xóa dòng thừa trước khi
                          lưu vào Supabase.
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={aiSavingBulk}
                        onClick={handleAddEmptyAiDraft}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Thêm dòng</span>
                      </button>
                    </div>

                    <div className="space-y-2.5 max-h-[340px] overflow-y-auto preview-scroll pr-1">
                      {aiDrafts.map((row, idx) => (
                        <div
                          key={row.id}
                          className="rounded-xl border border-slate-200 bg-white p-3 space-y-2 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2 py-0.5 rounded bg-[#0F291E] text-[#FDE68A] font-mono text-[10px] font-bold">
                              #{idx + 1}
                            </span>
                            <button
                              type="button"
                              disabled={aiSavingBulk}
                              onClick={() => handleRemoveAiDraft(row.id)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 hover:text-rose-800 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Xóa</span>
                            </button>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 text-xs">
                            <div className="sm:col-span-5">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Tên sản phẩm *
                              </label>
                              <input
                                type="text"
                                value={row.name}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'name', e.target.value)
                                }
                                placeholder="Tên sản phẩm"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-900"
                              />
                            </div>
                            <div className="sm:col-span-3">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Giá bán (VNĐ) *
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={row.price}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'price', e.target.value)
                                }
                                placeholder="390000"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono font-bold text-slate-900 tabular-nums"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Giá gốc (nếu sale)
                              </label>
                              <input
                                type="text"
                                inputMode="numeric"
                                value={row.originalPrice}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'originalPrice', e.target.value)
                                }
                                placeholder="450000"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-600 tabular-nums"
                              />
                            </div>
                            <div className="sm:col-span-2">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Danh mục
                              </label>
                              <input
                                type="text"
                                value={row.category}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'category', e.target.value)
                                }
                                placeholder="Áo khoác"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Size / Màu sắc (phân cách bằng dấu phẩy)
                              </label>
                              <input
                                type="text"
                                value={row.variants}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'variants', e.target.value)
                                }
                                placeholder="S, M, L, Kem"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-800"
                              />
                            </div>
                            <div className="sm:col-span-7">
                              <label className="block text-[10px] font-bold text-slate-500 mb-0.5">
                                Mô tả ngắn
                              </label>
                              <input
                                type="text"
                                value={row.description}
                                onChange={(e) =>
                                  handleUpdateAiDraft(row.id, 'description', e.target.value)
                                }
                                placeholder="Chất liệu, phom dáng..."
                                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-700"
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={aiSavingBulk}
                        onClick={() => setAiDrafts([])}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Xóa bảng tạm
                      </button>
                      <button
                        type="button"
                        disabled={aiSavingBulk}
                        onClick={() => void handleSaveAiBulk()}
                        className="btn-shine inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F291E] hover:bg-[#163B2B] text-white text-xs sm:text-sm font-bold cursor-pointer shadow-sm disabled:opacity-60"
                      >
                        {aiSavingBulk ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin text-[#FDE68A]" />
                            <span>Đang lưu hàng loạt vào Supabase...</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#86EFAC]" />
                            <span>Lưu hàng loạt {aiDrafts.length} sản phẩm vào cửa hàng</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Add / Edit Product Form */
              <form onSubmit={handleSaveProduct} noValidate className="space-y-5">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <button
                    type="button"
                    disabled={saving || uploadingImage}
                    onClick={() => {
                      setViewMode('list');
                      setEditingId(null);
                      setServerError(null);
                      setFormErrors({});
                    }}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 hover:text-slate-950 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Quay lại danh sách</span>
                  </button>

                  <span className="text-xs sm:text-sm font-bold text-indigo-700">
                    {editingId ? 'Chỉnh sửa sản phẩm' : 'Đăng sản phẩm mới'}
                  </span>
                </div>

                {serverError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{serverError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  {/* Left: Image Upload + Live Preview */}
                  <div className="lg:col-span-5 space-y-3">
                    <label className="block text-xs sm:text-sm font-semibold text-slate-800">
                      Ảnh sản phẩm (tự nén WebP siêu nhẹ)
                    </label>

                    <div className="aspect-[4/3] rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden relative flex items-center justify-center">
                      {form.imageUrl && isSafeImageUrl(form.imageUrl) ? (
                        <SafeImage
                          src={form.imageUrl}
                          alt={form.name || 'Xem trước ảnh sản phẩm'}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center px-4 space-y-1.5 text-slate-400">
                          <Upload className="w-7 h-7 mx-auto" />
                          <p className="text-xs font-medium text-slate-500">
                            Chưa chọn ảnh sản phẩm
                          </p>
                          <p className="text-[11px]">Hỗ trợ JPG, PNG, WebP (tối đa 10MB)</p>
                        </div>
                      )}

                      {uploadingImage && (
                        <div className="absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] flex flex-col items-center justify-center gap-2 text-white">
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span className="text-xs font-semibold">
                            Đang nén WebP &amp; tải ảnh lên...
                          </span>
                        </div>
                      )}
                    </div>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleImageFileChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      disabled={uploadingImage || saving}
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full py-2.5 px-4 rounded-xl bg-[#FDF6E7] hover:bg-[#FAECD0] border border-[#E5C687] text-[#7C2D12] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      {uploadingImage ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Upload className="w-4 h-4 text-[#991B1B]" />
                      )}
                      <span>
                        {uploadingImage ? 'Đang tải ảnh lên...' : 'Chọn ảnh từ điện thoại / máy tính'}
                      </span>
                    </button>

                    {uploadInfo && (
                      <p className="text-[11px] font-medium text-emerald-700 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{uploadInfo}</span>
                      </p>
                    )}

                    {/* Fallback Image URL Input */}
                    <div>
                      <label
                        htmlFor="product-image-url"
                        className="block text-[11px] font-semibold text-slate-600 mb-1"
                      >
                        Hoặc dán link ảnh dự phòng (https://...)
                      </label>
                      <div className="relative">
                        <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="product-image-url"
                          type="url"
                          value={form.imageUrl}
                          disabled={saving || uploadingImage}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, imageUrl: e.target.value }));
                            if (formErrors.imageUrl) {
                              setFormErrors((p) => ({ ...p, imageUrl: '' }));
                            }
                          }}
                          placeholder="https://example.com/anh-san-pham.webp"
                          className={`w-full pl-9 pr-3 py-2 rounded-xl border text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                            formErrors.imageUrl
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-slate-300 bg-white'
                          }`}
                        />
                      </div>
                      {formErrors.imageUrl && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.imageUrl}</p>
                      )}
                    </div>
                  </div>

                  {/* Right: Product Info Fields */}
                  <div className="lg:col-span-7 space-y-4">
                    <div>
                      <label
                        htmlFor="product-name"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Tên sản phẩm <span className="text-red-500">*</span>
                      </label>
                      <input
                        id="product-name"
                        type="text"
                        value={form.name}
                        disabled={saving}
                        onChange={(e) => {
                          setForm((prev) => ({ ...prev, name: e.target.value }));
                          if (formErrors.name) setFormErrors((p) => ({ ...p, name: '' }));
                        }}
                        placeholder="VD: Set Bộ Linen Đũi Cao Cấp Tay Lỡ (Đủ Size S-XL)"
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                          formErrors.name
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {formErrors.name && (
                        <p className="mt-1 text-xs text-red-600">{formErrors.name}</p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="product-category"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Ngành hàng / Mẫu web hiển thị
                      </label>
                      <select
                        id="product-category"
                        value={form.templateCategory}
                        disabled={saving}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            templateCategory: e.target.value as ProductCategoryDb,
                          }))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                      >
                        {PRODUCT_CATEGORY_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label
                          htmlFor="product-price"
                          className="block text-xs font-semibold text-slate-800 mb-1.5"
                        >
                          Giá bán lẻ (đ) <span className="text-red-500">*</span>
                        </label>
                        <input
                          id="product-price"
                          type="number"
                          min={0}
                          step={1000}
                          value={form.price}
                          disabled={saving}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, price: e.target.value }));
                            if (formErrors.price) setFormErrors((p) => ({ ...p, price: '' }));
                          }}
                          placeholder="350000"
                          className={`w-full px-3 py-2.5 rounded-xl border text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                            formErrors.price
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-slate-300 bg-white'
                          }`}
                        />
                        {formErrors.price && (
                          <p className="mt-1 text-[11px] text-red-600">{formErrors.price}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="product-wholesale-price"
                          className="block text-xs font-semibold text-slate-800 mb-1.5"
                        >
                          Giá sỉ (đ)
                        </label>
                        <input
                          id="product-wholesale-price"
                          type="number"
                          min={0}
                          step={1000}
                          value={form.wholesalePrice}
                          disabled={saving}
                          onChange={(e) => {
                            setForm((prev) => ({ ...prev, wholesalePrice: e.target.value }));
                            if (formErrors.wholesalePrice) {
                              setFormErrors((p) => ({ ...p, wholesalePrice: '' }));
                            }
                          }}
                          placeholder="215000"
                          className={`w-full px-3 py-2.5 rounded-xl border text-sm tabular-nums text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                            formErrors.wholesalePrice
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-slate-300 bg-white'
                          }`}
                        />
                        {formErrors.wholesalePrice && (
                          <p className="mt-1 text-[11px] text-red-600">
                            {formErrors.wholesalePrice}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="product-min-qty"
                          className="block text-xs font-semibold text-slate-800 mb-1.5"
                        >
                          SL sỉ tối thiểu
                        </label>
                        <input
                          id="product-min-qty"
                          type="number"
                          min={2}
                          value={form.minWholesaleQty}
                          disabled={saving}
                          onChange={(e) =>
                            setForm((prev) => ({ ...prev, minWholesaleQty: e.target.value }))
                          }
                          placeholder="5"
                          className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-600"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="product-description"
                        className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                      >
                        Mô tả ngắn sản phẩm
                      </label>
                      <textarea
                        id="product-description"
                        rows={3}
                        value={form.description}
                        disabled={saving}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, description: e.target.value }))
                        }
                        placeholder="Chất liệu, form dáng, chính sách đổi trả hoặc điểm nổi bật để khách dễ chốt đơn..."
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 resize-none"
                      />
                    </div>

                    <label className="inline-flex items-center gap-2.5 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={form.isActive}
                        disabled={saving}
                        onChange={(e) =>
                          setForm((prev) => ({ ...prev, isActive: e.target.checked }))
                        }
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                      />
                      <span className="font-medium">
                        Bật hiển thị ngay trong bản Web bán hàng xem thử
                      </span>
                    </label>

                    <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                      <button
                        type="button"
                        disabled={saving || uploadingImage}
                        onClick={() => {
                          setViewMode('list');
                          setEditingId(null);
                        }}
                        className="px-4 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        Hủy bỏ
                      </button>
                      <button
                        type="submit"
                        disabled={saving || uploadingImage}
                        className="btn-shine inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-semibold transition-colors cursor-pointer shadow-sm disabled:opacity-60"
                      >
                        {saving ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Đang lưu...</span>
                          </>
                        ) : (
                          <span>{editingId ? 'Lưu thay đổi' : 'Đăng sản phẩm ngay'}</span>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
