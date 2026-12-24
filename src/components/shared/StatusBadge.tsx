import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Sparkles, Clock } from 'lucide-react';
import { cn } from '@/src/lib/utils';

export type StatusVariant = 'success' | 'warning' | 'danger' | 'gold' | 'neutral';

interface StatusBadgeProps {
  label: string;
  variant?: StatusVariant;
  className?: string;
}

const variantMap: Record<StatusVariant, { text: string; icon: React.ComponentType<{ className?: string }> }> = {
  success: { text: 'text-[#4ADE80]', icon: CheckCircle2 },
  warning: { text: 'text-[#FBBF24]', icon: AlertTriangle },
  danger: { text: 'text-[#F87171]', icon: XCircle },
  gold: { text: 'text-[#EDB635]', icon: Sparkles },
  neutral: { text: 'text-[#9BA3B0]', icon: Clock },
};

/**
 * Reusable StatusBadge component per Global Design System.
 * Uses clean unboxed text paired with a semantic icon (never hue-only or pill clutter).
 */
export function StatusBadge({ label, variant = 'neutral', className }: StatusBadgeProps) {
  const { text, icon: Icon } = variantMap[variant];

  return (
    <span className={cn('inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap', text, className)}>
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
}
