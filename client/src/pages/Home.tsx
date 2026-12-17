import { Photo } from "@/components/Photo";
/**
 * TechBridge Collective — Home / Landing Page
 * FULLY INTERACTIVE — every card, tile, and button does something meaningful
 *
 * Pillar cards: click to expand details
 * Story cards: click to expand full scenario
 * H.K. preview buttons: open the real H.K. chat bubble
 * Value cards: click to expand quote
 * Hub cards: click entire card to open map
 * Stat cards: click to navigate to dashboard
 * SPAN sections: accordion expand/collapse
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { Link, useLocation } from "wouter";
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion";
import { tbSoundEngine } from "../lib/TBSoundEngine";
import Footer from "../components/Footer";
import BridgeSVG from "../components/BridgeSVG";

const CDN = {
  bridgeHero: "/images/techbridge/bridge-hero-3L5v75UNyLV5wZc3BXy2gE.webp",
  communityHub: "/images/techbridge/community-hub-Q9JLQXRqmAttfmjNjBXFon.webp",
  hkAvatar: "/images/hk/HK_avatar_1024.jpg",
  horaceKing:
    "/images/techbridge/horace-king-tribute-WrUcXchvoiExwCufr5cq2T.webp",
  spanJourney: "/images/techbridge/span-journey-fgm8ge9JC6YczpG5dzHFSm.webp",
  navigatorHelping:
    "/images/techbridge/community-navigator-J3QgpVMcvM5w7siVQDejbC.webp",
  communityGathering:
    "/images/techbridge/community-gathering-7tsUyPrugQMATVzsJ7YZx2.webp",
  handsGuiding:
    "/images/techbridge/navigator-session-7Fy7vkxQXuw2y8AmS6RLxZ.webp",
  hubExterior: "/images/techbridge/hub-exterior-Dp9FtPxyv99F7AzXgr44Ue.webp",
  successMoment:
    "/images/techbridge/success-moment-hm2uPdPFHXpkuohVUwwfqe.webp",
};

const HK_SYSTEM_BADGES = ["24/7", "NON-PII", "HUMAN-BACKED"];

/* ============================================
   UTILITY: Scroll-triggered reveal
   ============================================ */
function Reveal({
  children,
  delay = 0,
  direction = "up",
  className = "",
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: "up" | "left" | "right" | "scale";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.12 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);
  const variants: Record<string, any> = {
    up: { hidden: { y: 40, opacity: 0 }, visible: { y: 0, opacity: 1 } },
    left: { hidden: { x: -50, opacity: 0 }, visible: { x: 0, opacity: 1 } },
    right: { hidden: { x: 50, opacity: 0 }, visible: { x: 0, opacity: 1 } },
    scale: {
      hidden: { scale: 0.9, opacity: 0 },
      visible: { scale: 1, opacity: 1 },
    },
  };
  return (
    <motion.div
      ref={ref}
      className={className}
      initial="hidden"
      animate={visible ? "visible" : "hidden"}
      variants={variants[direction]}
      transition={{ duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ============================================
   ANIMATED COUNTER
   ============================================ */
function AnimatedCounter({
  target,
  suffix = "",
  prefix = "",
}: {
  target: number;
  suffix?: string;
  prefix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          setStarted(true);
          obs.disconnect();
        }
      },
      { threshold: 0.5 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [started]);
  useEffect(() => {
    if (!started) return;
    const duration = 2000;
    const startTime = Date.now();
    const tick = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [started, target]);
  return (
    <span ref={ref}>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ============================================
   HERO PARTICLE CANVAS
   ============================================ */
const PILLARS = [
  {
    num: "01",
    title: "Weekly Help Desk",
    desc: "Walk-in and scheduled 1:1 sessions with paid Digital Navigators. 4–8 hours per week at your community site.",
    quote: '"Consistency is the product." — SPAN §1.6',
    details: [
      "No appointments needed — walk in anytime during hub hours",
      "Paid Navigators ($20/hr) trained in the 7-step session protocol",
      "Covers: email, job apps, school portals, telehealth, housing forms",
      "Every session logged as TechMinutes® for impact measurement",
    ],
    link: "/get-help",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <circle cx="16" cy="10" r="5" stroke="currentColor" strokeWidth="2" />
        <path
          d="M6 28c0-5.5 4.5-10 10-10s10 4.5 10 10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    ),
    color: "gold" as const,
  },
  {
    num: "02",
    title: "H.K. Deterministic Triage",
    desc: "H.K. is TechBridge's male Help Desk Architect, inspired by Horace King. Deterministic guidance between visits.",
    quote:
      '"H.K. is not a chatbot. It is a deterministic triage state machine." — SPAN §6.2',
    details: [
      "Routes you to the right portal and walks through each step",
      "Never guesses, never asks for credentials or passwords",
      "Escalates to a human Navigator when needed",
      "Deterministic browser-based triage with TechBridge safety guardrails",
    ],
    link: "/get-help",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <path
          d="M4 22 Q16 8 28 22"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />
        <line
          x1="4"
          y1="22"
          x2="28"
          y2="22"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <line
          x1="16"
          y1="22"
          x2="16"
          y2="12"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <circle
          cx="16"
          cy="9"
          r="3"
          stroke="currentColor"
          strokeWidth="1.5"
          fill="none"
        />
      </svg>
    ),
    color: "teal" as const,
  },
  {
    num: "03",
    title: "TechMinutes® Reporting",
    desc: "Monthly non-PII impact reports: minutes served, issue categories, resolution rates.",
    quote:
      '"Every interaction becomes a TechMinute®. No unmeasured work." — SPAN §1.4',
    details: [
      "Proprietary measurement unit — no other program has this",
      "Data your funders actually want: categories, resolution rates, trends",
      "Zero PII collected — privacy by design",
      "Monthly reports auto-generated for each hub partner",
    ],
    link: "/impact",
    icon: (
      <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
        <rect
          x="4"
          y="4"
          width="24"
          height="24"
          rx="4"
          stroke="currentColor"
          strokeWidth="2"
          fill="none"
        />
        <line
          x1="10"
          y1="22"
          x2="10"
          y2="14"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="16"
          y1="22"
          x2="16"
          y2="10"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <line
          x1="22"
          y1="22"
          x2="22"
          y2="16"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
    ),
    color: "gold" as const,
  },
];

const HUBS = [
  {
    name: "Durham County Library",
    address: "Durham, NC",
    days: "Schedule TBD · 4–8 hrs/wk",
    status: "Pilot Target — Year 1",
    mapUrl: "https://maps.google.com/?q=Durham+County+Library+Durham+NC",
  },
  {
    name: "Raleigh Digital Impact Center",
    address: "Raleigh, NC",
    days: "Schedule TBD · 4–8 hrs/wk",
    status: "Pilot Target — Year 1",
    mapUrl:
      "https://maps.google.com/?q=Raleigh+Digital+Impact+Center+Raleigh+NC",
  },
];

const YEAR2_HUBS = [
  "Durham Housing Authority",
  "Raleigh Housing Authority",
  "El Centro Hispano",
];

const SPAN_SECTIONS = [
  {
    num: "1",
    name: "The Crossing",
    subtitle: "Identity & Values",
    focus: "Who we are, what we believe, and how we show up.",
    deep: [
      'Consistency over Novelty — "We show up. Every week."',
      'Human-First Technology — "H.K. triages; humans deliver."',
      'Measured Impact — "Every interaction becomes a TechMinute®."',
      'Low-Lift Partnerships — "Host provides space. TechBridge provides everything else."',
      'Paid Navigators — "No volunteers. Paid staff."',
      'Privacy by Design — "No PII. No credential access."',
    ],
    quote:
      '"Because the best technology doesn\'t matter if no one shows you how to use it." — §1.5',
  },
  {
    num: "2",
    name: "The Structure",
    subtitle: "The Three-Pillar Model",
    focus:
      "Weekly Help Desk + H.K. Deterministic Triage + TechMinutes® Reporting.",
    deep: [
      "Three pillars delivered at every hub",
      "Host provides: space, Wi-Fi, promotion",
      "TechBridge provides: Navigators, deterministic H.K. triage, reporting, all tech",
      "60-day launch timeline from agreement to first session",
      "Zero cost to the host site",
    ],
    quote:
      '"No other RDU program combines paid staff, consistent schedule, 24/7 triage, and proprietary measurement." — §9.6',
  },
  {
    num: "3",
    name: "The Load",
    subtitle: "Budget & Unit Economics",
    focus: "$250K total investment over 2 years.",
    deep: [
      "Year 1: 2 hubs, 4 Navigators, ~4,000 TechMinutes®",
      "Year 2: 4 hubs, ~6,000 TechMinutes®",
      "Cost per TechMinute: ~$31 (Y1) → ~$21 (Y2)",
      "Navigator compensation: $20/hr",
      "Budget split: 55% payroll, 45% operations",
    ],
    quote:
      '"Lean Mode is survivable. The first TechMinutes® report is the inflection." — §8.2',
  },
  {
    num: "4",
    name: "The Approach",
    subtitle: "Outreach & Partnerships",
    focus: "How we find and onboard community partners.",
    deep: [
      "Target: libraries, housing authorities, community centers",
      "Structured email sequences with specific subject lines",
      "Value proposition: zero-cost, fully-staffed digital help desk",
      "Decision-maker mapping at each organization",
      "Persistent but respectful, data-driven pitch",
    ],
    quote: '"First report = inflection. Host sees data → advocate." — §9.7',
  },
  {
    num: "5",
    name: "The Cables",
    subtitle: "Navigator Training",
    focus: "The 7-step session protocol and Navigator mindset.",
    deep: [
      "7-Step: Greet → Listen → Assess → Guide → Confirm → Log → Close",
      '"You are not tech support. You are a bridge."',
      "\"A school portal isn't a password reset — it's a parent reconnecting.\"",
      "Escalation: Crisis → 988 | Legal → NC Legal Aid | Medical → 911",
      "Credentials: Never touch. Walk them through it on their device.",
    ],
    quote:
      '"Comfortable doing this alone next time?" — the confirmation question',
  },
  {
    num: "6",
    name: "The Deck",
    subtitle: "Production Tech Stack",
    focus: "React + Vite with deterministic in-browser H.K. triage.",
    deep: [
      "Frontend: React + Vite",
      "H.K.: deterministic browser triage with tested safety routes",
      "No chat text sent to an external language-model endpoint",
      "TechMinutes® reporting designed around non-PII metrics",
      "Human Navigator escalation remains the final safety net",
    ],
    quote:
      '"H.K. is not a chatbot. It is a deterministic triage state machine." — §6.2',
  },
  {
    num: "7",
    name: "The Abutments",
    subtitle: "Funding & Growth",
    focus: "Grant targets from NTIA, DOL, Cisco, Google.org.",
    deep: [
      "NTIA Digital Equity: $500K–$3M+ (HIGH)",
      "DOL WORC: $500K–$2.5M (HIGH)",
      "Cisco Impact: $250K–$1M+ (HIGH)",
      "Google.org: $100K–$1.5M (HIGH)",
      "NC IDEA: $50K–$150K (HIGH)",
    ],
    quote:
      '"The first TechMinutes® report is the inflection." — data unlocks funding',
  },
  {
    num: "8",
    name: "The Foundation",
    subtitle: "Risk Management",
    focus: "What-if scenarios, lean mode, contingency planning.",
    deep: [
      "Hub drops out? → Redirect Navigator hours",
      "Funding stalls? → Lean Mode: 2 Navigators, 1 hub",
      "H.K. goes down? → Paper protocols",
      "Navigator leaves? → Cross-training, no single point of failure",
    ],
    quote: '"Lean Mode is survivable." — §8.2',
  },
  {
    num: "9",
    name: "The Elevation",
    subtitle: "Market & Impact",
    focus: "1.2M NC residents lack digital access.",
    deep: [
      "TAM: 225,000 — Wake + Durham adults lacking digital skills",
      "SAM: 90,000 — likely to seek help at a community location",
      "SOM: 3,200 — two-year pilot capacity across 4 hubs",
      "Four domains: Education, Workforce, Health, Housing",
      "TechMinutes®: proprietary measurement — no other program has this",
    ],
    quote:
      '"No other RDU program combines paid staff, consistent schedule, 24/7 triage, and proprietary measurement." — §9.6',
  },
];

const STORIES = [
  {
    name: "Maria",
    domain: "Education",
    time: "18 min",
    issue:
      "School portal password reset, bookmark setup, physical backup card created.",
    fullStory:
      "Maria came in unable to check her child's grades. The Navigator walked her through resetting her school portal password, bookmarked the site on her phone, and created a physical backup card with her login info. She left confident she could do it herself next time.",
    outcome: "Resolved",
    emoji: "📚",
  },
  {
    name: "James",
    domain: "Workforce",
    time: "35 min",
    issue:
      "VA job application: account creation, draft-save strategy, DD-214 upload.",
    fullStory:
      "James, a veteran, needed help applying for a VA job. The Navigator helped him create an account, showed him how to draft-save his application, upload his DD-214, and referred him to NCWorks for additional support. A follow-up session was scheduled to complete the application.",
    outcome: "Partial — follow-up scheduled",
    emoji: "💼",
  },
  {
    name: "Dorothy",
    domain: "Health",
    time: "40 min",
    issue:
      "Apple ID reset, health portal app install, first telehealth appointment booked.",
    fullStory:
      "Dorothy needed to set up telehealth. The Navigator helped reset her Apple ID, installed the health portal app, created her account, and booked her first telehealth appointment. 40 minutes that changed her access to healthcare.",
    outcome: "Resolved",
    emoji: "🏥",
  },
  {
    name: "Carlos",
    domain: "Housing",
    time: "22 min",
    issue:
      "Phone document scanner setup, housing application upload, screenshot confirmation.",
    fullStory:
      "Carlos needed to upload documents for a housing application. The Navigator set up a document scanner on his phone, helped him upload the documents, and took a screenshot of the confirmation page as proof of submission.",
    outcome: "Resolved",
    emoji: "🏠",
  },
  {
    name: "Keisha",
    domain: "Education",
    time: "45 min",
    issue: "FAFSA: Parent FSA ID creation, guided through each section.",
    fullStory:
      "Keisha's parent needed help with FAFSA. The Navigator created a Parent FSA ID, guided them through every section without entering any data themselves, and scheduled a check-in to ensure the application was submitted successfully.",
    outcome: "Resolved",
    emoji: "🎓",
  },
];

const CORE_VALUES = [
  {
    title: "Consistency over Novelty",
    desc: "We show up. Every week. Same time, same place.",
    expanded:
      "Consistency is the product. Communities trust what they can count on. We don't chase trends — we build habits.",
    icon: "🔄",
  },
  {
    title: "Human-First Technology",
    desc: "H.K. triages; humans deliver.",
    expanded:
      "Tech extends reach, never replaces relationships. The Navigator is the bridge — H.K. is the cable that holds it together between visits.",
    icon: "🤝",
  },
  {
    title: "Measured Impact",
    desc: "Every interaction becomes a TechMinute®.",
    expanded:
      "No unmeasured work. TechMinutes® give funders the data they need and communities the proof they deserve.",
    icon: "📊",
  },
  {
    title: "Low-Lift Partnerships",
    desc: "Host provides space. TechBridge provides everything else.",
    expanded:
      "Zero cost to the host. We bring trained staff, technology, reporting, and infrastructure. You bring the community.",
    icon: "🏢",
  },
  {
    title: "Paid Navigators",
    desc: "No volunteers. Paid staff show up, stay trained, don't churn.",
    expanded:
      "$20/hr ensures quality, retention, and professionalism. Volunteers burn out. Paid staff build careers.",
    icon: "💰",
  },
  {
    title: "Privacy by Design",
    desc: "No PII. No credential access. We guide; we don't control.",
    expanded:
      "We never touch their device unsupervised. We never ask for passwords. We walk them through it — on their screen, at their pace.",
    icon: "🔒",
  },
];

/* ============================================
   MAIN HOME COMPONENT
   ============================================ */
export default function Home() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 150]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const [expandedSpan, setExpandedSpan] = useState<string | null>(null);
  const [expandedPillar, setExpandedPillar] = useState<number | null>(null);
  const [expandedStory, setExpandedStory] = useState<number | null>(null);
  const [expandedValue, setExpandedValue] = useState<number | null>(null);
  const [, navigate] = useLocation();

  // Scroll progress for the bridge-building illustration, scoped to its
  // own section (same scrollTop/docHeight-style calculation as
  // BridgeProgressBar, adapted to a single section's viewport travel).
  const bridgeSectionRef = useRef<HTMLDivElement>(null);
  const [bridgeProgress, setBridgeProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = bridgeSectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const total = rect.height + vh;
      const traveled = vh - rect.top;
      const pct = total > 0 ? Math.max(0, Math.min(1, traveled / total)) : 0;
      setBridgeProgress(pct);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const initSound = useCallback(() => {
    tbSoundEngine.init();
  }, []);

  // Function to open H.K. chat bubble
  const openHKChat = useCallback(() => {
    // Find and click the H.K. chat bubble button
    const hkButton = document.querySelector(
      'button[data-hk-launcher="true"]'
    ) as HTMLButtonElement;
    if (hkButton) {
      hkButton.click();
      tbSoundEngine.play("nav_click");
    }
  }, []);

  return (
    <div onClick={initSound} style={{ background: "var(--tb-forest)" }}>
      {/* ============================================
          HERO
          ============================================ */}
      <section
        data-editorial-hero
        ref={heroRef}
        className="overture relative min-h-[calc(100vh-4rem)] flex items-center overflow-hidden"
      >
        <div className="illumination" aria-hidden="true">
          <img
            alt=""
            fetchPriority="high"
            sizes="100vw"
            src={import.meta.env.BASE_URL + "studio/bridge.webp"}
            srcSet={
              import.meta.env.BASE_URL +
              "studio/bridge.webp 1672w, " +
              import.meta.env.BASE_URL +
              "studio/bridge-uhd.webp 3840w"
            }
          />
          <svg
            viewBox="0 0 1600 300"
            preserveAspectRatio="none"
            fill="none"
            stroke="#ffda8c"
          >
            <path opacity=".56" d="M-30 220C520 465 974 -58 1630 240" />
            <path opacity=".32" d="M-30 229C500 451 983 -88 1630 239" />
            <path opacity=".23" d="M-30 234C510 414 1004 -147 1630 238" />
            <path opacity=".19" d="M-30 226C510 493 960 25 1630 238" />
          </svg>
          <span>A navigator at work · Concept art</span>
        </div>
        <motion.div className="bridge-study" style={{ y: heroY }}>
          <Photo name="viaduct" mode="backdrop" />
        </motion.div>
        <motion.div
          className="lead-text container relative z-10 py-24"
          style={{ opacity: heroOpacity }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="holo-badge inline-block mb-6 text-xs font-mono tracking-widest uppercase"
              style={{ color: "var(--tb-teal)" }}
            >
              TechBridge Collective
            </div>
            <h1
              className="font-display text-4xl sm:text-5xl md:text-7xl font-bold leading-[1.1] max-w-4xl"
              style={{ color: "var(--tb-cream)" }}
            >
              Your hands.
              <br />
              <em>Your keyboard.</em>
            </h1>
            <p
              className="text-base md:text-lg mt-6 max-w-2xl leading-relaxed"
              style={{ color: "rgba(253, 248, 240, 0.95)" }}
            >
              A job application stalls at the upload button. A neighbor pulls up
              a chair. In the proposed TechBridge pilot, you keep the keyboard
              while a Digital Navigator talks you through the next step.
            </p>
          </motion.div>

          <motion.div
            className="flex flex-wrap gap-4 mt-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
          >
            <Link href="/get-help">
              <span
                className="tb-btn tb-btn-primary cursor-pointer"
                onClick={() => tbSoundEngine.play("nav_click")}
              >
                Get Help Now
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M5 12h14m-7-7l7 7-7 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
            <Link href="/host-a-hub">
              <span
                className="tb-btn tb-btn-secondary cursor-pointer"
                onClick={() => tbSoundEngine.play("nav_click")}
              >
                Host a Hub
              </span>
            </Link>
            <Link href="/about">
              <span
                className="tb-btn tb-btn-ghost cursor-pointer"
                onClick={() => tbSoundEngine.play("nav_click")}
              >
                Our Story
              </span>
            </Link>
          </motion.div>

          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
          >
            <p
              className="text-xs font-mono"
              style={{ color: "rgba(0, 212, 170, 0.4)" }}
            >
              Scroll to explore
            </p>
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path
                  d="M12 5v14m-7-7l7 7 7-7"
                  stroke="rgba(0, 212, 170, 0.4)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </motion.div>
          </motion.div>
        </motion.div>
      </section>
      <nav className="thread" aria-label="Choose your path">
        <div className="thread-head">
          <p>Choose your path</p>
          <a href="https://heruahmose.github.io/trai-portfolio/studio/index.html#bridge">
            Studio artwork ↗
          </a>
        </div>
        <div className="thread-cut">
          <a
            className="thread-link"
            href={import.meta.env.BASE_URL + "get-help"}
          >
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "studio/bridge.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "studio/bridge.webp 1672w, " +
                import.meta.env.BASE_URL +
                "studio/bridge-uhd.webp 3840w"
              }
            />
            <span>
              <small>For residents</small>
              <strong>Find support</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a
            className="thread-link"
            href={import.meta.env.BASE_URL + "host-a-hub"}
          >
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "photography/study-960.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "photography/study-960.webp 960w, " +
                import.meta.env.BASE_URL +
                "photography/study-3840.webp 3840w"
              }
            />
            <span>
              <small>For hosts</small>
              <strong>Offer a space</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
          <a className="thread-link" href={import.meta.env.BASE_URL + "impact"}>
            <img
              alt=""
              loading="lazy"
              sizes="(max-width:900px) 100vw, 52vw"
              src={import.meta.env.BASE_URL + "photography/stacks-960.webp"}
              srcSet={
                import.meta.env.BASE_URL +
                "photography/stacks-960.webp 960w, " +
                import.meta.env.BASE_URL +
                "photography/stacks-3840.webp 3840w"
              }
            />
            <span>
              <small>For partners</small>
              <strong>What counts?</strong>
              <i aria-hidden="true">⟶</i>
            </span>
          </a>
        </div>
      </nav>

      {/* ============================================
          DIGITAL DIVIDE STATS
          ============================================ */}
      <section
        className="py-20 md:py-28 relative overflow-hidden"
        style={{ background: "var(--tb-forest)" }}
      >
        <div
          className="section-divider-glow"
          style={{ position: "absolute", top: 0 }}
        />
        <div className="container relative z-10">
          <Reveal>
            <div className="max-w-4xl mx-auto text-center">
              <p className="text-sm font-mono tracking-widest uppercase mb-6 text-glow-teal">
                The Digital Divide
              </p>
              <h2
                className="font-display text-4xl md:text-6xl font-bold mb-6"
                style={{ color: "var(--tb-cream)" }}
              >
                <span className="stat-number" style={{ fontSize: "inherit" }}>
                  <AnimatedCounter target={1200000} />
                </span>{" "}
                <span className="text-glow-gold">North Carolinians</span>
              </h2>
              <p
                className="text-xl md:text-2xl font-display mb-8"
                style={{ color: "rgba(253, 248, 240, 0.8)" }}
              >
                lack adequate digital access.
              </p>
              <p
                className="text-base leading-relaxed max-w-2xl mx-auto"
                style={{ color: "rgba(253, 248, 240, 0.5)" }}
              >
                That's parents who can't access their child's school portal.
                Veterans who can't complete a job application. Seniors who can't
                set up telehealth.
              </p>
              <p
                className="text-xs font-mono mt-6"
                style={{ color: "rgba(0, 212, 170, 0.3)" }}
              >
                Source: SPAN Document §9.1 — Market Analysis
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================
          BRIDGE BUILDING — Scroll-linked SVG illustration
          ============================================ */}
      <section
        ref={bridgeSectionRef}
        className="py-16 md:py-20 relative overflow-hidden"
        style={{ background: "var(--tb-forest)" }}
      >
        <div className="container relative z-10">
          <div className="max-w-4xl mx-auto">
            <BridgeSVG progress={bridgeProgress} />
          </div>
        </div>
      </section>

      {/* ============================================
          THREE PILLARS — CLICKABLE EXPAND
          ============================================ */}
      <section
        className="py-24 md:py-32 relative"
        style={{ background: "var(--tb-forest-mid)" }}
      >
        <div className="container relative z-10">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                The Model
              </p>
              <h2
                className="font-display text-3xl md:text-5xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                Three pillars.{" "}
                <span className="text-glow-gold">One bridge.</span>
              </h2>
              <p
                className="text-base mt-4 max-w-2xl mx-auto"
                style={{ color: "rgba(253, 248, 240, 0.5)" }}
              >
                Click any pillar to learn more.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {PILLARS.map((pillar, i) => {
              const isExpanded = expandedPillar === i;
              return (
                <Reveal key={pillar.num} delay={i * 0.12}>
                  <motion.div
                    className="glass-card p-8 cursor-pointer relative overflow-hidden"
                    style={{
                      borderColor: isExpanded
                        ? pillar.color === "teal"
                          ? "rgb(147, 229, 200)"
                          : "rgba(232, 185, 49, 0.5)"
                        : undefined,
                      boxShadow: isExpanded
                        ? pillar.color === "teal"
                          ? "var(--glow-teal)"
                          : "var(--glow-gold)"
                        : undefined,
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setExpandedPillar(isExpanded ? null : i);
                      tbSoundEngine.play(
                        isExpanded ? "story_close" : "story_reveal"
                      );
                    }}
                  >
                    {/* Large faded number */}
                    <div
                      className="font-display text-8xl font-bold absolute -top-2 -right-2 select-none pointer-events-none"
                      style={{
                        color:
                          pillar.color === "teal"
                            ? "var(--tb-teal)"
                            : "var(--tb-gold)",
                        opacity: 0.06,
                      }}
                    >
                      {pillar.num}
                    </div>

                    {/* Icon */}
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center mb-6 relative z-10 transition-all duration-400"
                      style={{
                        background:
                          pillar.color === "teal"
                            ? "rgba(0, 212, 170, 0.1)"
                            : "rgba(232, 185, 49, 0.1)",
                        color:
                          pillar.color === "teal"
                            ? "var(--tb-teal)"
                            : "var(--tb-gold)",
                        border: `1px solid ${pillar.color === "teal" ? "rgba(0, 212, 170, 0.2)" : "rgba(232, 185, 49, 0.2)"}`,
                        boxShadow: isExpanded
                          ? pillar.color === "teal"
                            ? "var(--glow-teal)"
                            : "var(--glow-gold)"
                          : "none",
                      }}
                    >
                      {pillar.icon}
                    </div>

                    <h3
                      className={`font-display text-xl font-bold mb-3 relative z-10 ${pillar.color === "teal" ? "text-glow-teal" : "text-glow-gold"}`}
                    >
                      {pillar.title}
                    </h3>
                    <p
                      className="text-sm leading-relaxed mb-3 relative z-10"
                      style={{ color: "rgba(253, 248, 240, 0.6)" }}
                    >
                      {pillar.desc}
                    </p>

                    {/* Expand indicator */}
                    <div
                      className="flex items-center gap-2 text-xs font-mono relative z-10 mt-2"
                      style={{
                        color:
                          pillar.color === "teal"
                            ? "rgb(147, 229, 200)"
                            : "rgba(232, 185, 49, 0.5)",
                      }}
                    >
                      <motion.svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <path
                          d="M6 9l6 6 6-6"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </motion.svg>
                      {isExpanded ? "Click to collapse" : "Click to expand"}
                    </div>

                    {/* Expanded content */}
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{
                            duration: 0.4,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <div
                            className="mt-4 pt-4 relative z-10"
                            style={{
                              borderTop: `1px solid ${pillar.color === "teal" ? "rgba(0, 212, 170, 0.2)" : "rgba(232, 185, 49, 0.2)"}`,
                            }}
                          >
                            <ul className="space-y-2 mb-4">
                              {pillar.details.map((detail, j) => (
                                <motion.li
                                  key={j}
                                  className="text-sm flex items-start gap-2"
                                  style={{ color: "rgba(253, 248, 240, 0.95)" }}
                                  initial={{ opacity: 0, x: -10 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  transition={{ delay: j * 0.08 }}
                                >
                                  <span
                                    className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                                    style={{
                                      background:
                                        pillar.color === "teal"
                                          ? "var(--tb-teal)"
                                          : "var(--tb-gold)",
                                      boxShadow: `0 0 6px ${pillar.color === "teal" ? "rgb(147, 229, 200)" : "rgba(232, 185, 49, 0.5)"}`,
                                    }}
                                  />
                                  <span>{detail}</span>
                                </motion.li>
                              ))}
                            </ul>
                            <p
                              className="text-xs italic mb-3"
                              style={{
                                color:
                                  pillar.color === "teal"
                                    ? "rgb(147, 229, 200)"
                                    : "rgba(232, 185, 49, 0.5)",
                              }}
                            >
                              {pillar.quote}
                            </p>
                            <Link href={pillar.link}>
                              <span
                                className="inline-flex items-center gap-2 text-sm font-display font-bold cursor-pointer transition-all hover:gap-3"
                                style={{
                                  color:
                                    pillar.color === "teal"
                                      ? "var(--tb-teal)"
                                      : "var(--tb-gold)",
                                }}
                                onClick={e => {
                                  e.stopPropagation();
                                  tbSoundEngine.play("nav_click");
                                }}
                              >
                                Learn more
                                <svg
                                  width="14"
                                  height="14"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                >
                                  <path
                                    d="M5 12h14m-7-7l7 7-7 7"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                  />
                                </svg>
                              </span>
                            </Link>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          NAVIGATOR MINDSET — Full-width Photo
          ============================================ */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={CDN.navigatorHelping}
            alt="Digital Navigator helping community member"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to right, rgba(10, 31, 20, 0.92), rgba(10, 31, 20, 0.6))",
            }}
          />
        </div>
        <div className="container relative z-10">
          <Reveal direction="left">
            <div className="max-w-xl">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                The Navigator Mindset
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-bold mb-6"
                style={{ color: "var(--tb-cream)" }}
              >
                "You are not tech support.{" "}
                <span className="text-glow-gold">You are a bridge.</span>"
              </h2>
              <p
                className="text-base mb-4 leading-relaxed"
                style={{ color: "rgba(253, 248, 240, 0.8)" }}
              >
                A school portal isn't a password reset — it's a parent
                reconnecting with their child's education. A job application
                isn't a form — it's a veteran rebuilding their career.
              </p>
              <p
                className="text-sm italic"
                style={{ color: "rgb(147, 229, 200)" }}
              >
                — SPAN Document §5.1: Navigator Training
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================
          CORE VALUES — CLICKABLE EXPAND
          ============================================ */}
      <section
        className="py-24 md:py-32"
        style={{ background: "var(--tb-forest)" }}
      >
        <div className="container">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                Our DNA
              </p>
              <h2
                className="font-display text-3xl md:text-5xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                Six values.{" "}
                <span className="text-glow-gold">Non-negotiable.</span>
              </h2>
              <p
                className="text-sm mt-3"
                style={{ color: "rgba(253, 248, 240, 0.4)" }}
              >
                Click any value to learn more.
              </p>
            </div>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
            {CORE_VALUES.map((val, i) => {
              const isExpanded = expandedValue === i;
              return (
                <Reveal key={val.title} delay={i * 0.08}>
                  <motion.div
                    className="glass-card p-6 cursor-pointer h-full"
                    style={{
                      borderColor: isExpanded
                        ? "rgba(232, 185, 49, 0.4)"
                        : undefined,
                      boxShadow: isExpanded ? "var(--glow-gold)" : undefined,
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setExpandedValue(isExpanded ? null : i);
                      tbSoundEngine.play(
                        isExpanded ? "story_close" : "story_reveal"
                      );
                    }}
                  >
                    <div className="flex items-center gap-3 mb-3 relative z-10">
                      <span className="text-2xl">{val.icon}</span>
                      <h3 className="font-display text-base font-bold text-glow-gold">
                        {val.title}
                      </h3>
                    </div>
                    <p
                      className="text-sm leading-relaxed italic relative z-10"
                      style={{ color: "rgba(253, 248, 240, 0.6)" }}
                    >
                      "{val.desc}"
                    </p>
                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p
                            className="text-sm mt-4 pt-4 leading-relaxed relative z-10"
                            style={{
                              color: "rgba(253, 248, 240, 0.8)",
                              borderTop: "1px solid rgba(232, 185, 49, 0.15)",
                            }}
                          >
                            {val.expanded}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          HUB SCHEDULE — CLICKABLE CARDS
          ============================================ */}
      <section
        className="py-24 md:py-32"
        style={{ background: "var(--tb-forest-mid)" }}
      >
        <div className="container">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                Hub Network
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                Where we're <span className="text-glow-gold">building</span>
              </h2>
              <p
                className="text-sm mt-3"
                style={{ color: "rgba(253, 248, 240, 0.4)" }}
              >
                Click a hub to view on Google Maps.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {HUBS.map((hub, i) => (
              <Reveal key={hub.name} delay={i * 0.15}>
                <a
                  href={hub.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block"
                >
                  <motion.div
                    className="glass-card overflow-hidden group cursor-pointer"
                    whileHover={{
                      scale: 1.02,
                      borderColor: "rgba(0, 212, 170, 0.4)",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => tbSoundEngine.play("nav_click")}
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img
                        src={i === 0 ? CDN.hubExterior : CDN.communityGathering}
                        alt={hub.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            "linear-gradient(to bottom, transparent, rgba(10, 31, 20, 0.8))",
                        }}
                      />
                      <div
                        className="absolute top-3 right-3 px-3 py-1 rounded-lg text-xs font-mono flex items-center gap-2"
                        style={{
                          background: "rgba(10, 31, 20, 0.8)",
                          color: "var(--tb-teal)",
                          border: "1px solid rgba(0, 212, 170, 0.3)",
                        }}
                      >
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                        >
                          <path
                            d="M5 12h14m-7-7l7 7-7 7"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Open in Maps
                      </div>
                    </div>
                    <div className="p-6 relative z-10">
                      <div className="flex items-center gap-2 mb-3">
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{
                            background: "var(--tb-teal)",
                            boxShadow: "var(--glow-teal)",
                            animation: "tealPulse 2s ease-in-out infinite",
                          }}
                        />
                        <span className="text-xs font-mono uppercase tracking-wider text-glow-teal">
                          {hub.status}
                        </span>
                      </div>
                      <h3
                        className="font-display text-lg font-bold mb-2"
                        style={{ color: "var(--tb-cream)" }}
                      >
                        {hub.name}
                      </h3>
                      <p
                        className="text-sm mb-1"
                        style={{ color: "rgba(253, 248, 240, 0.5)" }}
                      >
                        {hub.address}
                      </p>
                      <p
                        className="text-sm font-mono"
                        style={{ color: "var(--tb-sage)" }}
                      >
                        {hub.days}
                      </p>
                    </div>
                  </motion.div>
                </a>
              </Reveal>
            ))}
          </div>

          <Reveal>
            <div className="max-w-4xl mx-auto mt-12">
              <div className="glass-card p-6">
                <p className="text-sm font-mono tracking-widest uppercase mb-3 text-glow-teal relative z-10">
                  Year 2 Expansion Targets
                </p>
                <div className="flex flex-wrap gap-3 relative z-10">
                  {YEAR2_HUBS.map(h => (
                    <motion.span
                      key={h}
                      className="px-4 py-2 rounded-lg text-sm font-mono cursor-default"
                      style={{
                        background: "rgba(0, 212, 170, 0.08)",
                        color: "var(--tb-teal)",
                        border: "1px solid rgba(0, 212, 170, 0.2)",
                      }}
                      whileHover={{
                        scale: 1.05,
                        borderColor: "rgb(147, 229, 200)",
                        boxShadow: "0 0 15px rgba(0, 212, 170, 0.2)",
                      }}
                    >
                      {h}
                    </motion.span>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================
          H.K. TRIAGE PREVIEW — Quick-starts open real chat
          ============================================ */}
      <section
        className="py-24 md:py-32"
        style={{ background: "var(--tb-forest)" }}
      >
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12 items-center max-w-5xl mx-auto">
            <Reveal direction="left">
              <div>
                <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                  Meet H.K.
                </p>
                <h2
                  className="font-display text-3xl md:text-4xl font-bold mb-6"
                  style={{ color: "var(--tb-cream)" }}
                >
                  Your <span className="text-glow-gold">24/7</span> bridge
                  between visits
                </h2>
                <p
                  className="text-base mb-4 leading-relaxed"
                  style={{ color: "rgba(253, 248, 240, 0.95)" }}
                >
                  H.K. is TechBridge's male Help Desk Architect, inspired by the
                  bridge-building legacy of{" "}
                  <strong className="text-glow-gold">Horace King</strong>. It is
                  a product persona, not an impersonation of the historical
                  Horace King.
                </p>
                <p
                  className="text-base mb-6 leading-relaxed"
                  style={{ color: "rgba(253, 248, 240, 0.5)" }}
                >
                  H.K. follows a bounded triage flow: stabilize risk, classify
                  the issue, recommend a safe next step, and escalate to a human
                  Navigator when the issue needs a person.
                </p>
                <div className="glass-card p-4 mb-6">
                  <p
                    className="text-sm italic relative z-10"
                    style={{ color: "rgba(253, 248, 240, 0.6)" }}
                  >
                    "H.K. uses deterministic triage to classify, stabilize,
                    guide, and escalate without sending chat text to an external
                    language-model endpoint."
                  </p>
                  <p
                    className="text-xs font-mono mt-2 relative z-10"
                    style={{ color: "rgba(0, 212, 170, 0.4)" }}
                  >
                    {"—"} SPAN §6.2
                  </p>
                </div>
                <div className="flex flex-wrap gap-3">
                  {[
                    "Step-by-step guidance",
                    "Portal navigation",
                    "Smart escalation",
                    "24/7 availability",
                  ].map(feat => (
                    <span
                      key={feat}
                      className="holo-badge"
                      style={{ color: "var(--tb-teal)" }}
                    >
                      {feat}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal direction="right">
              <div className="relative">
                <div
                  className="glass-card overflow-hidden"
                  style={{
                    boxShadow:
                      "var(--glow-gold), 0 20px 60px rgba(0, 0, 0, 0.4)",
                    animation: "glowPulse 4s ease-in-out infinite",
                  }}
                >
                  <div
                    className="relative z-10 overflow-hidden px-5 py-6"
                    style={{
                      background:
                        "linear-gradient(125deg, rgba(0, 212, 170, 0.08), rgba(232, 185, 49, 0.08))",
                      borderBottom: "1px solid rgba(232, 185, 49, 0.2)",
                    }}
                  >
                    <div className="flex items-center gap-5">
                      <div className="relative h-24 w-24 shrink-0">
                        <motion.div
                          aria-hidden="true"
                          className="absolute -inset-2 rounded-full"
                          style={{
                            background:
                              "conic-gradient(from 40deg, transparent, rgba(0,212,170,0.8), transparent 38%, rgba(232,185,49,0.9), transparent 75%)",
                            filter: "blur(0.3px)",
                          }}
                          animate={{ rotate: 360 }}
                          transition={{
                            duration: 12,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                        />
                        <div
                          className="relative h-24 w-24 overflow-hidden rounded-full p-[3px]"
                          style={{
                            background:
                              "linear-gradient(135deg, var(--tb-teal), var(--tb-gold))",
                            boxShadow:
                              "0 0 36px rgba(0, 212, 170, 0.22), 0 0 52px rgba(232, 185, 49, 0.14)",
                          }}
                        >
                          <img
                            src={CDN.hkAvatar}
                            alt="H.K., TechBridge Help Desk Architect"
                            className="h-full w-full rounded-full object-cover"
                          />
                          <motion.div
                            aria-hidden="true"
                            className="absolute left-3 right-3 h-px"
                            style={{
                              top: "50%",
                              background: "var(--tb-teal)",
                              boxShadow: "0 0 10px var(--tb-teal)",
                            }}
                            animate={{
                              y: [-34, 34, -34],
                              opacity: [0.2, 0.9, 0.2],
                            }}
                            transition={{
                              duration: 4,
                              repeat: Infinity,
                              ease: "easeInOut",
                            }}
                          />
                        </div>
                      </div>
                      <div className="min-w-0">
                        <p
                          className="mb-1 text-[10px] font-mono uppercase tracking-[0.2em]"
                          style={{ color: "var(--tb-teal)" }}
                        >
                          TechBridge active system
                        </p>
                        <h3
                          className="font-display text-3xl font-bold leading-none"
                          style={{ color: "var(--tb-cream)" }}
                        >
                          H.K.
                        </h3>
                        <p
                          className="mt-2 text-sm font-display"
                          style={{ color: "var(--tb-gold)" }}
                        >
                          Help Desk Architect
                        </p>
                        <p
                          className="mt-1 flex items-center gap-2 text-xs"
                          style={{ color: "rgba(253, 248, 240, 0.62)" }}
                        >
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{
                              background: "#22c55e",
                              boxShadow: "0 0 10px rgba(34, 197, 94, 0.75)",
                            }}
                          />
                          Guidance online · human escalation ready
                        </p>
                      </div>
                    </div>
                    <div className="mt-5 grid grid-cols-3 gap-2">
                      {HK_SYSTEM_BADGES.map(status => (
                        <span
                          key={status}
                          className="rounded-lg px-2 py-2 text-center text-[9px] font-mono tracking-[0.1em]"
                          style={{
                            color: "rgba(253, 248, 240, 0.72)",
                            background: "rgba(7, 23, 15, 0.55)",
                            border: "1px solid rgba(0, 212, 170, 0.16)",
                          }}
                        >
                          {status}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="px-5 py-6 space-y-4 relative z-10">
                    <p className="text-sm" style={{ color: "var(--tb-cream)" }}>
                      Ask H.K. — get help now
                    </p>
                    <p
                      className="text-xs"
                      style={{ color: "rgba(253, 248, 240, 0.4)" }}
                    >
                      Click any button below to open H.K. and start a
                      conversation.
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {[
                        "🛡️ Check a suspicious message",
                        "📧 Recover my email",
                        "🌐 Fix Wi-Fi",
                        "💼 Apply for jobs",
                        "📱 Set up my phone",
                        "📁 Upload documents",
                        "🏥 Set up telehealth",
                      ].map(label => (
                        <motion.button
                          key={label}
                          className="px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                          style={{
                            background: "rgba(232, 185, 49, 0.08)",
                            color: "var(--tb-gold)",
                            border: "1px solid rgba(232, 185, 49, 0.15)",
                          }}
                          whileHover={{
                            scale: 1.05,
                            borderColor: "rgba(232, 185, 49, 0.5)",
                            boxShadow: "0 0 15px rgba(232, 185, 49, 0.2)",
                          }}
                          whileTap={{ scale: 0.95 }}
                          onClick={e => {
                            e.stopPropagation();
                            openHKChat();
                          }}
                        >
                          {label}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div
                    className="px-5 py-2 relative z-10"
                    style={{ background: "rgba(0, 212, 170, 0.05)" }}
                  >
                    <p
                      className="text-xs"
                      style={{ color: "rgba(0, 212, 170, 0.4)" }}
                    >
                      {"🔒"} Never share passwords, SSNs, bank info, or 2FA
                      codes.
                    </p>
                  </div>
                  <div
                    className="flex items-center gap-2 px-5 py-3 relative z-10"
                    style={{ borderTop: "1px solid var(--glass-border)" }}
                  >
                    <motion.button
                      className="flex-1 px-4 py-2 rounded-xl text-xs text-left cursor-pointer"
                      style={{
                        background: "rgba(253, 248, 240, 0.03)",
                        color: "rgba(253, 248, 240, 0.25)",
                        border: "1px solid var(--glass-border)",
                      }}
                      whileHover={{ borderColor: "rgba(232, 185, 49, 0.3)" }}
                      onClick={e => {
                        e.stopPropagation();
                        openHKChat();
                      }}
                    >
                      Click to ask H.K. anything...
                    </motion.button>
                    <motion.button
                      className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
                      style={{
                        background: "var(--tb-gold)",
                        boxShadow: "var(--glow-gold)",
                      }}
                      whileHover={{
                        scale: 1.1,
                        boxShadow: "var(--glow-gold-strong)",
                      }}
                      whileTap={{ scale: 0.9 }}
                      onClick={e => {
                        e.stopPropagation();
                        openHKChat();
                      }}
                    >
                      <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                      >
                        <path
                          d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"
                          stroke="#0A1F14"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </motion.button>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ============================================
          SPAN DOCUMENT — Interactive Accordion
          ============================================ */}
      <section
        className="py-24 md:py-32 relative overflow-hidden"
        style={{ background: "var(--tb-forest-mid)" }}
      >
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(circle at 18% 48%, rgba(0, 212, 170, 0.08), transparent 34%), radial-gradient(circle at 82% 48%, rgba(232, 185, 49, 0.1), transparent 34%)",
          }}
        />
        <div className="container relative z-10">
          <Reveal>
            <div className="text-center mb-6">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                The Operational Playbook
              </p>
              <h2
                className="font-display text-3xl md:text-5xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                The <span className="text-glow-gold">SPAN</span> Document
              </h2>
              <p
                className="text-base mt-4 max-w-3xl mx-auto"
                style={{ color: "rgba(253, 248, 240, 0.6)" }}
              >
                <strong className="text-glow-gold">
                  Strategic Playbook, Architecture & Navigator Operations
                </strong>{" "}
                — click any section to explore.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <figure
              className="max-w-6xl mx-auto mb-12 overflow-hidden rounded-2xl"
              style={{
                background: "rgba(7, 23, 15, 0.72)",
                border: "1px solid rgba(232, 185, 49, 0.34)",
                boxShadow:
                  "0 28px 90px rgba(0, 0, 0, 0.38), 0 0 42px rgba(232, 185, 49, 0.08)",
              }}
            >
              <div className="relative">
                <img
                  src={CDN.spanJourney}
                  alt="The four-phase SPAN crossing: Stabilize, Prepare, Activate, and Navigate"
                  className="block w-full h-auto object-contain"
                />
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    boxShadow: "inset 0 0 48px rgba(7, 23, 15, 0.38)",
                  }}
                />
              </div>
              <figcaption
                className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-5 py-4"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(0, 212, 170, 0.07), rgba(232, 185, 49, 0.09))",
                  borderTop: "1px solid rgba(253, 248, 240, 0.1)",
                }}
              >
                <span
                  className="text-xs font-mono tracking-[0.18em] uppercase"
                  style={{ color: "var(--tb-teal)" }}
                >
                  The crossing sequence
                </span>
                <span
                  className="text-sm font-display"
                  style={{ color: "rgba(253, 248, 240, 0.78)" }}
                >
                  Stabilize → Prepare → Activate → Navigate
                </span>
              </figcaption>
            </figure>
          </Reveal>

          <Reveal>
            <div className="max-w-3xl mx-auto mb-8">
              <svg
                viewBox="0 0 800 60"
                className="w-full"
                style={{ opacity: 0.3 }}
              >
                <motion.path
                  d="M50 30 Q200 10 400 30 T750 30"
                  stroke="var(--tb-gold)"
                  strokeWidth="2"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  whileInView={{ pathLength: 1 }}
                  transition={{ duration: 2.5, ease: "easeInOut" }}
                  viewport={{ once: true }}
                />
                {SPAN_SECTIONS.map((_, i) => (
                  <motion.circle
                    key={i}
                    cx={50 + i * 87.5}
                    cy={30}
                    r={4}
                    fill="var(--tb-teal)"
                    initial={{ scale: 0 }}
                    whileInView={{ scale: 1 }}
                    transition={{ delay: 0.5 + i * 0.15, duration: 0.3 }}
                    viewport={{ once: true }}
                    style={{
                      filter: "drop-shadow(0 0 6px rgb(147, 229, 200))",
                    }}
                  />
                ))}
              </svg>
            </div>
          </Reveal>

          <div className="max-w-3xl mx-auto space-y-3">
            {SPAN_SECTIONS.map((section, i) => (
              <Reveal key={section.num} delay={i * 0.04}>
                <motion.div
                  className="glass-card overflow-hidden cursor-pointer"
                  style={{
                    borderColor:
                      expandedSpan === section.num
                        ? "rgba(232, 185, 49, 0.4)"
                        : undefined,
                    boxShadow:
                      expandedSpan === section.num
                        ? "var(--glow-gold)"
                        : undefined,
                  }}
                  whileHover={{ borderColor: "rgba(232, 185, 49, 0.25)" }}
                  onClick={() => {
                    setExpandedSpan(
                      expandedSpan === section.num ? null : section.num
                    );
                    tbSoundEngine.play(
                      expandedSpan === section.num
                        ? "story_close"
                        : "story_reveal"
                    );
                  }}
                >
                  <div className="flex items-center gap-4 px-6 py-4 relative z-10">
                    <span
                      className="font-mono text-lg font-bold"
                      style={{
                        color: "var(--tb-teal)",
                        textShadow: "0 0 10px rgba(0, 212, 170, 0.3)",
                      }}
                    >
                      {section.num}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-display text-base font-bold text-glow-gold">
                          {section.name}
                        </h3>
                        <span
                          className="text-xs hidden sm:inline"
                          style={{ color: "rgba(253, 248, 240, 0.35)" }}
                        >
                          {section.subtitle}
                        </span>
                      </div>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "rgba(253, 248, 240, 0.4)" }}
                      >
                        {section.focus}
                      </p>
                    </div>
                    <motion.svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      animate={{
                        rotate: expandedSpan === section.num ? 180 : 0,
                      }}
                      transition={{ duration: 0.3 }}
                    >
                      <path
                        d="M6 9l6 6 6-6"
                        stroke="var(--tb-gold)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </motion.svg>
                  </div>
                  <AnimatePresence>
                    {expandedSpan === section.num && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                        style={{ overflow: "hidden" }}
                      >
                        <div className="px-6 pb-5 pl-16 space-y-3 relative z-10">
                          <ul className="space-y-2">
                            {section.deep.map((item, j) => (
                              <motion.li
                                key={j}
                                className="text-sm leading-relaxed flex items-start gap-2"
                                style={{ color: "rgba(253, 248, 240, 0.95)" }}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: j * 0.06 }}
                              >
                                <span
                                  className="mt-1.5 w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{
                                    background: "var(--tb-teal)",
                                    boxShadow: "0 0 6px rgb(147, 229, 200)",
                                  }}
                                />
                                <span>{item}</span>
                              </motion.li>
                            ))}
                          </ul>
                          <div
                            className="mt-4 p-3 rounded-lg"
                            style={{
                              background: "rgba(232, 185, 49, 0.05)",
                              borderLeft: "3px solid var(--tb-gold)",
                            }}
                          >
                            <p
                              className="text-xs italic"
                              style={{ color: "rgba(253, 248, 240, 0.5)" }}
                            >
                              {section.quote}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============================================
          PILOT PROJECTIONS — Clickable Stats
          ============================================ */}
      <section className="py-20" style={{ background: "var(--tb-forest)" }}>
        <div className="container">
          <Reveal>
            <div className="text-center mb-12">
              <p className="text-sm font-mono tracking-widest uppercase mb-3 text-glow-teal">
                Two-Year Pilot Projections
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                The numbers behind the{" "}
                <span className="text-glow-gold">bridge</span>
              </h2>
              <p
                className="text-xs font-mono mt-3"
                style={{ color: "rgba(0, 212, 170, 0.4)" }}
              >
                Click any stat to view the full dashboard.
              </p>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
              {[
                {
                  value: 4000,
                  label: "Year 1 TechMinutes®",
                  sub: "2 hubs · 4 Navigators",
                  color: "gold",
                },
                {
                  value: 6000,
                  label: "Year 2 TechMinutes®",
                  sub: "4 hubs · expanded team",
                  color: "teal",
                },
                {
                  value: 250,
                  label: "Total Investment ($K)",
                  sub: "Over 2 years",
                  prefix: "$",
                  suffix: "K",
                  color: "gold",
                },
                {
                  value: 3200,
                  label: "Residents Served",
                  sub: "4 hubs × 800 each",
                  color: "teal",
                },
              ].map(stat => (
                <motion.div
                  key={stat.label}
                  className="glass-card text-center p-6 cursor-pointer"
                  whileHover={{
                    scale: 1.05,
                    borderColor:
                      stat.color === "teal"
                        ? "rgba(0, 212, 170, 0.4)"
                        : "rgba(232, 185, 49, 0.4)",
                  }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    tbSoundEngine.play("nav_click");
                    navigate("/dashboard");
                  }}
                >
                  <div
                    className={`stat-number text-2xl md:text-3xl relative z-10 ${stat.color === "teal" ? "text-glow-teal" : ""}`}
                    style={
                      stat.color === "teal"
                        ? { color: "var(--tb-teal)" }
                        : undefined
                    }
                  >
                    <AnimatedCounter
                      target={stat.value}
                      prefix={stat.prefix || ""}
                      suffix={stat.suffix || ""}
                    />
                  </div>
                  <div
                    className="text-xs font-mono mt-2 uppercase tracking-wider relative z-10"
                    style={{ color: "rgba(253, 248, 240, 0.4)" }}
                  >
                    {stat.label}
                  </div>
                  <div
                    className="text-xs mt-1 relative z-10"
                    style={{ color: "rgba(253, 248, 240, 0.3)" }}
                  >
                    {stat.sub}
                  </div>
                </motion.div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className="max-w-4xl mx-auto mt-8 grid md:grid-cols-2 gap-6">
              <div className="glass-card p-6">
                <h3 className="font-display text-base font-bold mb-3 text-glow-gold relative z-10">
                  Unit Economics
                </h3>
                <div
                  className="space-y-3 text-sm relative z-10"
                  style={{ color: "rgba(253, 248, 240, 0.6)" }}
                >
                  {[
                    {
                      label: "Cost per TechMinute (Year 1)",
                      value: "~$31",
                      color: "var(--tb-gold)",
                    },
                    {
                      label: "Cost per TechMinute (Year 2)",
                      value: "~$21",
                      color: "var(--tb-teal)",
                    },
                    {
                      label: "Navigator Pay",
                      value: "$20/hr",
                      color: "var(--tb-cream)",
                    },
                    {
                      label: "Budget Split",
                      value: "55% payroll / 45% ops",
                      color: "var(--tb-cream)",
                    },
                  ].map(row => (
                    <div
                      key={row.label}
                      className="flex justify-between items-center"
                    >
                      <span>{row.label}</span>
                      <span
                        className="font-mono font-bold"
                        style={{ color: row.color }}
                      >
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card p-6">
                <h3
                  className="font-display text-base font-bold mb-3 text-glow-teal relative z-10"
                  style={{ color: "var(--tb-teal)" }}
                >
                  Market Opportunity
                </h3>
                <div
                  className="space-y-3 text-sm relative z-10"
                  style={{ color: "rgba(253, 248, 240, 0.6)" }}
                >
                  {[
                    {
                      label: "TAM (Wake + Durham)",
                      value: "225,000",
                      pct: 100,
                    },
                    { label: "SAM (seek help)", value: "90,000", pct: 40 },
                    { label: "SOM (two-year pilot)", value: "3,200", pct: 1.4 },
                  ].map(row => (
                    <div key={row.label}>
                      <div className="flex justify-between items-center mb-1">
                        <span>{row.label}</span>
                        <span
                          className="font-mono font-bold"
                          style={{ color: "var(--tb-gold)" }}
                        >
                          {row.value}
                        </span>
                      </div>
                      <div
                        className="w-full h-1.5 rounded-full"
                        style={{ background: "rgba(253, 248, 240, 0.05)" }}
                      >
                        <motion.div
                          className="h-full rounded-full"
                          style={{
                            background:
                              "linear-gradient(90deg, var(--tb-teal), var(--tb-gold))",
                            boxShadow: "0 0 8px rgba(0, 212, 170, 0.3)",
                          }}
                          initial={{ width: 0 }}
                          whileInView={{ width: `${row.pct}%` }}
                          transition={{
                            duration: 1.5,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          viewport={{ once: true }}
                        />
                      </div>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-1">
                    <span>NC Digital Divide</span>
                    <span
                      className="font-mono"
                      style={{ color: "rgba(253, 248, 240, 0.5)" }}
                    >
                      1.2M residents
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="text-center mt-10">
              <Link href="/dashboard">
                <span
                  className="tb-btn tb-btn-secondary cursor-pointer"
                  onClick={() => tbSoundEngine.play("nav_click")}
                >
                  View Simulated Dashboard
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M5 12h14m-7-7l7 7-7 7"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================================
          NAVIGATOR STORIES — CLICKABLE EXPAND
          ============================================ */}
      <section
        className="py-24 md:py-32"
        style={{ background: "var(--tb-forest-mid)" }}
      >
        <div className="container">
          <Reveal>
            <div className="text-center mb-16">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                From SPAN §5.3 — Training Scenarios
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-bold"
                style={{ color: "var(--tb-cream)" }}
              >
                Every session is a{" "}
                <span className="text-glow-gold">bridge crossed</span>
              </h2>
              <p
                className="text-sm mt-3"
                style={{ color: "rgba(253, 248, 240, 0.4)" }}
              >
                Click any story to read the full scenario.
              </p>
            </div>
          </Reveal>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {STORIES.map((story, i) => {
              const isExpanded = expandedStory === i;
              return (
                <Reveal key={story.name} delay={i * 0.1}>
                  <motion.div
                    className="glass-card p-6 h-full cursor-pointer"
                    style={{
                      borderColor: isExpanded
                        ? "rgba(232, 185, 49, 0.4)"
                        : undefined,
                      boxShadow: isExpanded ? "var(--glow-gold)" : undefined,
                    }}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => {
                      setExpandedStory(isExpanded ? null : i);
                      tbSoundEngine.play(
                        isExpanded ? "story_close" : "story_reveal"
                      );
                    }}
                  >
                    <div className="flex items-center gap-3 mb-4 relative z-10">
                      <span className="text-2xl">{story.emoji}</span>
                      <div>
                        <h3
                          className="font-display text-base font-bold"
                          style={{ color: "var(--tb-cream)" }}
                        >
                          {story.name}
                        </h3>
                        <div className="flex items-center gap-2">
                          <span
                            className="holo-badge text-xs"
                            style={{
                              color: "var(--tb-teal)",
                              padding: "0.15rem 0.5rem",
                            }}
                          >
                            {story.domain}
                          </span>
                          <span
                            className="text-xs font-mono"
                            style={{ color: "var(--tb-sage)" }}
                          >
                            {story.time}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p
                      className="text-sm mb-3 leading-relaxed relative z-10"
                      style={{ color: "rgba(253, 248, 240, 0.6)" }}
                    >
                      {story.issue}
                    </p>
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{
                            background: story.outcome.startsWith("Resolved")
                              ? "var(--tb-teal)"
                              : "var(--tb-gold)",
                            boxShadow: story.outcome.startsWith("Resolved")
                              ? "var(--glow-teal)"
                              : "var(--glow-gold)",
                          }}
                        />
                        <span
                          className="text-xs font-mono"
                          style={{
                            color: story.outcome.startsWith("Resolved")
                              ? "var(--tb-teal)"
                              : "var(--tb-gold)",
                          }}
                        >
                          {story.outcome}
                        </span>
                      </div>
                      <motion.svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill="none"
                        animate={{ rotate: isExpanded ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <path
                          d="M6 9l6 6 6-6"
                          stroke="var(--tb-gold)"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </motion.svg>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <div
                            className="mt-4 pt-4 relative z-10"
                            style={{
                              borderTop: "1px solid rgba(232, 185, 49, 0.15)",
                            }}
                          >
                            <p
                              className="text-sm leading-relaxed"
                              style={{ color: "rgba(253, 248, 240, 0.8)" }}
                            >
                              {story.fullStory}
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ============================================
          SUCCESS MOMENT — CTA
          ============================================ */}
      <section className="relative py-32 overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={CDN.successMoment}
            alt="Community member celebrating"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(to left, rgba(10, 31, 20, 0.92), rgba(10, 31, 20, 0.6))",
            }}
          />
        </div>
        <div className="container relative z-10">
          <Reveal direction="right">
            <div className="max-w-xl ml-auto text-right">
              <p className="text-sm font-mono tracking-widest uppercase mb-4 text-glow-teal">
                The Moment
              </p>
              <h2
                className="font-display text-3xl md:text-4xl font-bold mb-6"
                style={{ color: "var(--tb-cream)" }}
              >
                This is what crossing the bridge{" "}
                <span className="text-glow-gold">looks like.</span>
              </h2>
              <p
                className="text-base mb-4 leading-relaxed"
                style={{ color: "rgba(253, 248, 240, 0.8)" }}
              >
                When Dorothy completed her first telehealth appointment after 40
                minutes with her Digital Navigator — that's not a tech task.
                That's a life changed.
              </p>
              <p
                className="text-sm italic mb-6"
                style={{ color: "rgb(147, 229, 200)" }}
              >
                {"—"} From SPAN §5.3: Dorothy's Scenario
              </p>
              <div className="flex flex-wrap gap-4 justify-end">
                <Link href="/get-help">
                  <span
                    className="tb-btn tb-btn-primary cursor-pointer"
                    onClick={() => tbSoundEngine.play("nav_click")}
                  >
                    Get Help Today
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path
                        d="M5 12h14m-7-7l7 7-7 7"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
                <a
                  href="https://calendly.com/aitconsult22/30min"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="tb-btn tb-btn-ghost"
                  onClick={() => tbSoundEngine.play("nav_click")}
                >
                  Book a Pilot Call
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Footer />

      <style>{`
        @keyframes rippleExpand {
          0% { transform: scale(0); opacity: 0.6; }
          100% { transform: scale(4); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
