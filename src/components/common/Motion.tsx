import React, { Children, useEffect, useRef, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';

const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const;

export function useScrollReveal({
  threshold = 0.08,
  rootMargin = '0px 0px -32px 0px',
  once = true,
}: {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
} = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setIsVisible(true);
      return;
    }

    const rect = node.getBoundingClientRect();
    const alreadyInView =
      rect.top < (window.innerHeight || 900) * 0.96 && rect.bottom > 0;

    if (alreadyInView || typeof IntersectionObserver === 'undefined') {
      setIsVisible(true);
      return;
    }

    setIsVisible(false);

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          if (once) observer.unobserve(node);
        } else if (!once) {
          setIsVisible(false);
        }
      },
      { threshold, rootMargin }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, isVisible };
}

export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#FB4400] via-[#FF5A36] to-amber-400 z-[60] pointer-events-none no-print"
    />
  );
};

export const Reveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}> = ({ children, className = '', delay = 0, y = 20 }) => {
  const { ref, isVisible } = useScrollReveal();

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT_EXPO }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

export const Stagger: React.FC<{
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
  y?: number;
}> = ({ children, className = '', staggerDelay = 0.06, y = 18 }) => {
  const { ref, isVisible } = useScrollReveal();
  const items = Children.toArray(children);

  return (
    <div ref={ref} className={className}>
      {items.map((child, idx) => (
        <motion.div
          key={(child as React.ReactElement)?.key ?? idx}
          initial={false}
          animate={isVisible ? { opacity: 1, y: 0 } : { opacity: 0, y }}
          transition={{
            duration: 0.5,
            delay: Math.min(idx * staggerDelay, 0.42),
            ease: EASE_OUT_EXPO,
          }}
          className="h-full"
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
};
