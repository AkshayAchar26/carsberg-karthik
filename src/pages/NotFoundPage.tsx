import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CarFront } from 'lucide-react';
import { motion } from 'motion/react';
import { useSeo } from '@/src/hooks/useSeo';
import { Button } from '@/src/components/ui/button';
import { STUDIO_EASE } from '@/src/components/shared/MotionPrimitives';

export function NotFoundPage() {
  useSeo({
    title: 'Page Not Found (404) | CARSBERG Mysuru',
    description: 'The requested page could not be found on CARSBERG – The Car Detailing Studio.',
  });

  return (
    <div className="bg-[#0B0D10] py-20 lg:py-28">
      <div className="mx-auto max-w-[680px] px-4 sm:px-6 text-center space-y-8">
        {/* Custom Car-Themed Vector Illustration */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: STUDIO_EASE }}
          className="mx-auto max-w-md rounded-[12px] border border-white/[0.08] bg-[#121716] p-8 relative overflow-hidden"
        >
          <svg
            viewBox="0 0 360 130"
            className="w-full h-auto"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Illustration of a silhouette sports car parked in an empty detailing bay"
          >
            {/* Hex overhead studio light accent */}
            <line x1="65" y1="18" x2="295" y2="18" stroke="#1B897E" strokeWidth="2" strokeOpacity="0.8" />
            <line x1="100" y1="28" x2="260" y2="28" stroke="#C9E5D9" strokeWidth="1.5" strokeOpacity="0.3" />

            {/* Stylized coupe silhouette */}
            <path
              d="M46 94 L62 72 Q96 48 158 46 L222 46 Q256 50 282 70 L314 76 Q324 80 322 94 Z"
              fill="#18201E"
              stroke="#C9E5D9"
              strokeOpacity="0.28"
              strokeWidth="1.5"
            />
            {/* Cabin glass */}
            <path
              d="M108 69 Q136 53 176 53 L218 53 Q240 55 256 69 Z"
              fill="#0B0D10"
              stroke="#EDB635"
              strokeOpacity="0.45"
              strokeWidth="1.2"
            />
            {/* Tail light & Headlight */}
            <rect x="49" y="79" width="12" height="4" rx="2" fill="#1B897E" />
            <rect x="303" y="80" width="14" height="4" rx="2" fill="#F2F4F7" />
            {/* Wheels */}
            <circle cx="102" cy="96" r="18" fill="#0B0D10" stroke="#8CB7AE" strokeWidth="2.5" />
            <circle cx="102" cy="96" r="7" fill="#18201E" stroke="#EDB635" strokeWidth="1.2" />
            <circle cx="264" cy="96" r="18" fill="#0B0D10" stroke="#8CB7AE" strokeWidth="2.5" />
            <circle cx="264" cy="96" r="7" fill="#18201E" stroke="#EDB635" strokeWidth="1.2" />
            {/* Bay floor line */}
            <line x1="20" y1="115" x2="340" y2="115" stroke="#FFFFFF" strokeOpacity="0.12" strokeWidth="1.5" />
          </svg>
        </motion.div>

        <div className="space-y-3">
          <div className="font-mono-num text-xs font-semibold text-[#1B897E]">Error 404 · Wrong Bay</div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">
            This bay is currently empty.
          </h1>
          <p className="text-sm sm:text-base text-[#9BA3B0] max-w-md mx-auto leading-relaxed">
            The page you’re looking for may have moved or never existed. Let’s steer you back to
            the studio floor.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <Button asChild variant="default" size="lg">
            <Link to="/">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Home</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/services">
              <CarFront className="h-4 w-4" aria-hidden="true" />
              <span>Explore Services</span>
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
