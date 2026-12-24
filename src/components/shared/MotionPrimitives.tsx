import React from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { cn } from '@/src/lib/utils';

export const STUDIO_EASE = [0.16, 1, 0.3, 1] as const;

interface FadeInViewProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

export function FadeInView({ children, className, delay = 0, y = 18 }: FadeInViewProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay, ease: STUDIO_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface PageTransitionProps {
  children: React.ReactNode;
  routeKey: string;
}

export function PageTransition({ children, routeKey }: PageTransitionProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <motion.div
      key={routeKey}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.24, ease: STUDIO_EASE }}
    >
      {children}
    </motion.div>
  );
}

interface AnimatedPriceProps {
  value: string;
  className?: string;
}

export function AnimatedPrice({ value, className }: AnimatedPriceProps) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={cn('font-mono-num', className)}>{value}</span>;
  }

  return (
    <span className="inline-flex overflow-hidden align-baseline">
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={value}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: STUDIO_EASE }}
          className={cn('font-mono-num inline-block', className)}
        >
          {value}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
