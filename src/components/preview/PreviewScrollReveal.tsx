import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';

interface PreviewScrollRevealProps {
  children: ReactNode;
  scrollRootRef?: RefObject<HTMLDivElement | null>;
  direction?: 'up' | 'left' | 'right' | 'scale';
  delay?: number;
  className?: string;
}

/**
 * Scroll-triggered entrance animation designed to work reliably inside both
 * the normal window viewport AND the InteractivePreviewModal's internal scroll container.
 */
export function PreviewScrollReveal({
  children,
  scrollRootRef,
  direction = 'up',
  delay = 0,
  className = '',
}: PreviewScrollRevealProps) {
  const elRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = elRef.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    const rootEl = scrollRootRef?.current ?? null;

    // Immediate visibility check for elements already above the fold
    const checkInitial = () => {
      const rect = el.getBoundingClientRect();
      const rootBottom = rootEl ? rootEl.getBoundingClientRect().bottom : window.innerHeight;
      if (rect.top < rootBottom - 20) {
        setVisible(true);
        return true;
      }
      return false;
    };

    if (checkInitial()) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      {
        root: rootEl,
        threshold: 0.1,
        rootMargin: '0px 0px -36px 0px',
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [scrollRootRef]);

  const hiddenTransform =
    direction === 'left'
      ? 'translate3d(-34px, 0, 0)'
      : direction === 'right'
        ? 'translate3d(34px, 0, 0)'
        : direction === 'scale'
          ? 'scale(0.94) translate3d(0, 18px, 0)'
          : 'translate3d(0, 28px, 0)';

  return (
    <div
      ref={elRef}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0) scale(1)' : hiddenTransform,
        transition: `opacity 680ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms, transform 760ms cubic-bezier(0.16, 1, 0.3, 1) ${delay}ms`,
        willChange: 'opacity, transform',
      }}
      className={className}
    >
      {children}
    </div>
  );
}

/**
 * Tracks 0..100 scroll percentage inside the preview modal's internal scroll container.
 */
export function usePreviewScrollProgress(
  scrollRootRef?: RefObject<HTMLDivElement | null>,
): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const target = scrollRootRef?.current;
    if (!target) return;

    const handleScroll = () => {
      const maxScroll = target.scrollHeight - target.clientHeight;
      if (maxScroll <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (target.scrollTop / maxScroll) * 100)));
    };

    handleScroll();
    target.addEventListener('scroll', handleScroll, { passive: true });
    return () => target.removeEventListener('scroll', handleScroll);
  }, [scrollRootRef]);

  return progress;
}
