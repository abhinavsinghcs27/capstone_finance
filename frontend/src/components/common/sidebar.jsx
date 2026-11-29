import { useState } from "react";
import {
  useLocation,
  useNavigate,
} from "react-router-dom";
import BrandLogo from "./BrandLogo";

import {
  LayoutDashboard,
  ArrowLeftRight,
  WalletCards,
  BriefcaseBusiness,
  Target,
  ShieldCheck,
  FileBarChart,
  Sparkles,
  BrainCircuit,
  Calculator,
  Menu,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const navigation = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    path: "/dashboard",
  },
  {
    label: "Transactions",
    icon: ArrowLeftRight,
    path: "/transactions",
  },
  {
    label: "Budget",
    icon: WalletCards,
    path: "/budget",
  },
  {
    label: "Goals",
    icon: Target,
    path: "/goals",
  },
  {
    label: "Portfolio",
    icon: BriefcaseBusiness,
    path: "/portfolio",
  },
  {
    label: "Risk Intelligence",
    icon: ShieldCheck,
    path: "/security-aml",
  },
  {
    label: "Reports",
    icon: FileBarChart,
    path: "/reports",
  },
  {
    label: "Tax Optimizer",
    icon: Calculator,
    path: "/tax-simulator",
  },
  {
    label: "Artha",
    icon: Sparkles,
    path: "/artha",
  },
];

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`hidden h-screen shrink-0 border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0b1727] transition-[width] duration-300 ease-in-out will-change-[width] lg:flex ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="flex h-full w-full flex-col overflow-hidden">

        {/* Logo */}
        <div
          className={`relative flex h-20 shrink-0 items-center border-b border-slate-100 dark:border-slate-800 ${
            collapsed
              ? "justify-center px-2"
              : "justify-between px-6"
          }`}
        >
          {collapsed ? (
            <div className="relative flex w-full items-center justify-center">
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                title="FinArtha Dashboard"
                className="flex items-center justify-center transition hover:opacity-85 focus:outline-none"
              >
                <BrandLogo size={36} showText={false} />
              </button>
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                title="Expand sidebar"
                className="absolute -right-4 top-1/2 -translate-y-1/2 z-30 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-500 shadow-sm transition hover:bg-emerald-50 hover:text-emerald-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <ChevronRight size={13} />
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                title="FinArtha Dashboard"
                className="flex items-center text-left focus:outline-none"
              >
                <BrandLogo size={36} showText={true} />
              </button>

              <button
                type="button"
                onClick={() => setCollapsed(true)}
                title="Collapse sidebar"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-[#07111f] dark:hover:bg-slate-800 dark:hover:text-white"
              >
                <ChevronLeft size={18} />
              </button>
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <nav className="h-full overflow-y-auto px-3 py-6">

            {!collapsed && (
              <p className="mb-3 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Workspace
              </p>
            )}

            <div className="space-y-1">
              {navigation.map((item) => {
                const Icon = item.icon;

                const active =
                  location.pathname === item.path ||
                  (item.path === "/artha" && location.pathname === "/ai-copilot");

                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() =>
                      navigate(item.path)
                    }
                    title={
                      collapsed
                        ? item.label
                        : ""
                    }
                    className={`flex w-full items-center rounded-xl py-2.5 text-sm font-medium transition ${
                      collapsed
                        ? "justify-center"
                        : "gap-3 px-3"
                    } ${
                      active
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400"
                        : "text-slate-500 hover:bg-slate-50 hover:text-[#07111f] dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-white"
                    }`}
                  >
                    <Icon
                      size={18}
                      className={
                        active
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-400 dark:text-slate-500"
                      }
                    />

                    {!collapsed && (
                      <span>
                        {item.label}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>

      </div>
    </aside>
  );
}

export default Sidebar;