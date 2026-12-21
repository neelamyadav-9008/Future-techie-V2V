import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowRight,
  FiCompass,
  FiMic,
  FiMapPin,
  FiUsers,
  FiPhoneCall,
  FiShield,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import BrandMark from "../components/BrandMark.jsx";
import { ParallaxFloat, Reveal } from "../components/MotionPrimitives.jsx";
import { useMotionPreference } from "../hooks/useMotionPreference.js";
import { getStoredUser } from "../services/safetyService.js";

const SafetyHeroCanvas = lazy(() => import("../components/three/SafetyHeroCanvas.jsx"));
const AmbientPastelCanvas = lazy(() => import("../components/three/AmbientPastelCanvas.jsx"));

function LandingPage() {
  const reducedMotion = useMotionPreference();
  const user = getStoredUser();

  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!reducedMotion && window.__sheShieldLenis) {
      window.__sheShieldLenis.scrollTo(el, { offset: -76, duration: 1.05 });
      return;
    }
    el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  }

  const coreFeatures = [
    {
      title: "Safe Route Navigation",
      description:
        "Plan journeys using OpenStreetMap & OSRM driving routes with nearby community-reported context overlaid clearly on your map.",
      icon: FiCompass,
      to: "/safe-route",
      surface: "bg-[#f1f8fe] border-[#8ec3f0]/40",
      iconWrap: "bg-[#e3f1fd] text-[#2a6ea6]",
    },
    {
      title: "Voice & One-Tap SOS",
      description:
        "Trigger emergency help hands-free with your chosen wake phrase or a calm, cancellable tap that captures GPS coordinates instantly.",
      icon: FiMic,
      to: "/emergency",
      surface: "bg-[#fdf2f7] border-[#e892b2]/40",
      iconWrap: "bg-[#f9dce8] text-[#c8507d]",
    },
    {
      title: "Community Safety Map",
      description:
        "View and share real-time observations about street lighting, suspicious activity, or well-lit areas to help others stay aware.",
      icon: FiMapPin,
      to: "/map",
      surface: "bg-[#f5f2fd] border-[#b79ced]/40",
      iconWrap: "bg-[#ede7fb] text-[#6a4bc4]",
    },
    {
      title: "Trusted Circle & Helplines",
      description:
        "Keep emergency contacts one tap away for instant SMS location sharing and direct calls to 112 or women's helplines.",
      icon: FiUsers,
      to: "/profile",
      surface: "bg-[#fff5ef] border-[#f4b08d]/45",
      iconWrap: "bg-[#fdece2] text-[#b85a34]",
    },
  ];

  const steps = [
    {
      step: "01",
      title: "Build your trusted circle",
      description:
        "Save family members or close friends once so their call and pre-filled SOS SMS shortcuts are always ready.",
      badgeClass: "bg-[#f9dce8] text-[#c8507d]",
    },
    {
      step: "02",
      title: "Travel with local context",
      description:
        "Check OpenStreetMap routes and browse community-pinned lighting or caution reports before heading out.",
      badgeClass: "bg-[#e3f1fd] text-[#2a6ea6]",
    },
    {
      step: "03",
      title: "Activate calm, reliable SOS",
      description:
        "Use voice activation or the manual SOS button to share your live GPS map link and reach emergency services fast.",
      badgeClass: "bg-[#ede7fb] text-[#6a4bc4]",
    },
  ];

  return (
    <div className="relative min-h-screen flex flex-col">
      <Suspense fallback={null}>
        <AmbientPastelCanvas />
      </Suspense>
      {/* Minimal Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#d4b8c6]/25 bg-[#fffbf9]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <Link to="/" aria-label="She Shield Home">
            <BrandMark />
          </Link>

          <nav aria-label="Landing navigation" className="hidden items-center gap-7 text-sm font-medium text-[#5d5164] md:flex">
            <button
              type="button"
              onClick={() => scrollToSection("features")}
              className="hover:text-[#c8507d] transition-colors cursor-pointer"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("how-it-works")}
              className="hover:text-[#c8507d] transition-colors cursor-pointer"
            >
              How It Works
            </button>
            <button
              type="button"
              onClick={() => scrollToSection("community")}
              className="hover:text-[#c8507d] transition-colors cursor-pointer"
            >
              Community
            </button>
          </nav>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              to="/emergency"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#fdf2f7] px-3.5 py-2 text-xs font-semibold text-[#c8507d] border border-[#e892b2]/50 hover:bg-[#f9dce8] transition-colors sm:text-sm"
            >
              <FiAlertCircle className="h-4 w-4" aria-hidden="true" />
              <span>Quick SOS</span>
            </Link>

            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#c8507d] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#b23f6a] transition-colors sm:text-sm"
              >
                <span>Dashboard</span>
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden rounded-full px-3.5 py-2 text-sm font-medium text-[#5d5164] hover:text-[#2a212f] sm:inline-flex"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#c8507d] px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-[#b23f6a] transition-colors sm:text-sm"
                >
                  <span>Get Started</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pt-10 pb-16 sm:px-6 sm:pt-14 lg:pt-20 lg:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#d4b8c6]/45 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-[#6a4bc4] shadow-xs">
                <span className="h-2 w-2 rounded-full bg-[#c8507d]" aria-hidden="true" />
                Smart Women&apos;s Safety Assistant
              </div>

              <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.12] tracking-tight text-[#2a212f] sm:text-5xl lg:text-[3.4rem]">
                Calm, intelligent protection for every journey.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5d5164] sm:text-lg">
                She Shield brings together route navigation, hands-free voice SOS, community safety pins, and instant contact alerts in one serene, accessible workspace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={user ? "/dashboard" : "/signup"}
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#c8507d] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#c8507d]/20 hover:bg-[#b23f6a] transition-all sm:text-base"
                >
                  <span>{user ? "Open Dashboard" : "Get Started"}</span>
                  <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <button
                  type="button"
                  onClick={() => scrollToSection("features")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-[#d4b8c6]/60 bg-white/85 px-6 py-3.5 text-sm font-semibold text-[#2a212f] shadow-xs hover:bg-[#fdf2f7] transition-all cursor-pointer sm:text-base"
                >
                  <span>Explore Safety Features</span>
                </button>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-[#7c7083] sm:text-sm">
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-[#6a4bc4]" aria-hidden="true" />
                  OpenStreetMap &amp; OSRM routing
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-[#c8507d]" aria-hidden="true" />
                  Voice &amp; 1-tap GPS SOS
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FiCheckCircle className="h-4 w-4 text-[#2a6ea6]" aria-hidden="true" />
                  Accessible, mobile-first design
                </span>
              </div>
            </div>

            <ParallaxFloat offset={14} className="lg:col-span-6">
              <div className="relative rounded-3xl border border-[#d4b8c6]/35 bg-gradient-to-br from-white/85 via-[#f9dce8]/25 to-[#e3f1fd]/40 p-3 pastel-shadow sm:p-5">
                <Suspense
                  fallback={
                    <div className="flex h-[340px] w-full items-center justify-center text-xs font-medium text-[#7c7083] sm:h-[430px]">
                      Preparing 3D shield canopy...
                    </div>
                  }
                >
                  <SafetyHeroCanvas />
                </Suspense>
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/80 px-4 py-2.5 text-xs text-[#5d5164] border border-[#d4b8c6]/25">
                  <span className="inline-flex items-center gap-2 font-medium">
                    <FiShield className="h-4 w-4 text-[#c8507d]" aria-hidden="true" />
                    Interactive 3D safety canopy — move cursor gently to explore
                  </span>
                  <Link to="/dashboard" className="font-semibold text-[#6a4bc4] hover:underline">
                    Preview Dashboard →
                  </Link>
                </div>
              </div>
            </ParallaxFloat>
          </div>
        </section>

        {/* Core Safety Features */}
        <section id="features" className="px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-6xl">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#c8507d]">
                  Core Safety Suite
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#2a212f] sm:text-4xl">
                  Thoughtful tools built for clarity when every second matters.
                </h2>
                <p className="mt-3 text-base text-[#5d5164]">
                  No clutter or alarming dashboards—just clear routes, reliable SOS workflows, and community context.
                </p>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {coreFeatures.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal key={item.title} delay={idx * 0.06}>
                    <motion.div
                      whileHover={reducedMotion ? undefined : { y: -4 }}
                      transition={{ duration: 0.2 }}
                      className={`h-full rounded-3xl border p-6 sm:p-7 pastel-shadow transition-shadow hover:shadow-lg ${item.surface}`}
                    >
                      <div className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconWrap}`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </div>

                      <h3 className="mt-5 text-xl font-bold text-[#2a212f]">
                        {item.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#5d5164] sm:text-base">
                        {item.description}
                      </p>

                      <Link
                        to={item.to}
                        className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#2a212f] hover:text-[#c8507d] transition-colors"
                      >
                        <span>Open tool</span>
                        <FiArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </motion.div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* How She Shield Works */}
        <section id="how-it-works" className="px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto max-w-6xl rounded-3xl border border-[#d4b8c6]/35 bg-white/75 p-7 backdrop-blur-md pastel-shadow sm:p-11">
            <Reveal>
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-widest text-[#6a4bc4]">
                  How She Shield Works
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#2a212f] sm:text-4xl">
                  Simple setup. Instant readiness.
                </h2>
              </div>
            </Reveal>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {steps.map((item, idx) => (
                <Reveal key={item.step} delay={idx * 0.08}>
                  <div className="h-full rounded-2xl border border-[#d4b8c6]/30 bg-[#fffbf9] p-6">
                    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-bold ${item.badgeClass}`}>
                      Step {item.step}
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-[#2a212f]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#5d5164]">
                      {item.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Community Safety Section */}
        <section id="community" className="px-4 py-16 sm:px-6 lg:py-20">
          <div className="mx-auto grid max-w-6xl items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <div className="rounded-3xl border border-[#b79ced]/40 bg-gradient-to-br from-[#f5f2fd] via-white to-[#fdf2f7] p-7 pastel-shadow sm:p-10">
                <p className="text-xs font-bold uppercase tracking-widest text-[#6a4bc4]">
                  Community Safety Network
                </p>
                <h2 className="font-display mt-2 text-3xl font-semibold text-[#2a212f]">
                  Shared neighborhood awareness, pin by pin.
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[#5d5164]">
                  Contribute real observations—poor street lighting, harassment hotspots, or well-lit safe zones—directly on the interactive Leaflet map so fellow travelers can make more informed decisions.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/map"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6a4bc4] px-5 py-3 text-sm font-semibold text-white hover:bg-[#593bb0] transition-colors"
                  >
                    <FiMapPin className="h-4 w-4" aria-hidden="true" />
                    <span>Open Safety Map</span>
                  </Link>
                  <Link
                    to="/reports"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#b79ced]/50 bg-white px-5 py-3 text-sm font-semibold text-[#6a4bc4] hover:bg-[#f5f2fd] transition-colors"
                  >
                    <span>Browse Community Reports</span>
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="space-y-4">
                <div className="rounded-2xl border border-[#e892b2]/40 bg-[#fdf2f7] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#c8507d]">Caution / Hazard Pin</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#c8507d]">
                      Community Alert
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#5d5164]">
                    Mark poorly lit stretches, suspicious activity, or unsafe intersections with clear severity tags.
                  </p>
                </div>

                <div className="rounded-2xl border border-[#8ec3f0]/45 bg-[#f1f8fe] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#2a6ea6]">Safe / Well-Lit Zone</span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#2a6ea6]">
                      Helpful Context
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#5d5164]">
                    Highlight active storefronts, staffed transit hubs, or well-lit public pathways for evening commuters.
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </section>

        {/* Emergency Assistance CTA */}
        <section className="px-4 pb-20 sm:px-6">
          <Reveal>
            <div className="mx-auto max-w-6xl rounded-3xl border border-[#e892b2]/50 bg-gradient-to-r from-[#f9dce8]/75 via-[#ede7fb]/75 to-[#fdece2]/75 p-8 text-center pastel-shadow sm:p-12">
              <h2 className="font-display text-3xl font-semibold text-[#2a212f] sm:text-4xl">
                Need immediate assistance or want to test SOS?
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-base text-[#5d5164]">
                Access the Emergency SOS dashboard right away—no sign-in required for urgent GPS lookup, voice activation, and helpline shortcuts.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3.5">
                <Link
                  to="/emergency"
                  className="inline-flex items-center gap-2 rounded-2xl bg-[#d4385c] px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-[#b42748] transition-colors sm:text-base"
                >
                  <FiPhoneCall className="h-4 w-4" aria-hidden="true" />
                  <span>Open Emergency SOS</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-6 py-3.5 text-sm font-semibold text-[#2a212f] border border-[#d4b8c6]/50 hover:bg-[#fffbf9] transition-colors sm:text-base"
                >
                  <span>Go to Safety Dashboard</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="relative z-10 border-t border-[#d4b8c6]/25 bg-white/65 px-4 py-8 backdrop-blur-sm sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <BrandMark size="sm" />
            <p className="mt-2 text-xs text-[#7c7083]">
              Smart Women&apos;s Safety Assistant · Routes powered by OpenStreetMap &amp; OSRM. Always dial 112 in immediate danger.
            </p>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-[#5d5164]">
            <Link to="/dashboard" className="hover:text-[#c8507d]">Dashboard</Link>
            <Link to="/safe-route" className="hover:text-[#c8507d]">Safe Route</Link>
            <Link to="/map" className="hover:text-[#c8507d]">Safety Map</Link>
            <Link to="/emergency" className="hover:text-[#c8507d]">Emergency SOS</Link>
            <Link to="/login" className="hover:text-[#c8507d]">Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
