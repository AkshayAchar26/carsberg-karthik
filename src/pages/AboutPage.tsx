import React from 'react';
import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Navigation,
  ArrowRight,
  Award,
  MessageSquareText,
  ScanEye,
  Smile,
  ShieldCheck,
  Cpu,
  BadgeIndianRupee,
  Handshake,
  TrendingUp,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import studioData from '@/src/data/studio.json';
import { useSeo } from '@/src/hooks/useSeo';
import { useCallModal } from '@/src/context/CallModalContext';
import { BookButton } from '@/src/components/shared/BookButton';
import { FadeInView } from '@/src/components/shared/MotionPrimitives';
import { Button } from '@/src/components/ui/button';

const NINE_VALUES = [
  {
    icon: Award,
    title: 'Quality over quantity',
    description:
      'Prioritise workmanship and consistency over simply increasing the number of vehicles serviced.',
  },
  {
    icon: MessageSquareText,
    title: 'Honesty and transparency',
    description:
      'Communicate clearly, explain recommendations and keep customers informed.',
  },
  {
    icon: ScanEye,
    title: 'Attention to every detail',
    description:
      'Treat the small details as an important part of the overall result.',
  },
  {
    icon: Smile,
    title: 'Customer satisfaction',
    description:
      'Keep the customer’s needs and experience central to every interaction.',
  },
  {
    icon: ShieldCheck,
    title: 'Professionalism and discipline',
    description:
      'Approach work with care, responsibility and consistent standards.',
  },
  {
    icon: Cpu,
    title: 'Innovation and technology',
    description:
      'Stay open to better tools, techniques and automotive care solutions.',
  },
  {
    icon: BadgeIndianRupee,
    title: 'Affordable premium car care',
    description:
      'Make a premium-minded service experience accessible and worthwhile.',
  },
  {
    icon: Handshake,
    title: 'Long-term customer relationships',
    description:
      'Build trust that continues beyond a single visit or transaction.',
  },
  {
    icon: TrendingUp,
    title: 'Continuous learning and improvement',
    description:
      'Keep developing skills, knowledge and working practices.',
  },
];

const STUDIO_INFRASTRUCTURE = [
  { metric: '~2,400 sq. ft.', label: 'Approximate studio area' },
  { metric: '4', label: 'Vehicle bays' },
  { metric: '1', label: 'Dedicated detailing & ceramic coating area' },
  { metric: '1', label: 'Washing facility' },
  { metric: '2', label: 'Car accessories stores' },
  { metric: '1', label: 'Customer waiting lounge' },
];

const EXPERIENCE_STEPS = [
  {
    step: '01',
    title: 'Arrival & booking',
    description: 'Customers visit the studio or book their preferred service online.',
  },
  {
    step: '02',
    title: 'Vehicle inspection & consultation',
    description: 'The vehicle is inspected and the customer’s requirements are discussed.',
  },
  {
    step: '03',
    title: 'Transparent quotation',
    description: 'Recommended services and pricing are explained, and customer approval is obtained.',
  },
  {
    step: '04',
    title: 'Professional execution',
    description: 'The approved work is carried out using appropriate equipment and techniques.',
  },
  {
    step: '05',
    title: 'Quality inspection',
    description: 'The completed work is checked before the vehicle is handed back.',
  },
  {
    step: '06',
    title: 'Handover & after-service support',
    description: 'The vehicle is handed over with relevant care guidance and continued support.',
  },
];

function StudioZoneGraphic({ zoneId }: { zoneId: string }) {
  return (
    <svg
      viewBox="0 0 320 150"
      className="h-full w-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`zg-${zoneId}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1B897E" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#255D3A" stopOpacity="0.06" />
        </linearGradient>
      </defs>
      <rect width="320" height="150" fill="#0B0F0E" />
      <rect width="320" height="150" fill={`url(#zg-${zoneId})`} />

      {/* Subtle architectural floor grid */}
      <g stroke="#8CB7AE" strokeOpacity="0.12" strokeWidth="1">
        <line x1="0" y1="115" x2="320" y2="115" />
        <line x1="0" y1="132" x2="320" y2="132" />
        <line x1="40" y1="115" x2="10" y2="150" />
        <line x1="160" y1="115" x2="160" y2="150" />
        <line x1="280" y1="115" x2="310" y2="150" />
      </g>

      {zoneId === 'zone-coating' && (
        <g>
          {/* Hex inspection light overhead */}
          <polygon
            points="95,28 135,28 148,42 135,56 95,56 82,42"
            stroke="#1B897E"
            strokeWidth="1.5"
            strokeOpacity="0.85"
          />
          <polygon
            points="175,28 215,28 228,42 215,56 175,56 162,42"
            stroke="#C9E5D9"
            strokeWidth="1.4"
            strokeOpacity="0.65"
          />
          {/* Coupe silhouette under curing bay */}
          <path
            d="M58 106 L74 86 Q106 66 158 64 L212 64 Q242 68 264 85 L286 91 L286 106 Z"
            fill="#121716"
            stroke="#C9E5D9"
            strokeOpacity="0.45"
            strokeWidth="1.4"
          />
          <path
            d="M112 83 Q138 69 175 69 L206 69 Q224 71 236 83 Z"
            fill="#0B0F0E"
            stroke="#1B897E"
            strokeOpacity="0.55"
          />
          <circle cx="102" cy="106" r="14" fill="#0B0D10" stroke="#8CB7AE" strokeWidth="2" />
          <circle cx="238" cy="106" r="14" fill="#0B0D10" stroke="#8CB7AE" strokeWidth="2" />
        </g>
      )}

      {zoneId === 'zone-wash' && (
        <g>
          {/* Mist / foam spray arcs */}
          <path d="M55 34 Q160 12 265 34" stroke="#8CB7AE" strokeWidth="1.5" strokeDasharray="4 4" strokeOpacity="0.65" />
          <path d="M75 48 Q160 28 245 48" stroke="#1B897E" strokeWidth="1.5" strokeDasharray="3 5" strokeOpacity="0.8" />
          <rect x="64" y="114" width="192" height="5" rx="2.5" fill="#1B897E" fillOpacity="0.4" />
          <path
            d="M72 104 L88 86 Q116 68 164 68 L208 68 Q236 72 254 88 L266 104 Z"
            fill="#121716"
            stroke="#8CB7AE"
            strokeOpacity="0.5"
            strokeWidth="1.4"
          />
          <circle cx="110" cy="104" r="13" fill="#0B0D10" stroke="#C9E5D9" strokeWidth="1.8" />
          <circle cx="222" cy="104" r="13" fill="#0B0D10" stroke="#C9E5D9" strokeWidth="1.8" />
        </g>
      )}

      {zoneId === 'zone-bays' && (
        <g>
          {/* 4 Structured Vehicle Bays Architectural Layout */}
          {[0, 1, 2, 3].map((idx) => {
            const x = 34 + idx * 66;
            return (
              <g key={idx}>
                <rect
                  x={x}
                  y="34"
                  width="54"
                  height="74"
                  rx="5"
                  fill="#121716"
                  stroke={idx === 1 ? '#1B897E' : '#8CB7AE'}
                  strokeOpacity={idx === 1 ? 0.9 : 0.35}
                  strokeWidth={idx === 1 ? 1.8 : 1.2}
                />
                <rect
                  x={x + 11}
                  y="48"
                  width="32"
                  height="46"
                  rx="8"
                  fill="#0B0F0E"
                  stroke="#C9E5D9"
                  strokeOpacity="0.32"
                />
                <text
                  x={x + 27}
                  y="25"
                  textAnchor="middle"
                  fill="#8CB7AE"
                  fontSize="9"
                  fontFamily="monospace"
                >
                  B0{idx + 1}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {zoneId === 'zone-lounge' && (
        <g>
          {/* 2 Accessories counters + 1 waiting lounge schematic */}
          <rect x="38" y="38" width="106" height="66" rx="8" fill="#121716" stroke="#8CB7AE" strokeOpacity="0.4" />
          <line x1="56" y1="62" x2="126" y2="62" stroke="#1B897E" strokeWidth="2" />
          <line x1="56" y1="78" x2="112" y2="78" stroke="#EDB635" strokeWidth="2" strokeOpacity="0.8" />
          <rect x="164" y="38" width="118" height="66" rx="8" fill="#121716" stroke="#1B897E" strokeOpacity="0.65" />
          <circle cx="204" cy="70" r="14" stroke="#C9E5D9" strokeOpacity="0.45" strokeWidth="1.5" />
          <rect x="230" y="56" width="34" height="28" rx="4" fill="#18201E" stroke="#8CB7AE" strokeOpacity="0.45" />
        </g>
      )}
    </svg>
  );
}

export function AboutPage() {
  const { openCallModal } = useCallModal();
  useSeo({
    title: 'About CARSBERG – Story, Values, Founders & Studio | Mysuru',
    description:
      'Discover the story, nine core values, leadership of Karthik Yarashi and Ravindra Jeevan, studio facilities, and six-step customer experience at CARSBERG Mysuru.',
  });

  return (
    <div className="bg-[#0B0D10]">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/[0.08] bg-gradient-to-b from-[#0D1412] via-[#0B0E0D] to-[#0B0D10] py-16 lg:py-24">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-[420px] w-[520px] rounded-full bg-[#1B897E]/12 blur-[120px]"
        />
        <div className="relative z-10 mx-auto max-w-[1200px] px-4 sm:px-6 space-y-6">
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#8CB7AE]">
            <span className="font-mono-num text-[#1B897E]">CARSBERG / BRAND STORY</span>
            <span aria-hidden="true">·</span>
            <span>Established 02 September 2025 | Mysuru, Karnataka</span>
          </div>

          <h1
            className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight max-w-3xl leading-[1.08]"
            style={{ textWrap: 'balance' }}
          >
            More than just car care.
          </h1>

          <p className="text-base sm:text-lg text-[#D1D5DB] max-w-2xl leading-relaxed">
            A considered approach to automotive care, built on attention to detail, practical
            expertise and a better customer experience.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <BookButton label="Book Your Visit" size="lg" />
            <Button asChild variant="outline" size="lg">
              <Link to="/services">
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* 01 / OUR STORY & VISION */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <FadeInView className="lg:col-span-7 space-y-6">
            <div className="space-y-2">
              <div className="text-xs font-semibold font-mono-num text-[#1B897E]">01 / OUR STORY</div>
              <h2
                className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight"
                style={{ textWrap: 'balance' }}
              >
                A customer problem became a shared ambition.
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
              CARSBERG was established on <span className="text-white font-medium">02 September 2025</span> in
              Mysuru. Its beginnings brought together two complementary motivations: Karthik
              Yarashi’s difficulty finding a car detailing studio in Mysuru that met his
              expectations, and Ravindra Jeevan’s passion for automobiles and detailing.
            </p>
            <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
              Recognising an opportunity to improve the car care experience, the founders set out to
              build a business focused on detailed care, professional operations and clear customer
              communication.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-2">
              <div className="surface-gloss rounded-[12px] p-5 space-y-2">
                <h3 className="font-display text-base font-bold text-[#C9E5D9]">
                  The name CARSBERG
                </h3>
                <p className="text-xs sm:text-sm text-[#9BA3B0] leading-relaxed">
                  CARSBERG is a distinctive name with several interpretations. It draws on the idea
                  of “cars” and “bergs”, while the association with an iceberg evokes coolness,
                  calmness and freshness—reflecting how customers feel after their vehicle has
                  been cared for: refreshed, composed and renewed.
                </p>
              </div>

              <div className="surface-gloss rounded-[12px] p-5 space-y-2">
                <h3 className="font-display text-base font-bold text-[#C9E5D9]">Our vision</h3>
                <p className="text-xs sm:text-sm text-[#9BA3B0] leading-relaxed">
                  To bring car-related services under one roof, making CARSBERG a convenient
                  destination for vehicle owners—connecting today’s premium detailing studio with a
                  broader long-term automotive care and lifestyle direction.
                </p>
              </div>
            </div>
          </FadeInView>

          <FadeInView delay={0.08} className="lg:col-span-5">
            <div className="surface-gloss-gold rounded-[12px] p-6 sm:p-8 space-y-5">
              <div className="text-xs font-semibold text-[#EDB635]">Positioning at a glance</div>
              <div className="space-y-4">
                <div className="rounded-[10px] border border-white/[0.08] bg-[#0D1210]/75 p-4 space-y-1">
                  <div className="text-[11px] font-mono-num text-[#1B897E] font-semibold">
                    CURRENT IDENTITY
                  </div>
                  <div className="font-display text-lg font-bold text-white">
                    Premium Car Detailing Studio
                  </div>
                </div>
                <div className="rounded-[10px] border border-white/[0.08] bg-[#0D1210]/75 p-4 space-y-1">
                  <div className="text-[11px] font-mono-num text-[#8CB7AE] font-semibold">
                    BROADER OFFERING
                  </div>
                  <div className="font-display text-lg font-bold text-white">
                    Complete Automotive Care Destination
                  </div>
                </div>
                <div className="rounded-[10px] border border-white/[0.08] bg-[#0D1210]/75 p-4 space-y-1">
                  <div className="text-[11px] font-mono-num text-[#EDB635] font-semibold">
                    LONG-TERM AMBITION
                  </div>
                  <div className="font-display text-lg font-bold text-white">
                    Recognised Automotive Care & Lifestyle Brand
                  </div>
                </div>
              </div>
              <p className="text-xs text-[#9BA3B0] leading-relaxed">
                Today, CARSBERG focuses on structured vehicle detailing, protection, and selected
                counter car-care products in Mysuru while steadily building toward our broader
                one-roof automotive vision.
              </p>
            </div>
          </FadeInView>
        </div>
      </section>

      {/* 02 / OUR VALUES (9 Core Principles) */}
      <section className="py-16 lg:py-20 bg-[#0D1210] border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold font-mono-num text-[#1B897E]">02 / OUR VALUES</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              The principles behind every service.
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              Nine foundational values selected by the founders that guide how vehicles are cared for
              and how customers are treated at CARSBERG.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {NINE_VALUES.map((val, idx) => {
              const Icon = val.icon;
              return (
                <FadeInView key={val.title} delay={idx * 0.04}>
                  <div className="surface-gloss rounded-[12px] p-6 h-full space-y-3 hover:border-[#1B897E]/45 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-[8px] bg-[#1B897E]/15 border border-[#1B897E]/30 text-[#8CB7AE]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono-num text-xs text-[#6B7280]">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-white">{val.title}</h3>
                    <p className="text-sm text-[#9BA3B0] leading-relaxed">{val.description}</p>
                  </div>
                </FadeInView>
              );
            })}
          </div>
        </div>
      </section>

      {/* 03 / FOUNDERS & LEADERSHIP (Two Founders Only) */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold font-mono-num text-[#1B897E]">
              03 / FOUNDERS & LEADERSHIP
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Two backgrounds. A shared direction.
            </h2>
            <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
              CARSBERG brings together business management and automotive operations. The founders’
              complementary experience informs how the business is managed, how vehicles are cared
              for and how customers are communicated with.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {studioData.team.map((founder) => {
              const initials = founder.name
                .split(' ')
                .map((n) => n[0])
                .join('');
              return (
                <div
                  key={founder.name}
                  className="surface-gloss rounded-[14px] p-6 sm:p-8 flex flex-col justify-between gap-6"
                >
                  <div className="space-y-5">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[12px] bg-[#18201E] border border-[#1B897E]/45 font-display text-lg font-extrabold text-[#C9E5D9]">
                        {initials}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-white">
                          {founder.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#1B897E] mt-0.5">
                          {founder.role}
                        </p>
                      </div>
                    </div>

                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs rounded-[10px] border border-white/[0.08] bg-[#0B0F0E] p-4">
                      <div>
                        <dt className="text-[#6B7280] font-medium">Education</dt>
                        <dd className="text-[#F2F4F7] font-semibold mt-0.5">{founder.education}</dd>
                      </div>
                      <div>
                        <dt className="text-[#6B7280] font-medium">Experience</dt>
                        <dd className="text-[#C9E5D9] font-semibold mt-0.5">
                          {founder.experience.split('·')[0].trim()}
                        </dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-[#6B7280] font-medium">Background</dt>
                        <dd className="text-[#D1D5DB] mt-0.5">{founder.background}</dd>
                      </div>
                      <div className="sm:col-span-2">
                        <dt className="text-[#6B7280] font-medium">Core Skills</dt>
                        <dd className="text-[#D1D5DB] mt-0.5">{founder.skills}</dd>
                      </div>
                    </dl>

                    <p className="text-sm text-[#9BA3B0] leading-relaxed">{founder.summary}</p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Combined Strength & Leadership Line */}
          <div className="surface-gloss rounded-[12px] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="text-xs font-semibold text-[#8CB7AE]">The combined strength</div>
              <p className="text-sm text-[#D1D5DB] leading-relaxed">
                Karthik contributes business, finance, marketing and communication capabilities.
                Ravindra contributes hands-on automotive knowledge, inspection experience and
                operational understanding. Together, these strengths support a business shaped by
                both customer perspective and practical vehicle-care experience.
              </p>
            </div>
            <div className="lg:max-w-sm lg:border-l lg:border-white/[0.1] lg:pl-6">
              <p className="font-display text-lg font-bold text-[#C9E5D9] leading-snug">
                “Business understanding. Automotive expertise. One commitment to better car care.”
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 04 / OUR STUDIO */}
      <section className="py-16 lg:py-20 bg-[#0D1210] border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold font-mono-num text-[#1B897E]">04 / OUR STUDIO</div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              A dedicated space for vehicle care.
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              The CARSBERG studio in Mysuru is designed around practical vehicle-care operations and
              customer convenience.
            </p>
          </div>

          {/* 6 Studio Facts */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {STUDIO_INFRASTRUCTURE.map((item) => (
              <div key={item.label} className="surface-gloss rounded-[12px] p-5 space-y-1.5">
                <div className="font-mono-num text-xl sm:text-2xl font-bold text-[#C9E5D9]">
                  {item.metric}
                </div>
                <div className="text-xs text-[#9BA3B0] leading-snug">{item.label}</div>
              </div>
            ))}
          </div>

          {/* Equipment & Working Environment */}
          <div className="surface-gloss rounded-[12px] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="text-xs font-semibold text-[#8CB7AE]">
                Equipment and working environment
              </div>
              <p className="text-sm sm:text-base text-[#D1D5DB] leading-relaxed">
                The studio uses <span className="text-white font-semibold">ShineMate</span>{' '}
                professional equipment. Its infrastructure includes four vehicle bays, a dedicated
                detailing and ceramic coating area, a washing facility, two car accessories stores
                and a customer waiting lounge.
              </p>
              <p className="text-sm text-[#9BA3B0] leading-relaxed">
                The customer lounge gives visitors a place to relax while their vehicles are being
                serviced. Customers can also interact directly with the founders, receive service
                progress updates, review inspection and quality-check outcomes, and get personalised
                recommendations. Online and offline booking are part of our customer access
                experience.
              </p>
            </div>
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {studioData.partners.map((sys) => (
                <div
                  key={sys.name}
                  className="rounded-[10px] border border-white/[0.08] bg-[#0B0F0E] p-3.5 space-y-1"
                >
                  <div className="font-display text-sm font-bold text-white">{sys.name}</div>
                  <div className="text-[11px] text-[#8CB7AE]">{sys.role}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Restrained Architectural Facility Layout Concepts (Explicitly Non-Stock Placeholders) */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  Studio Zone Architecture
                </h3>
                <p className="text-xs text-[#9BA3B0]">
                  Conceptual schematic overview of our Srirampura facility layout while real bay
                  photography is captured on-site.
                </p>
              </div>
              <Link
                to="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1B897E] hover:text-white transition-colors"
              >
                <span>View completed work gallery</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {studioData.studioPhotos.map((zone) => (
                <figure
                  key={zone.id}
                  className="overflow-hidden rounded-[12px] border border-white/[0.08] bg-[#121716] flex flex-col"
                >
                  <div className="aspect-[16/9] border-b border-white/[0.06] overflow-hidden">
                    <StudioZoneGraphic zoneId={zone.id} />
                  </div>
                  <figcaption className="p-4 space-y-1.5 flex-1">
                    <div className="flex items-center justify-between text-[11px] font-mono-num">
                      <span className="text-[#1B897E] font-semibold">{zone.code}</span>
                      <span className="text-[#EDB635]">{zone.metric}</span>
                    </div>
                    <div className="font-display text-sm font-bold text-white leading-snug">
                      {zone.title}
                    </div>
                    <p className="text-xs text-[#9BA3B0] leading-relaxed">{zone.caption}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 05 / THE CARSBERG EXPERIENCE (6-Step Customer Journey) */}
      <section className="py-16 lg:py-20 border-b border-white/[0.08]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <div className="text-xs font-semibold font-mono-num text-[#1B897E]">
              05 / THE CARSBERG EXPERIENCE
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              A clear process. From arrival to handover.
            </h2>
            <p className="text-sm text-[#9BA3B0]">
              The customer journey is designed to make the service process understandable and
              transparent.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {EXPERIENCE_STEPS.map((item, idx) => (
              <FadeInView key={item.step} delay={idx * 0.04}>
                <div className="surface-gloss rounded-[12px] p-6 h-full space-y-3 hover:border-[#1B897E]/45 transition-colors">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-num text-sm font-bold text-[#1B897E]">
                      {item.step}
                    </span>
                    <CheckCircle2 className="h-4 w-4 text-[#8CB7AE]/60" aria-hidden="true" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="text-sm text-[#9BA3B0] leading-relaxed">{item.description}</p>
                </div>
              </FadeInView>
            ))}
          </div>
        </div>
      </section>

      {/* Closing CTA + Studio Location Block */}
      <section className="py-16 bg-[#0D1210]">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 space-y-12">
          <div className="surface-gloss rounded-[14px] p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EDB635]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                <span>CARSBERG · Mysuru</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Your vehicle deserves thoughtful care.
              </h2>
              <p className="text-sm sm:text-base text-[#9BA3B0] leading-relaxed">
                From detailing to a growing range of automotive solutions, CARSBERG is working
                towards making vehicle care more convenient, professional and customer-focused.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Button asChild variant="outline" size="lg">
                <Link to="/services">Explore Our Services</Link>
              </Button>
              <BookButton label="Book Your Next Visit" size="lg" />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-7 min-h-[320px] overflow-hidden rounded-[12px] border border-white/[0.1]">
              <iframe
                title="CARSBERG Srirampura Mysuru Studio Location"
                src={studioData.contact.mapEmbedUrl}
                className="h-full w-full min-h-[320px] border-0 grayscale contrast-125 opacity-90"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="lg:col-span-5 surface-gloss rounded-[12px] p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#8CB7AE]">Visit Our Studio</div>
                <h2 className="font-display text-2xl font-bold text-white">
                  Drop in for an inspection & honest estimate
                </h2>
                <p className="text-sm text-[#9BA3B0] leading-relaxed">
                  {studioData.contact.addressLine1}, {studioData.contact.addressLine2}
                </p>
                <div className="flex items-center gap-2 text-xs text-[#D1D5DB] pt-1">
                  <MapPin className="h-4 w-4 text-[#1B897E] shrink-0" aria-hidden="true" />
                  <span>{studioData.contact.landmark}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button asChild variant="default" className="flex-1">
                  <a
                    href={studioData.contact.directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    <span>Get Directions</span>
                  </a>
                </Button>
                <Button type="button" variant="outline" className="flex-1" onClick={openCallModal}>
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span>Call Studio</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
