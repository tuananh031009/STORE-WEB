import { useState, useEffect, type FormEvent } from 'react';
import {
  X,
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Phone,
  Store,
  ArrowRight,
  CheckCircle2,
  ShieldCheck,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface AuthModalProps {
  isOpen: boolean;
  initialMode?: 'login' | 'register';
  onClose: () => void;
  onAuthSuccess?: () => void;
}

function GoogleLogoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function AuthModal({
  isOpen,
  initialMode = 'login',
  onClose,
  onAuthSuccess,
}: AuthModalProps) {
  const { signInWithEmail, signUpWithEmail, signInWithGoogle, resetPassword } = useAuth();

  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [shopName, setShopName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);
  const [signUpConfirmEmail, setSignUpConfirmEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setMode(initialMode);
    setErrors({});
    setServerError(null);
    setSubmitting(false);
    setGoogleLoading(false);
    setForgotSent(false);
    setSignUpConfirmEmail(null);
    setShowPassword(false);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, initialMode, onClose, submitting]);

  if (!isOpen) return null;

  const isValidEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val.trim());

  const isValidVnPhone = (val: string) => {
    const digits = val.replace(/[\s.-]/g, '');
    return /^(\+84|0)[35789]\d{8}$/.test(digits);
  };

  const passwordStrength = (() => {
    if (!password) return 0;
    let score = 1;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[0-9]/.test(password)) score += 1;
    return score;
  })();

  const handleGoogleContinue = async () => {
    setServerError(null);
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result.error) {
        setServerError(result.error);
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleEmailSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submitting) return;
    setServerError(null);

    const nextErrors: Record<string, string> = {};

    if (mode === 'forgot') {
      if (!isValidEmail(email)) {
        nextErrors.email =
          'Vui lòng nhập đúng định dạng email để nhận liên kết đặt lại mật khẩu.';
        setErrors(nextErrors);
        return;
      }
      setErrors({});
      setSubmitting(true);
      try {
        const result = await resetPassword(email);
        if (result.error) {
          setServerError(result.error);
        } else {
          setForgotSent(true);
        }
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'register') {
      if (!fullName.trim()) {
        nextErrors.fullName = 'Vui lòng nhập họ và tên của bạn.';
      }
      if (!shopName.trim()) {
        nextErrors.shopName = 'Vui lòng nhập tên shop của bạn.';
      }
      if (!phone.trim()) {
        nextErrors.phone = 'Vui lòng nhập số điện thoại / Zalo.';
      } else if (!isValidVnPhone(phone)) {
        nextErrors.phone = 'Số điện thoại Việt Nam chưa đúng định dạng (VD: 0909 123 456).';
      }
    }

    if (!email.trim()) {
      nextErrors.email = 'Vui lòng nhập địa chỉ email.';
    } else if (!isValidEmail(email)) {
      nextErrors.email = 'Địa chỉ email chưa đúng định dạng (VD: ten@gmail.com).';
    }

    if (!password) {
      nextErrors.password = 'Vui lòng nhập mật khẩu.';
    } else if (password.length < 6) {
      nextErrors.password = 'Mật khẩu cần tối thiểu 6 ký tự.';
    }

    if (mode === 'register') {
      if (confirmPassword !== password) {
        nextErrors.confirmPassword = 'Mật khẩu xác nhận chưa khớp.';
      }
      if (!agreeTerms) {
        nextErrors.agreeTerms = 'Bạn cần đồng ý với điều khoản sử dụng để tiếp tục.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      if (mode === 'login') {
        const result = await signInWithEmail(email, password);
        if (result.error) {
          setServerError(result.error);
          return;
        }
        onAuthSuccess?.();
        onClose();
      } else {
        const result = await signUpWithEmail({
          email,
          password,
          fullName,
          phone,
          shopName,
        });

        if (result.error) {
          setServerError(result.error);
          return;
        }

        if (result.requiresEmailConfirmation) {
          setSignUpConfirmEmail(email.trim());
          return;
        }

        onAuthSuccess?.();
        onClose();
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D231A]/55 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Đăng nhập hoặc đăng ký tài khoản Web Store"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="w-full max-w-md p-[2px] rounded-[24px] holiday-border-gradient shadow-[0_32px_80px_-24px_rgba(153,27,27,0.42)]">
        <div className="rounded-[22px] bg-white text-[#141A17] overflow-hidden max-h-[92vh] overflow-y-auto preview-scroll">
          {/* Header */}
          <div className="px-6 sm:px-7 pt-6 pb-5 border-b border-[#EFE8DE] bg-gradient-to-r from-[#FBF9F5] via-white to-[#FBF9F5] flex items-start justify-between gap-4">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-white border border-[#E5DDD2] shadow-2xs overflow-hidden inline-flex items-center justify-center shrink-0 p-0.5">
                  <img
                    src="/assets/aistudio/image_cd024d32.png"
                    alt="Logo Web Store"
                    className="w-full h-full object-contain"
                  />
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-[#991B1B]">
                  Tài khoản Web Store
                </span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#141A17] leading-snug">
                {mode === 'login'
                  ? 'Chào mừng bạn quay lại'
                  : mode === 'register'
                    ? 'Tạo tài khoản chủ shop'
                    : 'Khôi phục mật khẩu'}
              </h2>
              <p className="text-xs sm:text-sm text-[#5C6660] leading-relaxed">
                {mode === 'login'
                  ? 'Đăng nhập để quản lý sản phẩm, phiếu demo và kho giao diện bán hàng của bạn.'
                  : mode === 'register'
                    ? 'Tạo bản dùng thử 0đ miễn phí trong 30 giây — đăng sản phẩm thật và chạy thử web shop.'
                    : 'Nhập email đã đăng ký để nhận liên kết đặt lại mật khẩu.'}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              aria-label="Đóng cửa sổ đăng nhập"
              className="w-9 h-9 rounded-lg bg-[#F5EFE6] hover:bg-[#EAE1D3] text-[#4A5550] hover:text-[#141A17] inline-flex items-center justify-center shrink-0 transition-colors cursor-pointer disabled:opacity-50"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-6 sm:p-7 space-y-5">
            {/* Login / Register Segmented Tabs */}
            {mode !== 'forgot' ? (
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F5EFE6] border border-[#E5DDD2] gap-1">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setMode('login');
                    setErrors({});
                    setServerError(null);
                    setSignUpConfirmEmail(null);
                  }}
                  className={`py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#141A17]'
                  }`}
                >
                  Đăng nhập
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => {
                    setMode('register');
                    setErrors({});
                    setServerError(null);
                    setSignUpConfirmEmail(null);
                  }}
                  className={`py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-[#0F291E] text-[#FDE68A] shadow-xs'
                      : 'text-[#4A5550] hover:text-[#141A17]'
                  }`}
                >
                  Đăng ký mới
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setForgotSent(false);
                  setErrors({});
                  setServerError(null);
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#991B1B] hover:text-[#7F1D1D] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Quay lại trang đăng nhập</span>
              </button>
            )}

            {/* Server Error Banner */}
            {serverError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-3 flex items-start gap-2.5 text-xs sm:text-sm text-red-700"
              >
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span className="leading-relaxed font-medium">{serverError}</span>
              </div>
            )}

            {/* Sign-Up Email Confirmation Required Notice */}
            {signUpConfirmEmail ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3 text-xs sm:text-sm">
                <p className="font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Đăng ký thành công! Vui lòng xác nhận email</span>
                </p>
                <p className="text-emerald-800 leading-relaxed">
                  Chúng tôi đã gửi liên kết kích hoạt tới{' '}
                  <strong className="font-semibold">{signUpConfirmEmail}</strong>. Hãy mở hộp thư
                  (kể cả mục Quảng cáo / Spam) để xác nhận rồi quay lại đăng nhập nhé.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSignUpConfirmEmail(null);
                    setMode('login');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 cursor-pointer"
                >
                  <span>Chuyển sang Đăng nhập</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : mode === 'forgot' && forgotSent ? (
              /* Forgot Password Sent State */
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-2 text-xs sm:text-sm">
                <p className="font-bold text-emerald-950 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Đã gửi liên kết đặt lại mật khẩu!</span>
                </p>
                <p className="text-emerald-800 leading-relaxed">
                  Vui lòng kiểm tra hộp thư <strong className="font-semibold">{email}</strong> (kể
                  cả mục Quảng cáo / Spam) để tạo mật khẩu mới.
                </p>
              </div>
            ) : (
              <>
                {/* Google Sign-In / Sign-Up Button */}
                {mode !== 'forgot' && (
                  <>
                    <button
                      type="button"
                      disabled={submitting || googleLoading}
                      onClick={handleGoogleContinue}
                      className="w-full min-h-[46px] inline-flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white hover:bg-[#FBF9F5] active:bg-[#F5EFE6] border border-[#D8CEBF] text-[#141A17] text-sm font-semibold transition-all shadow-2xs cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                      {googleLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin text-[#991B1B]" />
                      ) : (
                        <GoogleLogoIcon />
                      )}
                      <span>
                        {googleLoading
                          ? 'Đang chuyển hướng Google...'
                          : mode === 'login'
                            ? 'Đăng nhập bằng tài khoản Google'
                            : 'Đăng ký nhanh bằng Google'}
                      </span>
                    </button>

                    <div className="relative flex items-center justify-center">
                      <span className="h-px w-full bg-[#EAE2D7]" aria-hidden="true" />
                      <span className="px-3 bg-white text-[11px] font-medium uppercase tracking-[0.12em] text-[#8A837A] whitespace-nowrap">
                        Hoặc dùng Email
                      </span>
                      <span className="h-px w-full bg-[#EAE2D7]" aria-hidden="true" />
                    </div>
                  </>
                )}

                {/* Email Form */}
                <form onSubmit={handleEmailSubmit} noValidate className="space-y-3.5">
                  {mode === 'register' && (
                    <>
                      <div>
                        <label
                          htmlFor="auth-fullname"
                          className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                        >
                          Họ và tên <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            id="auth-fullname"
                            type="text"
                            value={fullName}
                            disabled={submitting}
                            onChange={(e) => {
                              setFullName(e.target.value);
                              if (errors.fullName) setErrors((p) => ({ ...p, fullName: '' }));
                            }}
                            placeholder="VD: Nguyễn Minh Anh"
                            className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                              errors.fullName
                                ? 'border-red-400 bg-red-50/40'
                                : 'border-slate-300 bg-white'
                            }`}
                          />
                        </div>
                        {errors.fullName && (
                          <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label
                            htmlFor="auth-shopname"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                          >
                            Tên shop <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <Store className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="auth-shopname"
                              type="text"
                              value={shopName}
                              disabled={submitting}
                              onChange={(e) => {
                                setShopName(e.target.value);
                                if (errors.shopName) setErrors((p) => ({ ...p, shopName: '' }));
                              }}
                              placeholder="VD: Xưởng Sỉ An Nhiên"
                              className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                                errors.shopName
                                  ? 'border-red-400 bg-red-50/40'
                                  : 'border-slate-300 bg-white'
                              }`}
                            />
                          </div>
                          {errors.shopName && (
                            <p className="mt-1 text-xs text-red-600">{errors.shopName}</p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="auth-phone"
                            className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                          >
                            Số Zalo / SĐT <span className="text-red-500">*</span>
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              id="auth-phone"
                              type="tel"
                              value={phone}
                              disabled={submitting}
                              onChange={(e) => {
                                setPhone(e.target.value);
                                if (errors.phone) setErrors((p) => ({ ...p, phone: '' }));
                              }}
                              placeholder="0909 123 456"
                              className={`w-full pl-10 pr-3 py-2.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                                errors.phone
                                  ? 'border-red-400 bg-red-50/40'
                                  : 'border-slate-300 bg-white'
                              }`}
                            />
                          </div>
                          {errors.phone && (
                            <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
                          )}
                        </div>
                      </div>
                    </>
                  )}

                  <div>
                    <label
                      htmlFor="auth-email"
                      className="block text-xs sm:text-sm font-semibold text-slate-800 mb-1.5"
                    >
                      Địa chỉ Email <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="auth-email"
                        type="email"
                        autoComplete="email"
                        value={email}
                        disabled={submitting}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: '' }));
                        }}
                        placeholder="ban@gmail.com"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-600 ${
                          errors.email ? 'border-red-400 bg-red-50/40' : 'border-slate-300 bg-white'
                        }`}
                      />
                    </div>
                    {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                  </div>

                  {mode !== 'forgot' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label
                          htmlFor="auth-password"
                          className="block text-xs sm:text-sm font-semibold text-slate-800"
                        >
                          Mật khẩu <span className="text-red-500">*</span>
                        </label>
                        {mode === 'login' && (
                          <button
                            type="button"
                            onClick={() => {
                              setMode('forgot');
                              setErrors({});
                              setServerError(null);
                            }}
                            className="text-xs font-semibold text-[#991B1B] hover:text-[#7F1D1D] cursor-pointer"
                          >
                            Quên mật khẩu?
                          </button>
                        )}
                      </div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                          value={password}
                          disabled={submitting}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                          }}
                          placeholder="Nhập mật khẩu (tối thiểu 6 ký tự)"
                          className={`w-full pl-10 pr-11 py-2.5 rounded-xl border text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#991B1B] ${
                            errors.password
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-[#D8CEBF] bg-white'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A837A] hover:text-[#141A17] cursor-pointer"
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                      {errors.password && (
                        <p className="mt-1 text-xs text-red-600">{errors.password}</p>
                      )}

                      {/* Password Strength Bar on Register */}
                      {mode === 'register' && password.length > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <div className="flex-1 grid grid-cols-3 gap-1.5">
                            {[1, 2, 3].map((level) => (
                              <span
                                key={level}
                                className={`h-1 rounded-full transition-colors ${
                                  passwordStrength >= level
                                    ? passwordStrength === 1
                                      ? 'bg-amber-400'
                                      : passwordStrength === 2
                                        ? 'bg-[#D4A03E]'
                                        : 'bg-[#166534]'
                                    : 'bg-[#EAE2D7]'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[11px] font-medium text-[#5C6660]">
                            {passwordStrength === 1
                              ? 'Trung bình'
                              : passwordStrength === 2
                                ? 'Khá mạnh'
                                : 'Rất mạnh'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  {mode === 'register' && (
                    <div>
                      <label
                        htmlFor="auth-confirm-password"
                        className="block text-xs sm:text-sm font-semibold text-[#141A17] mb-1.5"
                      >
                        Xác nhận mật khẩu <span className="text-[#991B1B]">*</span>
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#8A837A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="auth-confirm-password"
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPassword}
                          disabled={submitting}
                          onChange={(e) => {
                            setConfirmPassword(e.target.value);
                            if (errors.confirmPassword)
                              setErrors((p) => ({ ...p, confirmPassword: '' }));
                          }}
                          placeholder="Nhập lại mật khẩu"
                          className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#141A17] placeholder:text-[#8A837A] focus:outline-none focus:ring-2 focus:ring-[#991B1B] ${
                            errors.confirmPassword
                              ? 'border-red-400 bg-red-50/40'
                              : 'border-[#D8CEBF] bg-white'
                          }`}
                        />
                      </div>
                      {errors.confirmPassword && (
                        <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
                      )}
                    </div>
                  )}

                  {mode === 'register' && (
                    <div>
                      <label className="inline-flex items-start gap-2 text-xs text-[#4A5550] cursor-pointer select-none leading-relaxed">
                        <input
                          type="checkbox"
                          checked={agreeTerms}
                          disabled={submitting}
                          onChange={(e) => {
                            setAgreeTerms(e.target.checked);
                            if (errors.agreeTerms) setErrors((p) => ({ ...p, agreeTerms: '' }));
                          }}
                          className="mt-0.5 rounded border-[#D8CEBF] accent-[#991B1B] focus:ring-[#991B1B]"
                        />
                        <span>
                          Tôi đồng ý với Điều khoản dịch vụ &amp; Chính sách bảo mật tài khoản của
                          Web Store.
                        </span>
                      </label>
                      {errors.agreeTerms && (
                        <p className="mt-1 text-xs text-red-600">{errors.agreeTerms}</p>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-shine w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#991B1B] hover:bg-[#7F1D1D] text-white text-sm font-semibold tracking-[0.01em] transition-colors cursor-pointer shadow-sm border border-[#D4A03E]/30 disabled:opacity-65 disabled:cursor-not-allowed"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>
                          {mode === 'login'
                            ? 'Đang đăng nhập...'
                            : mode === 'register'
                              ? 'Đang khởi tạo tài khoản...'
                              : 'Đang gửi email...'}
                        </span>
                      </>
                    ) : (
                      <>
                        <span>
                          {mode === 'login'
                            ? 'Đăng nhập bằng Email'
                            : mode === 'register'
                              ? 'Tạo tài khoản dùng thử 0đ'
                              : 'Gửi liên kết khôi phục'}
                        </span>
                        <ArrowRight className="w-4 h-4 text-[#FDE68A]" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}

            <div className="pt-2 border-t border-[#EFE8DE] flex items-center justify-center gap-2 text-[11px] text-[#5C6660]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#14532D] shrink-0" />
              <span>Bảo mật tài khoản chủ shop · Đồng bộ dữ liệu thời gian thực</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
