import React, { useEffect, useRef, useState } from 'react';
import {
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';

export const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Razor-thin sage scroll progress bar docked to the sticky header edge. */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-[#426D58] dark:bg-[#98BBA9] pointer-events-none"
    />
  );
};

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale' | 'fade';
  distance?: number;
}

/** Smooth scroll-triggered entrance reveal using compositor-only transform & opacity. */
export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  duration = 0.65,
  direction = 'up',
  distance = 22,
}) => {
  const initialOffset = () => {
    switch (direction) {
      case 'up':
        return { opacity: 0, y: distance };
      case 'down':
        return { opacity: 0, y: -distance };
      case 'left':
        return { opacity: 0, x: distance };
      case 'right':
        return { opacity: 0, x: -distance };
      case 'scale':
        return { opacity: 0, scale: 0.96 };
      case 'fade':
      default:
        return { opacity: 0 };
    }
  };

  return (
    <motion.div
      initial={initialOffset()}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/** Staggered container for grids of cards, categories, tools, and articles. */
export const StaggerGroup: React.FC<{
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  delayChildren?: number;
}> = ({ children, className = '', stagger = 0.06, delayChildren = 0.05 }) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
            delayChildren,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const StaggerItem: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 20 },
        visible: {
          opacity: 1,
          y: 0,
          transition: { duration: 0.58, ease: EASE_OUT_EXPO },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/** Subtle scroll-linked vertical parallax & scale frame for editorial hero/feature media. */
export const ParallaxFrame: React.FC<{
  children: React.ReactNode;
  className?: string;
  offset?: number;
}> = ({ children, className = '', offset = 28 }) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1.02, 1.06]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{ y, scale }} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
};

/** Calm, infinite horizontal editorial ticker with pause on hover. */
export const MarqueeStrip: React.FC<{ items: string[]; className?: string }> = ({
  items,
  className = '',
}) => {
  const loop = [...items, ...items];
  return (
    <div
      className={`mc-marquee-wrapper overflow-hidden border-b border-[#E3DBD0] dark:border-[#2C3932] bg-[#F1E8DF]/60 dark:bg-[#1B241F] py-3.5 ${className}`}
      aria-label="Điểm nổi bật"
    >
      <div className="mc-marquee-track items-center">
        {loop.map((text, idx) => (
          <div
            key={`${text}-${idx}`}
            className="flex items-center whitespace-nowrap shrink-0 px-6 text-xs md:text-[13px] font-medium tracking-wide text-[#26382E] dark:text-[#E5E0D8]"
          >
            <span>{text}</span>
            <span
              aria-hidden="true"
              className="ml-12 text-[#C59C83] font-normal select-none"
            >
              ·
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Smooth count-up figure triggered once when scrolled into view. */
export const AnimatedCounter: React.FC<{
  value: number;
  suffix?: string;
  durationMs?: number;
  className?: string;
}> = ({ value, suffix = '', durationMs = 900, className = '' }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let rafId = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value, durationMs]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {display}
      {suffix}
    </span>
  );
};

/** Smooth route crossfade & slight vertical settle. */
export const PageTransition: React.FC<{
  routeKey: string;
  children: React.ReactNode;
}> = ({ routeKey, children }) => (
  <motion.div
    key={routeKey}
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
  >
    {children}
  </motion.div>
);

/** Subtle shimmer skeleton displayed while lazy sections or routes hydrate. */
export const SectionSkeleton: React.FC<{ cards?: number }> = ({ cards = 3 }) => {
  const gridCols =
    cards >= 4
      ? 'lg:grid-cols-4'
      : cards === 3
        ? 'lg:grid-cols-3'
        : cards === 2
          ? 'lg:grid-cols-2'
          : 'lg:grid-cols-1';

  return (
    <div className="max-w-[1280px] mx-auto px-4 md:px-6 py-12 space-y-6" aria-hidden="true">
      <div className="space-y-2">
        <div className="h-6 w-56 rounded-md bg-[#F1E8DF] dark:bg-[#232D27] mc-shimmer" />
        <div className="h-4 w-80 max-w-full rounded-md bg-[#F1E8DF]/75 dark:bg-[#1E2722] mc-shimmer" />
      </div>
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${gridCols} gap-6`}>
        {Array.from({ length: cards }).map((_, i) => (
          <div
            key={i}
            className="rounded-lg border border-[#E3DBD0] dark:border-[#2C3932] overflow-hidden bg-[#FFFCF7] dark:bg-[#1C2420]"
          >
            <div className="aspect-[4/3] bg-[#F1E8DF] dark:bg-[#232D27] mc-shimmer" />
            <div className="p-4 space-y-2.5">
              <div className="h-3 w-24 rounded bg-[#F1E8DF] dark:bg-[#232D27] mc-shimmer" />
              <div className="h-4 w-3/4 rounded bg-[#F1E8DF] dark:bg-[#232D27] mc-shimmer" />
              <div className="h-3 w-1/2 rounded bg-[#F1E8DF]/80 dark:bg-[#1E2722] mc-shimmer" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/** Route-level Suspense fallback skeleton for lazy-loaded pages. */
export const RouteSkeleton: React.FC = () => (
  <div className="min-h-[60vh]">
    <SectionSkeleton cards={3} />
  </div>
);

/** True IntersectionObserver-based lazy section mounting for below-the-fold performance. */
export const LazySection: React.FC<{
  children: React.ReactNode;
  skeletonCards?: number;
  rootMargin?: string;
  minHeightClass?: string;
}> = ({
  children,
  skeletonCards = 3,
  rootMargin = '220px 0px',
  minHeightClass = 'min-h-[160px]',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  return (
    <div ref={ref} className={visible ? '' : minHeightClass}>
      {visible ? (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
        >
          {children}
        </motion.div>
      ) : (
        <SectionSkeleton cards={skeletonCards} />
      )}
    </div>
  );
};
