import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiCompass,
  FiMapPin,
  FiMic,
  FiUsers,
  FiArrowRight,
} from "react-icons/fi";
import MainLayout from "../layouts/mainlayout.jsx";
import { Reveal } from "../components/MotionPrimitives.jsx";
import ContactsCard from "../components/Dashboard/contactscard.jsx";
import ReportsCard from "../components/Dashboard/Reportscard.jsx";
import MapCard from "../components/Dashboard/mapcard.jsx";
import SafetyCard from "../components/Dashboard/safetycard.jsx";
import HospitalCard from "../components/Dashboard/hospitalcard.jsx";
import PoliceCard from "../components/Dashboard/policecard.jsx";
import {
  checkBackendHealth,
  fetchContacts,
  fetchReports,
  fetchSosHistory,
  getStoredUser,
} from "../services/safetyService.js";

function Dashboard() {
  const user = getStoredUser();
  const [contacts, setContacts] = useState([]);
  const [reports, setReports] = useState([]);
  const [sosHistory, setSosHistory] = useState([]);
  const [backendHealth, setBackendHealth] = useState({ reachable: false, dbConnected: false });

  useEffect(() => {
    let active = true;

    async function loadDashboardData() {
      const [contactsRes, reportsRes, sosRes, healthRes] = await Promise.all([
        fetchContacts(),
        fetchReports(),
        fetchSosHistory(),
        checkBackendHealth(),
      ]);

      if (!active) return;
      setContacts(contactsRes.contacts);
      setReports(reportsRes.reports);
      setSosHistory(sosRes.history);
      setBackendHealth(healthRes);
    }

    loadDashboardData();
    return () => {
      active = false;
    };
  }, []);

  const quickActions = [
    {
      title: "Safe Route",
      description: "Find driving routes with OpenStreetMap & community overlays.",
      to: "/safe-route",
      icon: FiCompass,
      tone: "bg-[#f1f8fe] border-[#8ec3f0]/40 text-[#2a6ea6]",
    },
    {
      title: "Community Map",
      description: "Explore or pin safety observations in your area.",
      to: "/map",
      icon: FiMapPin,
      tone: "bg-[#f5f2fd] border-[#b79ced]/40 text-[#6a4bc4]",
    },
    {
      title: "Trusted Circle",
      description: `${contacts.length} saved contact${contacts.length === 1 ? "" : "s"} ready for SOS.`,
      to: "/profile",
      icon: FiUsers,
      tone: "bg-[#fff5ef] border-[#f4b08d]/45 text-[#b85a34]",
    },
  ];

  return (
    <MainLayout title="Safety Dashboard">
      {/* Welcome & Prominent Calm SOS Banner */}
      <section className="rounded-3xl border border-[#d4b8c6]/45 bg-gradient-to-br from-[#fdf2f7] via-[#f5f2fd] to-[#f1f8fe] p-6 pastel-shadow sm:p-8">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-[#6a4bc4] border border-[#b79ced]/35">
              <span className="h-2 w-2 rounded-full bg-[#2a6ea6]" aria-hidden="true" />
              Personal Safety Hub · {sosHistory.length} recorded SOS alert{sosHistory.length === 1 ? "" : "s"}
            </span>

            <h2 className="font-display mt-3 text-2xl font-semibold text-[#2a212f] sm:text-3xl">
              Hello, {user?.name || "there"}. Everything you need is one tap away.
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-[#5d5164] sm:text-base">
              Plan your journey, check community reports, or open the SOS console for instant GPS sharing and voice activation.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
            <Link
              to="/emergency"
              className="sos-trigger-btn inline-flex items-center justify-center gap-2.5 rounded-2xl bg-[#d4385c] px-6 py-4 text-sm font-bold text-white shadow-md shadow-[#d4385c]/20 hover:bg-[#b42748] transition-colors"
            >
              <FiAlertCircle className="h-5 w-5" aria-hidden="true" />
              <span>Open Emergency SOS</span>
            </Link>

            <Link
              to="/emergency?voice=1"
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#e892b2]/55 bg-white/90 px-5 py-4 text-sm font-semibold text-[#c8507d] hover:bg-[#fdf2f7] transition-colors"
            >
              <FiMic className="h-4 w-4" aria-hidden="true" />
              <span>Voice SOS</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Quick Tools Row */}
      <section aria-label="Quick safety tools" className="mt-6 grid gap-4 sm:grid-cols-3">
        {quickActions.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.title}
              to={item.to}
              className={`group rounded-3xl border p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${item.tone}`}
            >
              <div className="flex items-center justify-between">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/90 shadow-xs">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <FiArrowRight
                  className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#2a212f]">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#5d5164]">{item.description}</p>
            </Link>
          );
        })}
      </section>

      {/* Main Bento Grid */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <Reveal delay={0.04}>
            <MapCard reports={reports} />
          </Reveal>
          <Reveal delay={0.08}>
            <ReportsCard reports={reports} />
          </Reveal>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <Reveal delay={0.06}>
            <ContactsCard contacts={contacts} />
          </Reveal>
          <Reveal delay={0.1}>
            <SafetyCard contactsCount={contacts.length} backendHealth={backendHealth} />
          </Reveal>
          <Reveal delay={0.12}>
            <HospitalCard />
          </Reveal>
          <Reveal delay={0.14}>
            <PoliceCard />
          </Reveal>
        </div>
      </div>
    </MainLayout>
  );
}

export default Dashboard;
