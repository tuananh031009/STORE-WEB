import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  FileText,
  GraduationCap,
  ListChecks,
  Loader2,
  MessageCircle,
  PlayCircle,
  QrCode,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import {
  formatVND,
  type StoreProduct,
  type StoreTemplate,
  type TeacherProCourse,
} from '../../data/templates';
import { supabase } from '../../lib/supabase';
import { SafeImage } from '../SafeImage';

interface TeacherProPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  liveProducts: StoreProduct[];
  currentUserId?: string | null;
  onShowToast: (msg: string) => void;
}

export function TeacherProPreview({
  template,
  isMobileView,
  liveProducts,
  currentUserId,
  onShowToast,
}: TeacherProPreviewProps) {
  const data = template.teacherProData;
  const [selectedType, setSelectedType] = useState<
    'Tất cả' | 'Khóa Video' | 'Tài Liệu PDF' | 'Combo Luyện Đề'
  >('Tất cả');
  const [syllabusCourse, setSyllabusCourse] = useState<TeacherProCourse | null>(null);
  const [checkoutCourse, setCheckoutCourse] = useState<TeacherProCourse | null>(null);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [qrFailed, setQrFailed] = useState(false);

  // Tuition checkout state
  const [studentName, setStudentName] = useState('');
  const [studentPhone, setStudentPhone] = useState('');
  const [studentNote, setStudentNote] = useState('');
  const [isSavingOrder, setIsSavingOrder] = useState(false);
  const [confirmedEnroll, setConfirmedEnroll] = useState<{
    studentCode: string;
    courseTitle: string;
    amount: number;
    studentName: string;
    studentPhone: string;
    savedToDb: boolean;
  } | null>(null);

  const allCourses = useMemo<TeacherProCourse[]>(() => {
    if (!data) return [];
    const mappedLive: TeacherProCourse[] = liveProducts.map((p) => ({
      id: p.id,
      sku: p.sku,
      title: p.name,
      type: 'Khóa Video',
      price: p.price,
      originalPrice: p.originalPrice,
      durationLabel: 'Khóa mới đăng từ hệ thống quản trị',
      studentsCount: p.soldCount,
      shortDesc: p.shortDesc,
      badgeText: 'Mới cập nhật',
      syllabus: [
        { session: 'Phần 1', topic: 'Kiến thức nền tảng & bài giảng video HD', duration: 'Trọn bộ' },
        { session: 'Phần 2', topic: 'Bài tập luyện đề & tài liệu PDF đi kèm', duration: 'Cập nhật liên tục' },
      ],
    }));
    return [...mappedLive, ...data.courses];
  }, [data, liveProducts]);

  // Fixed: All hooks placed unconditionally BEFORE any early return
  const previewStudentCode = useMemo(() => {
    if (!checkoutCourse) return 'HN-HV2026';
    const suffix = String(Math.floor(1000 + Math.random() * 9000));
    return `HN-${checkoutCourse.sku.replace(/[^A-Z0-9]/g, '').slice(-4)}-${suffix}`;
  }, [checkoutCourse]);

  useEffect(() => {
    if (allCourses.length <= 1 || syllabusCourse || checkoutCourse) return;
    const timer = window.setInterval(() => {
      setSpotlightIdx((prev) => (prev + 1) % allCourses.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [allCourses.length, syllabusCourse, checkoutCourse]);

  if (!data) return null;

  const visibleCourses =
    selectedType === 'Tất cả'
      ? allCourses
      : allCourses.filter((c) => c.type === selectedType);

  const spotlightCourse = allCourses[spotlightIdx % Math.max(1, allCourses.length)] ?? allCourses[0];

  const handleConfirmTuition = async (e: FormEvent) => {
    e.preventDefault();
    if (!checkoutCourse) return;
    const cleanName = studentName.trim() || 'Học viên trải nghiệm';
    const cleanPhone = studentPhone.trim() || '0909 123 456';

    setIsSavingOrder(true);
    setQrFailed(false);
    let savedToDb = false;

    try {
      const { error } = await supabase.from('orders').insert({
        order_code: previewStudentCode,
        user_id: currentUserId ?? null,
        customer_name: cleanName,
        customer_phone: cleanPhone,
        customer_address:
          studentNote.trim() || `Đăng ký khóa học online (${template.storeBrandName})`,
        items: [
          {
            productId: checkoutCourse.id,
            name: checkoutCourse.title,
            image: template.heroImage,
            variantLabel: checkoutCourse.type,
            unitPrice: checkoutCourse.price,
            qty: 1,
          },
        ],
        total_amount: checkoutCourse.price,
        payment_method: 'VietQR',
        status: 'pending',
      });
      if (!error) savedToDb = true;
    } catch {
      // Gracefully keep interactive preview working even if offline
    } finally {
      setIsSavingOrder(false);
    }

    setConfirmedEnroll({
      studentCode: previewStudentCode,
      courseTitle: checkoutCourse.title,
      amount: checkoutCourse.price,
      studentName: cleanName,
      studentPhone: cleanPhone,
      savedToDb,
    });
    onShowToast(`Đã tạo mã học viên ${previewStudentCode} — Quét VietQR để kích hoạt ngay!`);
  };

  const handleCopyText = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      onShowToast(`Đã sao chép ${label}`);
    } catch {
      onShowToast(`${label}: ${text}`);
    }
  };

  return (
    <div className="bg-[#F3F5FA] text-[#0C1A38] min-h-full">
      {/* Precision Deep-Navy Academy Header */}
      <header className="sticky top-0 z-20 bg-[#0C1A38] text-white border-b border-[#1D325E] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#2563EB] text-white inline-flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-white truncate">{data.academyName}</p>
            <p className="text-[10px] font-mono text-[#93C5FD] truncate">{template.storeDomain}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FCD34D]">
            <QrCode className="w-3.5 h-3.5" />
            Mở khóa VietQR 24/7
          </span>
          <a
            href={`https://zalo.me/${data.zaloPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => onShowToast(`Nhắn Zalo trợ giảng ${data.teacherName}: ${data.zaloPhone}`)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-3.5 py-2 text-xs font-bold transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            Hỏi trợ giảng
          </a>
        </div>
      </header>

      {/* Academy Hero + Interactive Course Spotlight Carousel */}
      <section className="bg-gradient-to-br from-[#0C1A38] via-[#122652] to-[#0B1730] text-white border-b border-[#1E3566]">
        <div
          className={`max-w-5xl mx-auto px-4 sm:px-6 ${
            isMobileView ? 'py-6 space-y-5' : 'py-9 grid grid-cols-12 gap-7 items-center'
          }`}
        >
          {/* Left Academy Credentials */}
          <div className={isMobileView ? '' : 'col-span-6 space-y-3.5'}>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#FCD34D]">
              <Award className="w-3.5 h-3.5" />
              <span>{data.credentialsLine}</span>
            </div>
            <h1
              className={`font-extrabold tracking-tight leading-[1.12] text-white ${
                isMobileView ? 'text-2xl' : 'text-3xl lg:text-[36px]'
              }`}
            >
              {data.academyName}
            </h1>
            <p className="text-xs sm:text-sm text-[#C7D6F0] leading-relaxed">{data.bio}</p>

            <div className="pt-1 grid grid-cols-3 gap-2.5 max-w-md tabular-nums">
              <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2.5">
                <p className="text-base sm:text-lg font-extrabold text-white">2.200+</p>
                <p className="text-[10px] text-[#93C5FD]">Học sinh 2K8</p>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2.5">
                <p className="text-base sm:text-lg font-extrabold text-[#FCD34D]">9.2+</p>
                <p className="text-[10px] text-[#93C5FD]">Mục tiêu ĐGNL</p>
              </div>
              <div className="rounded-xl bg-white/8 border border-white/12 px-3 py-2.5">
                <p className="text-base sm:text-lg font-extrabold text-emerald-400">5 giây</p>
                <p className="text-[10px] text-[#93C5FD]">Kích hoạt QR</p>
              </div>
            </div>
          </div>

          {/* Right Interactive Course Spotlight Carousel */}
          {spotlightCourse && (
            <div className={isMobileView ? '' : 'col-span-6'}>
              <div className="rounded-2xl bg-[#13254D] border border-[#2B4785] overflow-hidden shadow-2xl">
                <div className="relative h-36 sm:h-40 bg-[#0A142B]">
                  <SafeImage
                    src={template.heroImage}
                    alt={spotlightCourse.title}
                    className="w-full h-full object-cover opacity-55"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#13254D] via-[#13254D]/45 to-transparent" />
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded bg-[#2563EB] text-white text-[10px] font-bold uppercase tracking-wider">
                      {spotlightCourse.type}
                    </span>
                    <span className="font-mono text-[10px] text-[#FCD34D] font-bold">
                      0{(spotlightIdx % allCourses.length) + 1} / 0{allCourses.length}
                    </span>
                  </div>
                </div>

                <div className="p-4 sm:p-5 -mt-6 relative space-y-3">
                  <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                    {spotlightCourse.title}
                  </h2>
                  <p className="text-xs text-[#C7D6F0] line-clamp-2 leading-relaxed">
                    {spotlightCourse.shortDesc}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-baseline gap-2 tabular-nums">
                      <span className="text-xl font-extrabold text-[#FCD34D]">
                        {formatVND(spotlightCourse.price)}
                      </span>
                      {spotlightCourse.originalPrice && (
                        <span className="text-xs text-[#94A3B8] line-through">
                          {formatVND(spotlightCourse.originalPrice)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSyllabusCourse(spotlightCourse)}
                        className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold cursor-pointer"
                      >
                        Lộ trình
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setConfirmedEnroll(null);
                          setCheckoutCourse(spotlightCourse);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold cursor-pointer"
                      >
                        Quét VietQR
                      </button>
                    </div>
                  </div>

                  {/* Course Carousel Controls */}
                  <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      {allCourses.map((c, idx) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSpotlightIdx(idx)}
                          aria-label={`Khóa học ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all cursor-pointer ${
                            idx === spotlightIdx % allCourses.length
                              ? 'w-7 bg-[#FCD34D]'
                              : 'w-2 bg-white/25 hover:bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightIdx((p) => (p - 1 + allCourses.length) % allCourses.length)
                        }
                        aria-label="Khóa học trước"
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSpotlightIdx((p) => (p + 1) % allCourses.length)}
                        aria-label="Khóa học tiếp theo"
                        className="w-7 h-7 rounded-lg bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Courses & PDF Catalog */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-[#2563EB]">
              CHƯƠNG TRÌNH LUYỆN THI 2026
            </p>
            <h2 className="mt-0.5 text-lg sm:text-xl font-extrabold text-[#0C1A38]">
              Chọn khóa học để xem lộ trình hoặc thanh toán VietQR
            </h2>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {(['Tất cả', 'Khóa Video', 'Combo Luyện Đề', 'Tài Liệu PDF'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedType(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  selectedType === tab
                    ? 'bg-[#0C1A38] text-white'
                    : 'bg-white text-[#475569] border border-[#D8E0EE] hover:border-[#2563EB]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid ${isMobileView ? 'grid-cols-1' : 'grid-cols-3'} gap-5`}>
          {visibleCourses.map((course) => (
            <div
              key={course.id}
              className="rounded-2xl bg-white border border-[#D8E0EE] p-5 flex flex-col justify-between shadow-xs hover:border-[#2563EB] hover:shadow-md transition-all"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3 text-[11px] font-bold">
                  <span className="inline-flex items-center gap-1 text-[#2563EB]">
                    {course.type === 'Tài Liệu PDF' ? (
                      <FileText className="w-3.5 h-3.5" />
                    ) : (
                      <PlayCircle className="w-3.5 h-3.5" />
                    )}
                    {course.type}
                  </span>
                  {course.badgeText && (
                    <span className="text-[#B45309] uppercase tracking-wider text-[10px]">
                      {course.badgeText}
                    </span>
                  )}
                </div>

                <h3 className="text-sm sm:text-base font-extrabold text-[#0C1A38] leading-snug">
                  {course.title}
                </h3>
                <p className="mt-2 text-xs text-[#475569] leading-relaxed">{course.shortDesc}</p>

                <div className="mt-3.5 space-y-1 text-[11px] text-[#64748B] font-medium">
                  <p className="flex items-center gap-1.5">
                    <BookOpen className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    {course.durationLabel}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    {course.studentsCount.toLocaleString('vi-VN')} học sinh đã đăng ký
                  </p>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[#E6ECF5]">
                <div className="flex items-baseline gap-2 mb-3.5">
                  <span className="text-xl font-extrabold text-[#0C1A38] tabular-nums">
                    {formatVND(course.price)}
                  </span>
                  {course.originalPrice && (
                    <span className="text-xs text-slate-400 line-through tabular-nums">
                      {formatVND(course.originalPrice)}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSyllabusCourse(course)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#D8E0EE] bg-[#F8FAFD] hover:bg-[#EDF2FA] text-[#0C1A38] py-2.5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <ListChecks className="w-3.5 h-3.5" />
                    Lộ trình học
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedEnroll(null);
                      setCheckoutCourse(course);
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-2.5 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Đăng ký ngay
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Syllabus Modal */}
      {syllabusCourse && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/65 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSyllabusCourse(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#2563EB] uppercase tracking-wider">
                  Lộ trình chi tiết · {syllabusCourse.sku}
                </span>
                <h3 className="mt-0.5 text-base font-extrabold text-[#0C1A38]">
                  {syllabusCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSyllabusCourse(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              {syllabusCourse.syllabus.map((item) => (
                <div
                  key={item.session}
                  className="rounded-xl border border-slate-200 bg-[#F8FAFD] p-3.5 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[11px] font-extrabold text-[#2563EB]">
                      {item.session}
                    </span>
                    <p className="mt-0.5 text-xs sm:text-sm font-bold text-[#0C1A38]">
                      {item.topic}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                    {item.duration}
                  </span>
                </div>
              ))}
            </div>
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] text-slate-500">Học phí trọn gói</p>
                <p className="text-lg font-extrabold text-[#0C1A38] tabular-nums">
                  {formatVND(syllabusCourse.price)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const target = syllabusCourse;
                  setSyllabusCourse(null);
                  setConfirmedEnroll(null);
                  setCheckoutCourse(target);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white px-5 py-2.5 text-xs font-bold cursor-pointer"
              >
                <QrCode className="w-4 h-4" />
                Đăng ký &amp; Quét VietQR
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VietQR Tuition Checkout Modal */}
      {checkoutCourse && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setCheckoutCourse(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-[#0C1A38] text-white flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold text-[#93C5FD] uppercase tracking-wider">
                  Thanh toán học phí VietQR tự động
                </p>
                <h3 className="text-sm sm:text-base font-extrabold truncate">
                  {checkoutCourse.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCheckoutCourse(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto">
              {!confirmedEnroll ? (
                <form onSubmit={handleConfirmTuition} className="space-y-4">
                  <div className="rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] p-3.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-bold text-[#0C1A38]">Học phí cần thanh toán</p>
                      <p className="text-[11px] text-slate-600">
                        Mã học viên dự kiến:{' '}
                        <span className="font-mono font-bold text-[#2563EB]">
                          {previewStudentCode}
                        </span>
                      </p>
                    </div>
                    <span className="text-lg font-extrabold text-[#2563EB] tabular-nums">
                      {formatVND(checkoutCourse.price)}
                    </span>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Họ và tên học viên *
                    </label>
                    <input
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="VD: Trần Minh Khoa"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Số điện thoại / Zalo nhận link bài giảng *
                    </label>
                    <input
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="VD: 0912 345 678"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Mục tiêu điểm / Lớp đang học (không bắt buộc)
                    </label>
                    <input
                      type="text"
                      value={studentNote}
                      onChange={(e) => setStudentNote(e.target.value)}
                      placeholder="VD: Lớp 12, mục tiêu 8.5+ Toán"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#2563EB] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingOrder}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white py-3 text-sm font-extrabold shadow-sm disabled:opacity-60 cursor-pointer"
                  >
                    {isSavingOrder ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Đang tạo mã VietQR...
                      </>
                    ) : (
                      <>
                        <QrCode className="w-4 h-4" />
                        Tạo mã VietQR đóng học phí ({formatVND(checkoutCourse.price)})
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="space-y-4 text-center">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" />
                    Đã ghi nhận đăng ký · Mã HV: {confirmedEnroll.studentCode}
                  </div>

                  <div className="mx-auto w-52 sm:w-56 rounded-2xl border-2 border-[#BFDBFE] bg-white p-3 shadow-sm">
                    {!qrFailed ? (
                      <img
                        src={`https://img.vietqr.io/image/MB-${data.bankInfo.accountNo}-compact2.png?amount=${confirmedEnroll.amount}&addInfo=${encodeURIComponent(confirmedEnroll.studentCode)}&accountName=${encodeURIComponent(data.bankInfo.accountName)}`}
                        alt="Mã VietQR thu học phí"
                        onError={() => setQrFailed(true)}
                        className="w-full h-auto rounded-xl"
                      />
                    ) : (
                      <div className="py-2 flex flex-col items-center gap-2">
                        <svg viewBox="0 0 100 100" className="w-36 h-36 text-[#0C1A38]">
                          <rect x="4" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="12" y="12" width="12" height="12" fill="currentColor" />
                          <rect x="68" y="4" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="76" y="12" width="12" height="12" fill="currentColor" />
                          <rect x="4" y="68" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="6" />
                          <rect x="12" y="76" width="12" height="12" fill="currentColor" />
                          <rect x="40" y="10" width="8" height="8" fill="currentColor" />
                          <rect x="52" y="18" width="8" height="14" fill="currentColor" />
                          <rect x="40" y="40" width="20" height="20" fill="currentColor" />
                          <rect x="68" y="44" width="10" height="10" fill="currentColor" />
                          <rect x="42" y="68" width="12" height="12" fill="currentColor" />
                          <rect x="62" y="68" width="14" height="8" fill="currentColor" />
                          <rect x="80" y="68" width="14" height="14" fill="currentColor" />
                        </svg>
                        <p className="text-[11px] font-mono font-bold text-[#2563EB]">
                          VietQR · {data.bankInfo.bankName}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-left space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Ngân hàng / STK:</span>
                      <span className="font-bold text-slate-900">
                        {data.bankInfo.bankName} · {data.bankInfo.accountNo}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Số tiền chính xác:</span>
                      <span className="font-extrabold text-[#2563EB] tabular-nums">
                        {formatVND(confirmedEnroll.amount)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Nội dung CK (Mã HV):</span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyText(confirmedEnroll.studentCode, 'nội dung chuyển khoản')
                        }
                        className="inline-flex items-center gap-1 font-mono font-extrabold text-slate-900 bg-blue-50 border border-blue-200 rounded-md px-2 py-0.5 hover:bg-blue-100 cursor-pointer"
                      >
                        {confirmedEnroll.studentCode}
                        <Copy className="w-3 h-3 text-[#2563EB]" />
                      </button>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 flex items-center justify-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    {confirmedEnroll.savedToDb
                      ? 'Đơn đăng ký đã lưu đồng bộ vào bảng Quản lý đơn hàng của chủ khóa học.'
                      : 'Hệ thống tự động gửi link bài giảng & PDF qua Zalo ngay sau khi nhận chuyển khoản.'}
                  </p>

                  <button
                    type="button"
                    onClick={() => setCheckoutCourse(null)}
                    className="w-full rounded-xl bg-[#0C1A38] hover:bg-[#172D5C] text-white py-2.5 text-xs font-bold cursor-pointer"
                  >
                    Hoàn tất &amp; quay lại danh sách khóa học
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
