import { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  GraduationCap,
  MessageCircle,
  Quote,
  Sparkles,
  Users,
} from 'lucide-react';
import { type StoreTemplate } from '../../data/templates';
import { SafeImage } from '../SafeImage';

interface TeacherBasicPreviewProps {
  template: StoreTemplate;
  isMobileView: boolean;
  onShowToast: (msg: string) => void;
  onSwitchTemplateCode?: (code: StoreTemplate['code']) => void;
}

const BAND_RESULT_SLIDES = [
  {
    id: 'res-1',
    tag: 'BẢNG VÀNG IELTS THÁNG 11',
    bandFrom: '5.0',
    bandTo: '7.5',
    student: 'Nguyễn Minh Quân · Đại học Ngoại Thương',
    highlight: 'Tăng 2.5 band chỉ sau 14 tuần nhờ sửa chi tiết từng bài Writing & Speaking 1-1 mỗi tuần.',
    duration: '14 tuần kèm sát',
  },
  {
    id: 'res-2',
    tag: 'CHINH PHỤC HỌC BỔNG DU HỌC',
    bandFrom: '5.5',
    bandTo: '7.0',
    student: 'Trần Thảo Linh · Lớp 12 Chuyên Văn',
    highlight: 'Đạt Reading 8.0 & Listening 7.5 ngay lần thi đầu tiên với bộ tài liệu luyện đề tinh gọn của cô.',
    duration: '12 tuần cấp tốc',
  },
  {
    id: 'res-3',
    tag: 'MẤT GỐC LẤY LẠI NỀN TẢNG',
    bandFrom: '4.0',
    bandTo: '6.5',
    student: 'Lê Hoàng Nam · Nhân viên văn phòng',
    highlight: 'Học lớp tối Online 3 buổi/tuần, phát âm chuẩn và viết trọn vẹn Task 2 mạch lạc không học tủ.',
    duration: '16 tuần Online',
  },
];

export function TeacherBasicPreview({
  template,
  isMobileView,
  onShowToast,
  onSwitchTemplateCode,
}: TeacherBasicPreviewProps) {
  const data = template.teacherBasicData;
  const [formatFilter, setFormatFilter] = useState<'Tất cả' | 'Online' | 'Offline'>('Tất cả');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
  const [resultSlideIdx, setResultSlideIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setResultSlideIdx((prev) => (prev + 1) % BAND_RESULT_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, []);

  if (!data) return null;

  const visibleSchedule =
    formatFilter === 'Tất cả'
      ? data.schedule
      : data.schedule.filter((item) => item.format === formatFilter);
  const activeResult = BAND_RESULT_SLIDES[resultSlideIdx] ?? BAND_RESULT_SLIDES[0];

  const handleDownloadMaterial = (id: string, title: string) => {
    setDownloadedId(id);
    onShowToast(`Đã mở tài liệu học thử miễn phí: "${title}"`);
  };

  return (
    <div className="bg-[#F9F7F1] text-[#17211E] min-h-full">
      {/* Oxford Academic Masthead */}
      <header className="sticky top-0 z-20 bg-[#F9F7F1]/95 backdrop-blur-md border-b border-[#E3DCC9] px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-lg bg-[#0D4A3E] text-[#F5E1B5] inline-flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <p className="font-holiday-serif text-sm sm:text-base font-bold text-[#0D4A3E] truncate">
              {data.teacherName}
            </p>
            <p className="text-[10px] font-mono text-[#7C735F] truncate">{template.storeDomain}</p>
          </div>
        </div>
        <a
          href={`https://zalo.me/${data.zaloPhone}`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onShowToast(`Đang mở Zalo đăng ký học thử cùng ${data.teacherName}`)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D4A3E] hover:bg-[#09362D] text-[#FBF7EC] px-3.5 py-2 text-xs font-bold shrink-0 transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#E8C170]" />
          Đăng ký học thử
        </a>
      </header>

      {/* Warm Editorial Academic Split Hero */}
      <section className="border-b border-[#E3DCC9] bg-[#0D4A3E] text-[#F9F7F1]">
        <div
          className={`max-w-5xl mx-auto px-4 sm:px-6 ${
            isMobileView ? 'py-6 space-y-5' : 'py-10 grid grid-cols-12 gap-8 items-center'
          }`}
        >
          <div className={isMobileView ? '' : 'col-span-7'}>
            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#E8C170] mb-3">
              <Award className="w-3.5 h-3.5" />
              <span>{data.experienceBadge}</span>
            </div>
            <h1
              className={`font-holiday-serif font-bold leading-[1.12] tracking-tight text-white ${
                isMobileView ? 'text-2xl' : 'text-3xl lg:text-[38px]'
              }`}
            >
              {data.teacherName}{' '}
              <span className="italic text-[#F3D89A] font-semibold">— {data.headline}</span>
            </h1>
            <p className="mt-3 text-xs sm:text-sm text-[#D5E6DF] leading-relaxed">{data.bio}</p>
            <ul className="mt-4 space-y-1.5">
              {data.credentials.map((cred) => (
                <li key={cred} className="flex items-start gap-2 text-xs text-[#EAF4F0]">
                  <CheckCircle2 className="w-4 h-4 text-[#E8C170] shrink-0 mt-0.5" />
                  <span>{cred}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <a
                href={`https://zalo.me/${data.zaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  onShowToast(`Đang mở Zalo ${data.zaloPhone} để đặt lịch test trình độ miễn phí`)
                }
                className="inline-flex items-center gap-2 rounded-lg bg-[#E8C170] hover:bg-[#DFB256] text-[#0A352C] px-4 py-2.5 text-xs font-extrabold shadow-xs transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                Nhắn Zalo xếp lịch test đầu vào 0đ
              </a>
            </div>
          </div>

          <div className={isMobileView ? '' : 'col-span-5'}>
            <div className="p-2 rounded-2xl bg-[#145C4E] border border-[#E8C170]/30 shadow-2xl">
              <div className="rounded-xl overflow-hidden aspect-[4/3] bg-[#0A382E]">
                <SafeImage
                  src={template.heroImage}
                  alt={data.teacherName}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-2.5 px-2 pb-1 flex items-center justify-between text-[11px] text-[#E3EFEA]">
                <span className="font-semibold">Sĩ số tối đa 6 học viên/lớp</span>
                <span className="font-mono font-bold text-[#E8C170]">IELTS 8.5</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Student Band-Score Results Carousel */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pt-7 pb-2">
        <div className="rounded-2xl bg-white border border-[#E3DCC9] overflow-hidden shadow-xs">
          <div className="bg-[#F4EFE2] border-b border-[#E3DCC9] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A6D1F]">
              {activeResult.tag}
            </span>
            <div className="flex items-center gap-1.5">
              {BAND_RESULT_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setResultSlideIdx(idx)}
                  aria-label={`Thành tích ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === resultSlideIdx ? 'w-6 bg-[#0D4A3E]' : 'w-1.5 bg-[#0D4A3E]/25'
                  }`}
                />
              ))}
              <button
                type="button"
                onClick={() =>
                  setResultSlideIdx(
                    (p) => (p - 1 + BAND_RESULT_SLIDES.length) % BAND_RESULT_SLIDES.length,
                  )
                }
                aria-label="Học viên trước"
                className="ml-1 w-6 h-6 rounded border border-[#D7CEB7] bg-white hover:border-[#0D4A3E] inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5 text-[#0D4A3E]" />
              </button>
              <button
                type="button"
                onClick={() => setResultSlideIdx((p) => (p + 1) % BAND_RESULT_SLIDES.length)}
                aria-label="Học viên tiếp theo"
                className="w-6 h-6 rounded border border-[#D7CEB7] bg-white hover:border-[#0D4A3E] inline-flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-3.5 h-3.5 text-[#0D4A3E]" />
              </button>
            </div>
          </div>

          <div
            className={`p-4 sm:p-6 grid items-center gap-4 ${
              isMobileView ? 'grid-cols-1' : 'grid-cols-12'
            }`}
          >
            <div
              className={`${
                isMobileView ? '' : 'col-span-4'
              } rounded-xl bg-[#0D4A3E] text-white p-4 text-center`}
            >
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#E8C170]">
                TIẾN BỘ THỰC TẾ
              </p>
              <div className="mt-1 flex items-center justify-center gap-2 tabular-nums">
                <span className="text-lg font-bold text-[#A5C9BE]">{activeResult.bandFrom}</span>
                <span className="text-[#E8C170]">→</span>
                <span className="text-3xl font-extrabold text-white">{activeResult.bandTo}</span>
              </div>
              <p className="mt-1 text-[11px] text-[#CDE3DC]">{activeResult.duration}</p>
            </div>
            <div className={isMobileView ? '' : 'col-span-8'}>
              <Quote className="w-5 h-5 text-[#C08B2C] mb-1.5" />
              <p className="text-xs sm:text-sm font-medium text-[#17211E] leading-relaxed">
                “{activeResult.highlight}”
              </p>
              <p className="mt-2 text-xs font-bold text-[#0D4A3E]">{activeResult.student}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Class Schedule */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-7">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#9A6D1F]">
              Lịch khai giảng tháng này
            </p>
            <h2 className="mt-0.5 font-holiday-serif text-xl sm:text-2xl font-bold text-[#0D4A3E]">
              Các lớp kèm sát đang nhận học viên
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            {(['Tất cả', 'Online', 'Offline'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFormatFilter(tab)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  formatFilter === tab
                    ? 'bg-[#0D4A3E] text-[#FBF7EC]'
                    : 'bg-white text-[#4A5853] border border-[#E3DCC9] hover:border-[#0D4A3E]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className={`grid ${isMobileView ? 'grid-cols-1' : 'grid-cols-3'} gap-4`}>
          {visibleSchedule.map((cls) => (
            <div
              key={cls.id}
              className="rounded-xl bg-white border border-[#E3DCC9] p-4 sm:p-5 flex flex-col justify-between hover:border-[#0D4A3E] transition-colors"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3 text-[11px] font-bold">
                  <span className="text-[#0D4A3E] uppercase tracking-wider">Lớp {cls.format}</span>
                  <span className="text-[#B91C1C]">Còn {cls.slotsLeft} chỗ</span>
                </div>
                <h3 className="text-sm font-extrabold text-[#17211E] leading-snug">
                  {cls.className}
                </h3>
                <p className="mt-1 text-[11px] font-semibold text-[#9A6D1F]">
                  Trình độ: {cls.level}
                </p>
                <div className="mt-3 space-y-1.5 text-xs text-[#54635E]">
                  <p className="flex items-center gap-1.5">
                    <CalendarDays className="w-3.5 h-3.5 text-[#9A6D1F] shrink-0" />
                    {cls.days}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#9A6D1F] shrink-0" />
                    {cls.time}
                  </p>
                </div>
              </div>
              <a
                href={`https://zalo.me/${data.zaloPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  onShowToast(`Đã chọn giữ chỗ học thử lớp "${cls.className}" qua Zalo`)
                }
                className="mt-4 w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#F4EFE2] hover:bg-[#0D4A3E] text-[#0D4A3E] hover:text-white border border-[#DFD5BC] py-2 text-xs font-bold transition-colors"
              >
                <Users className="w-3.5 h-3.5" />
                Giữ chỗ học thử qua Zalo
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* 3 Free Study Materials */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 pb-8">
        <div className="rounded-2xl bg-white border border-[#E3DCC9] p-5 sm:p-6">
          <div className="flex items-center gap-2.5 mb-4">
            <BookOpen className="w-5 h-5 text-[#0D4A3E]" />
            <div>
              <h2 className="font-holiday-serif text-lg font-bold text-[#0D4A3E]">
                Kho 3 tài liệu tự học miễn phí cô biên soạn
              </h2>
              <p className="text-xs text-[#65706B]">
                Bấm xem trước &amp; tải ngay không cần đăng nhập
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {data.freeMaterials.map((mat) => {
              const isDownloaded = downloadedId === mat.id;
              return (
                <div
                  key={mat.id}
                  className="rounded-xl border border-[#E8E2D2] bg-[#FAF8F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                      <span className="font-bold text-[#0D4A3E]">{mat.format}</span>
                      <span className="text-[#9A6D1F]">·</span>
                      <span className="text-[#65706B]">{mat.pages}</span>
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[#17211E]">{mat.title}</h3>
                    <p className="mt-0.5 text-xs text-[#55635E]">{mat.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadMaterial(mat.id, mat.title)}
                    className={`shrink-0 inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-xs font-bold transition-colors cursor-pointer ${
                      isDownloaded
                        ? 'bg-emerald-700 text-white'
                        : 'bg-[#0D4A3E] hover:bg-[#08342B] text-[#FBF7EC]'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    {isDownloaded ? 'Đã tải về máy' : 'Tải tài liệu 0đ'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Upgrade Nudge + Free Footer Credit */}
      <footer className="border-t border-[#E3DCC9] bg-white px-4 sm:px-6 py-5">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
          <p className="text-xs font-semibold text-[#65706B]">
            Website miễn phí 0đ · Tạo bởi <span className="text-[#0D4A3E] font-bold">Web Store</span>
          </p>
          {template.upgradeHint && onSwitchTemplateCode && template.upgradeTargetCode && (
            <button
              type="button"
              onClick={() => onSwitchTemplateCode(template.upgradeTargetCode!)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#F4EFE2] hover:bg-[#EAE1CC] border border-[#DFD5BC] px-3 py-1.5 text-xs font-bold text-[#0D4A3E] transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#9A6D1F]" />
              {template.upgradeHint}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
