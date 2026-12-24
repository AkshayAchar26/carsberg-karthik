import React from 'react';
import { MessageCircle } from 'lucide-react';
import { Button, type ButtonProps } from '@/src/components/ui/button';
import { buildWhatsAppUrl } from '@/src/lib/format';
import { cn } from '@/src/lib/utils';

export interface BookButtonProps {
  /** Label shown on the button */
  label?: string;
  /** Service, product, or offer name inserted into the pre-filled WhatsApp message */
  itemName?: string;
  /** Optional vehicle size context (e.g. Hatchback, Sedan, SUV, Luxury) */
  vehicleSize?: string;
  /** Context kind to tailor the pre-filled message naturally */
  intent?: 'book' | 'enquire-product' | 'claim-offer' | 'general';
  /** Optional custom pre-filled WhatsApp text */
  customMessage?: string;
  variant?: ButtonProps['variant'];
  size?: ButtonProps['size'];
  className?: string;
  showIcon?: boolean;
  fullWidth?: boolean;
}

/**
 * Shared BookButton component required by Phase 1 Interaction Rules.
 * Phase 1: Opens WhatsApp with a pre-filled message containing the selected service/product/offer.
 * // TODO: connect API — In Phase 2, switch this single component to trigger the Customer Login -> Multi-step Booking Wizard flow.
 */
export function BookButton({
  label = 'Book via WhatsApp',
  itemName,
  vehicleSize,
  intent = 'book',
  customMessage,
  variant = 'default',
  size = 'md',
  className,
  showIcon = true,
  fullWidth = false,
}: BookButtonProps) {
  const buildMessage = () => {
    if (customMessage) return customMessage;

    if (intent === 'enquire-product' && itemName) {
      return `Hi CARSBERG Mysuru! I'd like to enquire about purchasing "${itemName}" from your car-care product lineup. Is it available for pickup at Srirampura?`;
    }

    if (intent === 'claim-offer' && itemName) {
      return `Hi CARSBERG Mysuru! I'd like to claim the offer: "${itemName}". Could you share the next available slot?`;
    }

    if (itemName) {
      const sizeText = vehicleSize ? ` for my ${vehicleSize}` : '';
      return `Hi CARSBERG Mysuru! I'd like to book "${itemName}"${sizeText}. Please share available appointment slots at your Srirampura studio.`;
    }

    return `Hi CARSBERG Mysuru! I'd like to book a car detailing slot at your Srirampura studio. Please share available timings.`;
  };

  const href = buildWhatsAppUrl(buildMessage());

  return (
    <Button
      asChild
      variant={variant}
      size={size}
      className={cn(fullWidth && 'w-full', className)}
    >
      <a href={href} target="_blank" rel="noopener noreferrer">
        {showIcon && <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
        <span>{label}</span>
      </a>
    </Button>
  );
}
