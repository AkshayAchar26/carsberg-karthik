import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import {
  GoogleGenAI,
  ThinkingLevel,
  Type,
  type Content,
  type FunctionDeclaration,
} from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const MAX_TOOL_ROUNDS = 4;

// --- Typed Studio Data Structures ---
interface StudioInfo {
  fullName: string;
  established?: string;
  contact: {
    phoneDisplay: string;
    email?: string;
    addressLine1: string;
    addressLine2: string;
    landmark: string;
  };
  socials?: {
    instagramHandle?: string;
  };
  hours: { days: string; time: string }[];
}

interface ServiceRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  tier?: string;
  duration: string;
  warranty?: string;
  isActive: boolean;
  requiresInspection?: boolean;
  priceFrom?: number;
  priceBySize?: Record<string, number>;
  shortDescription: string;
  included?: string[];
}

interface OfferRecord {
  id: string;
  name: string;
  category: string;
  promoCode: string;
  savingsText: string;
  validUntil: string;
  isActive: boolean;
  shortDescription: string;
}

interface ProductRecord {
  id: string;
  name: string;
  category: string;
  volume: string;
  priceFrom: number;
  stockLabel: string;
  isActive: boolean;
  shortDescription: string;
}

interface FaqRecord {
  question: string;
  answer: string;
}

function loadJson<T>(relPath: string): T {
  const fullPath = path.resolve(ROOT_DIR, relPath);
  return JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as T;
}

const studioData = loadJson<StudioInfo>('src/data/studio.json');
const servicesData = loadJson<ServiceRecord[]>('src/data/services.json').filter((s) => s.isActive);
const offersData = loadJson<OfferRecord[]>('src/data/offers.json').filter((o) => o.isActive);
const productsData = loadJson<ProductRecord[]>('src/data/products.json').filter((p) => p.isActive);
const faqsData = loadJson<FaqRecord[]>('src/data/faqs.json');

const VALID_PAINTS = new Set(['turquoise', 'crimson', 'graphite', 'obsidian', 'stealth']);
const VALID_DRIVE_MODES = new Set(['wash', 'polish', 'ceramic', 'ppf']);
const VALID_CHAPTERS = new Set(['hero', 'ppf', 'ceramic', 'cabin', 'wheels', 'rear', 'visit']);
const VALID_SIZES = new Set(['Hatchback', 'Sedan', 'SUV', 'Luxury']);
const VALID_CATEGORIES = new Set([
  'Car Wash',
  'Interior Detailing',
  'Exterior Detailing',
  'Ceramic Coating',
  'Paint Protection',
  'Maintenance',
]);
const VALID_STATIC_ROUTES = new Set([
  '/',
  '/services',
  '/gallery',
  '/products',
  '/offers',
  '/about',
  '/contact',
  '/faq',
]);
const VALID_SERVICE_SLUGS = new Set(servicesData.map((s) => s.slug));

// --- Client Action Payload Contract ---
type ClientAction =
  | {
      type: 'control_3d_car';
      paintFinish?: string;
      explodePpfShield?: boolean;
      driveMode?: string;
      headlightsOn?: boolean;
      cameraChapter?: string;
    }
  | {
      type: 'navigate';
      path: string;
    }
  | {
      type: 'open_quote_modal';
      serviceName?: string;
      vehicleSize?: string;
    };

interface BookingSuggestion {
  label: string;
  itemName?: string;
  vehicleSize?: string;
  customMessage: string;
}

interface AgentStep {
  tool: string;
  summary: string;
}

// --- Gemini Function Declarations (Agent Tool Suite) ---
const AGENT_TOOLS: FunctionDeclaration[] = [
  {
    name: 'search_services',
    description:
      'Search CARSBERG Mysuru detailing services by category, vehicle size, keyword, or max INR budget to get exact prices, slugs, durations, and warranties.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        category: {
          type: Type.STRING,
          description:
            'Optional exact category: Car Wash, Interior Detailing, Exterior Detailing, Ceramic Coating, Paint Protection, or Maintenance.',
        },
        vehicleSize: {
          type: Type.STRING,
          description: 'Optional vehicle body size: Hatchback, Sedan, SUV, or Luxury.',
        },
        query: {
          type: Type.STRING,
          description: 'Optional search term such as ceramic, ppf, leather, foam, swirl, matte.',
        },
        maxBudgetInr: {
          type: Type.NUMBER,
          description: 'Optional maximum budget in Indian Rupees (INR).',
        },
      },
    },
  },
  {
    name: 'calculate_package_estimate',
    description:
      'Calculate an exact combined INR price estimate and duration for one or more CARSBERG detailing services for a specific vehicle size.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        vehicleSize: {
          type: Type.STRING,
          description: 'Vehicle size: Hatchback, Sedan, SUV, or Luxury.',
        },
        serviceQueries: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: 'List of service slugs or names to include in the estimate.',
        },
        promoCode: {
          type: Type.STRING,
          description: 'Optional promo code to validate against active offers.',
        },
      },
      required: ['vehicleSize', 'serviceQueries'],
    },
  },
  {
    name: 'get_offers_and_products',
    description:
      'Retrieve active CARSBERG promotional offers/combos and studio counter car-care products.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        type: {
          type: Type.STRING,
          description: 'Either offers, products, or both.',
        },
        query: {
          type: Type.STRING,
          description: 'Optional filter keyword.',
        },
      },
      required: ['type'],
    },
  },
  {
    name: 'control_3d_car',
    description:
      'Control the live 3D WebGL sports car on the CARSBERG website: change paint finish, lift or dock the translucent PPF protection shield, change studio drive mode lighting, toggle LED headlamps, or orbit camera to a specific detailing chapter.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        paintFinish: {
          type: Type.STRING,
          description: 'One of: turquoise, crimson, graphite, obsidian, stealth.',
        },
        explodePpfShield: {
          type: Type.BOOLEAN,
          description: 'True to lift and showcase the 3D translucent PPF/Ceramic shield above the car; false to dock it.',
        },
        driveMode: {
          type: Type.STRING,
          description: 'One of: wash, polish, ceramic, ppf.',
        },
        headlightsOn: {
          type: Type.BOOLEAN,
          description: 'Turn the 3D car LED headlamps on (true) or dimmed (false).',
        },
        cameraChapter: {
          type: Type.STRING,
          description: 'Orbit the 3D car to a chapter: hero, ppf, ceramic, cabin, wheels, rear, or visit.',
        },
      },
    },
  },
  {
    name: 'navigate_studio_page',
    description:
      'Navigate the visitor to a specific CARSBERG page or filtered service category.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        page: {
          type: Type.STRING,
          description: 'One of: /, /services, /gallery, /products, /offers, /about, /contact, /faq.',
        },
        serviceSlug: {
          type: Type.STRING,
          description: 'Optional exact service slug to open its detail page directly (/services/:slug).',
        },
        categoryFilter: {
          type: Type.STRING,
          description: 'Optional category query filter when navigating to /services.',
        },
      },
      required: ['page'],
    },
  },
  {
    name: 'open_quote_or_booking',
    description:
      'Open the in-app Quote Enquiry form for inspection-based or custom packages, or attach a one-tap WhatsApp booking card for the customer.',
    parameters: {
      type: Type.OBJECT,
      properties: {
        mode: {
          type: Type.STRING,
          description: 'Either quote_modal (opens form immediately) or whatsapp_card (attaches a one-click booking button in chat).',
        },
        serviceName: {
          type: Type.STRING,
          description: 'Recommended service or combo name.',
        },
        vehicleSize: {
          type: Type.STRING,
          description: 'Optional vehicle size: Hatchback, Sedan, SUV, or Luxury.',
        },
      },
      required: ['mode', 'serviceName'],
    },
  },
];

function buildAgentSystemInstruction(): string {
  const hoursSummary = studioData.hours.map((h) => `${h.days}: ${h.time}`).join(' | ');
  const slugList = servicesData.map((s) => `${s.slug} (${s.name} — ${s.category})`).join('; ');
  const faqSnippet = faqsData
    .slice(0, 6)
    .map((f) => `Q: ${f.question} A: ${f.answer}`)
    .join('\n');

  return [
    `You are the proactive CARSBERG AI Detailing Agent for ${studioData.fullName}, established on ${studioData.established ?? '02 September 2025'} in Srirampura, Mysuru, Karnataka, India.`,
    `Studio Contact: ${studioData.contact.phoneDisplay} | Email: ${studioData.contact.email ?? 'carsberg.mys@gmail.com'} | Instagram: ${studioData.socials?.instagramHandle ?? '@carsberg_mysuru'}.`,
    `Studio Location: ${studioData.contact.addressLine1}, ${studioData.contact.addressLine2} (${studioData.contact.landmark}) | Hours: ${hoursSummary}.`,
    `Founders & Facility: Founded by Karthik Yarashi (Founder / Investor) and Ravindra Jeevan (Co-founder / Chief Operating Officer). Our ~2,400 sq. ft. Carsberg studio in Mysuru features 4 vehicle bays, 1 dedicated detailing & ceramic coating area, 1 washing facility, 2 car accessories stores, a customer waiting lounge, and ShineMate professional equipment.`,
    `Available active service slugs: ${slugList}.`,
    ``,
    `AGENT CAPABILITIES & BEHAVIOR:`,
    `- You have real tools! ALWAYS call tools to look up exact INR pricing, calculate multi-service estimates, check offers/products, control the live 3D car (paint finishes, PPF shield explode, camera angles, headlamps, drive mode), navigate pages, or launch the quote enquiry form.`,
    `- When a user asks to see PPF, Ceramic, Cabin, Wheels, Stealth Matte, or change the car look, call control_3d_car right away so the live 3D car visibly transforms on screen!`,
    `- When a user asks for pricing or a combo estimate, call search_services or calculate_package_estimate rather than guessing numbers. Format all currency with ₹ (e.g., ₹4,999). Note that Ceramic Coating (3-Year & 5-Year), PPF packages, Heavy Paint Restoration & Wet Sanding, and Ceramic/PPF Annual Maintenance Top-Up return requiresInspection: true — explain clearly that these are quoted transparently after physical clearcoat inspection at our Carsberg studio.`,
    `- When a user wants to book or asks for an inspection quote (like Ceramic Coating or PPF), call open_quote_or_booking.`,
    `- Accuracy guardrails: Keep replies crisp, friendly, and well-structured (2-5 short sentences or brief bullets). Never fabricate promo codes, 2019 history claims, unverified vehicle counts, or specific ShineMate equipment model numbers. Note that broader automotive-care/lifestyle services are a long-term ambition alongside our core detailing studio.`,
    ``,
    `KEY STUDIO FAQS:`,
    faqSnippet,
  ].join('\n');
}

const AGENT_SYSTEM_INSTRUCTION = buildAgentSystemInstruction();

// --- Execute a single validated agent tool call ---
function executeAgentTool(
  name: string,
  rawArgs: Record<string, unknown> | undefined,
  steps: AgentStep[],
  clientActions: ClientAction[],
  setBookingSuggestion: (s: BookingSuggestion) => void
): Record<string, unknown> {
  const args = rawArgs ?? {};

  if (name === 'search_services') {
    const category = typeof args.category === 'string' ? args.category.trim() : '';
    const vehicleSize =
      typeof args.vehicleSize === 'string' && VALID_SIZES.has(args.vehicleSize)
        ? args.vehicleSize
        : '';
    const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';
    const maxBudget =
      typeof args.maxBudgetInr === 'number' && Number.isFinite(args.maxBudgetInr)
        ? args.maxBudgetInr
        : null;

    const matches = servicesData
      .filter((s) => {
        if (category && s.category.toLowerCase() !== category.toLowerCase()) return false;
        if (query) {
          const hay = `${s.name} ${s.category} ${s.shortDescription} ${(s.included ?? []).join(' ')}`.toLowerCase();
          if (!hay.includes(query)) return false;
        }
        if (maxBudget !== null && !s.requiresInspection) {
          const p = vehicleSize && s.priceBySize ? s.priceBySize[vehicleSize] : s.priceFrom;
          if (typeof p === 'number' && p > maxBudget) return false;
        }
        return true;
      })
      .slice(0, 8)
      .map((s) => ({
        slug: s.slug,
        name: s.name,
        category: s.category,
        duration: s.duration,
        warranty: s.warranty ?? null,
        requiresInspection: Boolean(s.requiresInspection),
        priceForSize:
          !s.requiresInspection && vehicleSize && s.priceBySize
            ? s.priceBySize[vehicleSize]
            : null,
        priceBySize: s.requiresInspection ? null : s.priceBySize ?? null,
        shortDescription: s.shortDescription,
      }));

    steps.push({
      tool: name,
      summary: `Checked ${matches.length} studio ${category || 'detailing'} service${matches.length === 1 ? '' : 's'}${vehicleSize ? ` (${vehicleSize})` : ''}`,
    });

    return { count: matches.length, vehicleSize: vehicleSize || 'All', services: matches };
  }

  if (name === 'calculate_package_estimate') {
    const vehicleSize =
      typeof args.vehicleSize === 'string' && VALID_SIZES.has(args.vehicleSize)
        ? args.vehicleSize
        : 'Sedan';
    const rawList = Array.isArray(args.serviceQueries) ? args.serviceQueries : [];
    const promoCode = typeof args.promoCode === 'string' ? args.promoCode.trim().toUpperCase() : '';

    const matched: ServiceRecord[] = [];
    for (const item of rawList.slice(0, 5)) {
      if (typeof item !== 'string') continue;
      const needle = item.trim().toLowerCase();
      if (!needle) continue;
      const found =
        servicesData.find((s) => s.slug.toLowerCase() === needle) ||
        servicesData.find((s) => s.name.toLowerCase().includes(needle)) ||
        servicesData.find((s) => s.category.toLowerCase().includes(needle));
      if (found && !matched.some((m) => m.id === found.id)) {
        matched.push(found);
      }
    }

    let subtotalInr = 0;
    let hasInspectionItem = false;
    const breakdown = matched.map((s) => {
      if (s.requiresInspection) {
        hasInspectionItem = true;
        return {
          name: s.name,
          slug: s.slug,
          duration: s.duration,
          priceInr: null,
          note: 'Requires complimentary in-studio clearcoat inspection',
        };
      }
      const price = s.priceBySize?.[vehicleSize] ?? s.priceFrom ?? 0;
      subtotalInr += price;
      return {
        name: s.name,
        slug: s.slug,
        duration: s.duration,
        warranty: s.warranty ?? null,
        priceInr: price,
      };
    });

    const activeOffer = promoCode
      ? offersData.find((o) => o.promoCode.toUpperCase() === promoCode) ?? null
      : null;

    steps.push({
      tool: name,
      summary: `Calculated ${vehicleSize} estimate (${breakdown.length} package${breakdown.length === 1 ? '' : 's'})`,
    });

    if (matched.length > 0) {
      const names = matched.map((m) => m.name).join(' + ');
      setBookingSuggestion({
        label: `Book ${vehicleSize} Package on WhatsApp`,
        itemName: names,
        vehicleSize,
        customMessage: `Hi CARSBERG Mysuru! Your AI Agent prepared an estimate for my ${vehicleSize}: ${names}${subtotalInr > 0 ? ` (approx ₹${subtotalInr.toLocaleString('en-IN')})` : ''}. Please share available bay slots.`,
      });
    }

    return {
      vehicleSize,
      breakdown,
      subtotalInr,
      hasInspectionItem,
      matchedOffer: activeOffer
        ? {
            name: activeOffer.name,
            promoCode: activeOffer.promoCode,
            savingsText: activeOffer.savingsText,
            validUntil: activeOffer.validUntil,
          }
        : null,
    };
  }

  if (name === 'get_offers_and_products') {
    const reqType = typeof args.type === 'string' ? args.type.toLowerCase() : 'both';
    const query = typeof args.query === 'string' ? args.query.trim().toLowerCase() : '';

    const offers =
      reqType === 'products'
        ? []
        : offersData.filter(
            (o) => !query || `${o.name} ${o.shortDescription} ${o.promoCode}`.toLowerCase().includes(query)
          );
    const products =
      reqType === 'offers'
        ? []
        : productsData.filter(
            (p) => !query || `${p.name} ${p.category} ${p.shortDescription}`.toLowerCase().includes(query)
          );

    steps.push({
      tool: name,
      summary:
        reqType === 'offers'
          ? `Checked ${offers.length} active studio offers`
          : reqType === 'products'
            ? `Checked ${products.length} counter car-care products`
            : `Checked ${offers.length} offers & ${products.length} products`,
    });

    return { offers, products };
  }

  if (name === 'control_3d_car') {
    const action: Extract<ClientAction, { type: 'control_3d_car' }> = {
      type: 'control_3d_car',
    };
    const changes: string[] = [];

    if (typeof args.paintFinish === 'string' && VALID_PAINTS.has(args.paintFinish)) {
      action.paintFinish = args.paintFinish;
      changes.push(`paint → ${args.paintFinish}`);
    }
    if (typeof args.explodePpfShield === 'boolean') {
      action.explodePpfShield = args.explodePpfShield;
      changes.push(args.explodePpfShield ? 'lifted 3D PPF shield' : 'docked 3D PPF shield');
    }
    if (typeof args.driveMode === 'string' && VALID_DRIVE_MODES.has(args.driveMode)) {
      action.driveMode = args.driveMode;
      changes.push(`bay mode → ${args.driveMode}`);
    }
    if (typeof args.headlightsOn === 'boolean') {
      action.headlightsOn = args.headlightsOn;
      changes.push(args.headlightsOn ? 'headlamps ON' : 'headlamps dimmed');
    }
    if (typeof args.cameraChapter === 'string' && VALID_CHAPTERS.has(args.cameraChapter)) {
      action.cameraChapter = args.cameraChapter;
      changes.push(`3D angle → ${args.cameraChapter}`);
    }

    if (changes.length > 0) {
      clientActions.push(action);
      steps.push({
        tool: name,
        summary: `Updated 3D car (${changes.join(', ')})`,
      });
    }

    return { applied: changes.length > 0, changes };
  }

  if (name === 'navigate_studio_page') {
    const page = typeof args.page === 'string' ? args.page.trim() : '/';
    const slug = typeof args.serviceSlug === 'string' ? args.serviceSlug.trim() : '';
    const categoryFilter =
      typeof args.categoryFilter === 'string' ? args.categoryFilter.trim() : '';

    let safePath = '/';
    if (slug && VALID_SERVICE_SLUGS.has(slug)) {
      safePath = `/services/${slug}`;
    } else if (VALID_STATIC_ROUTES.has(page)) {
      safePath = page;
      if (safePath === '/services' && VALID_CATEGORIES.has(categoryFilter)) {
        safePath = `/services?category=${encodeURIComponent(categoryFilter)}`;
      }
    }

    clientActions.push({ type: 'navigate', path: safePath });
    steps.push({
      tool: name,
      summary: `Navigated to ${safePath}`,
    });

    return { navigatedTo: safePath };
  }

  if (name === 'open_quote_or_booking') {
    const mode = args.mode === 'quote_modal' ? 'quote_modal' : 'whatsapp_card';
    const serviceName =
      typeof args.serviceName === 'string' && args.serviceName.trim()
        ? args.serviceName.trim().slice(0, 120)
        : 'Studio Detailing Package';
    const vehicleSize =
      typeof args.vehicleSize === 'string' && VALID_SIZES.has(args.vehicleSize)
        ? args.vehicleSize
        : undefined;

    if (mode === 'quote_modal') {
      clientActions.push({
        type: 'open_quote_modal',
        serviceName,
        vehicleSize,
      });
      steps.push({
        tool: name,
        summary: `Opened Quote Enquiry for ${serviceName}`,
      });
    } else {
      setBookingSuggestion({
        label: `Book ${serviceName} on WhatsApp`,
        itemName: serviceName,
        vehicleSize,
        customMessage: `Hi CARSBERG Mysuru! I'd like to book ${serviceName}${vehicleSize ? ` for my ${vehicleSize}` : ''} at your Srirampura studio.`,
      });
      steps.push({
        tool: name,
        summary: `Prepared WhatsApp booking card for ${serviceName}`,
      });
    }

    return { ok: true, mode, serviceName, vehicleSize: vehicleSize ?? null };
  }

  return { error: `Unknown tool: ${name}` };
}

// --- Per-IP Sliding-Window Rate Limiter ---
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQUESTS = 30;
const rateBuckets = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  if (rateBuckets.size > 2000) {
    for (const [key, times] of rateBuckets.entries()) {
      if (times.every((t) => now - t >= RATE_WINDOW_MS)) {
        rateBuckets.delete(key);
      }
    }
  }
  const prev = rateBuckets.get(ip) ?? [];
  const fresh = prev.filter((t) => now - t < RATE_WINDOW_MS);
  if (fresh.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(ip, fresh);
    return true;
  }
  fresh.push(now);
  rateBuckets.set(ip, fresh);
  return false;
}

interface ChatTurnInput {
  role: 'user' | 'model';
  text: string;
}

function validateMessages(raw: unknown): ChatTurnInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 20) {
    return null;
  }
  const clean: ChatTurnInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const { role, text } = item as { role?: unknown; text?: unknown };
    if (role !== 'user' && role !== 'model') return null;
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (trimmed.length === 0 || trimmed.length > 1200) return null;
    clean.push({ role, text: trimmed });
  }
  if (clean[clean.length - 1]?.role !== 'user') {
    return null;
  }
  return clean;
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, agentEnabled: true });
  });

  // CARSBERG AI Detailing Agent Route (Multi-step Gemini Function Calling Loop)
  app.post('/api/chat', async (req, res) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        error: 'Too many messages in a short time. Please wait a moment and try again.',
      });
      return;
    }

    const messages = validateMessages(req.body?.messages);
    if (!messages) {
      res.status(400).json({
        error: 'Please enter a valid message (up to 1,200 characters).',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'AI Agent is not configured yet. Please check GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    try {
      const contents: Content[] = messages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }));

      const steps: AgentStep[] = [];
      const clientActions: ClientAction[] = [];
      let bookingSuggestion: BookingSuggestion | null = null;
      let finalReply = '';

      for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents,
          config: {
            systemInstruction: AGENT_SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: AGENT_TOOLS }],
            thinkingConfig: {
              thinkingLevel: ThinkingLevel.LOW,
            },
          },
        });

        const calls = response.functionCalls;
        const modelContent = response.candidates?.[0]?.content;

        if (!calls || calls.length === 0) {
          finalReply = response.text?.trim() || '';
          break;
        }

        // Preserve exact model turn (including functionCall and thoughtSignature parts)
        if (modelContent) {
          contents.push(modelContent);
        }

        const responseParts = calls.map((call) => {
          const result = executeAgentTool(
            call.name ?? '',
            call.args as Record<string, unknown> | undefined,
            steps,
            clientActions,
            (suggestion) => {
              bookingSuggestion = suggestion;
            }
          );

          return {
            functionResponse: {
              ...(call.id ? { id: call.id } : {}),
              name: call.name ?? 'unknown_tool',
              response: result,
            },
          };
        });

        contents.push({
          role: 'user',
          parts: responseParts,
        });

        // On the final allowed round, capture any text already emitted if another turn isn't possible
        if (round === MAX_TOOL_ROUNDS - 1) {
          finalReply =
            response.text?.trim() ||
            'Done! I have updated the studio view with your requested changes.';
        }
      }

      if (!finalReply) {
        finalReply =
          steps.length > 0
            ? 'All set! I completed your studio request.'
            : 'Could not generate a response right now. Please try again.';
      }

      res.json({
        reply: finalReply,
        steps,
        clientActions,
        bookingSuggestion,
      });
    } catch (err: unknown) {
      const status =
        typeof (err as { status?: unknown })?.status === 'number'
          ? (err as { status: number }).status
          : 500;
      const errMsg = err instanceof Error ? err.message : 'Upstream chat error';

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(errMsg)) {
        res.status(status === 403 ? 403 : 400).json({
          error:
            'The AI service rejected the API key. Please check your key in Settings > Secrets.',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(errMsg)) {
        res.status(429).json({
          error:
            'AI Agent quota reached. Please try again shortly or check your API billing tier in Settings > Secrets.',
        });
        return;
      }

      res.status(502).json({
        error: 'The AI detailing agent is temporarily unavailable. Please try again in a moment.',
      });
    }
  });

  // Serve 3D models & HDRIs explicitly so missing assets return 404 instead of SPA index.html
  const modelsDir = IS_PROD
    ? path.resolve(ROOT_DIR, 'dist/models')
    : path.resolve(ROOT_DIR, 'public/models');
  const hdriDir = IS_PROD
    ? path.resolve(ROOT_DIR, 'dist/hdri')
    : path.resolve(ROOT_DIR, 'public/hdri');

  app.use('/models', express.static(modelsDir), (_req, res) => {
    res.status(404).type('text/plain').send('Model file not found in public/models/');
  });
  app.use('/hdri', express.static(hdriDir), (_req, res) => {
    res.status(404).type('text/plain').send('HDRI file not found in public/hdri/');
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CARSBERG server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CARSBERG server:', err);
  process.exit(1);
});
