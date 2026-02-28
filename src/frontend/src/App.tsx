import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import {
  CalendarDays,
  FileText,
  Home as HomeIcon,
  Menu,
  ShieldCheck,
  X,
} from "lucide-react";
import { useState } from "react";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useSeedData } from "./hooks/useSeedData";
import AdminDashboard from "./pages/AdminDashboard";
import BookAppointment from "./pages/BookAppointment";
import Home from "./pages/Home";
import SubmitRequest from "./pages/SubmitRequest";

type Page = "home" | "submit-request" | "book-appointment" | "admin";

function PublicHeader({
  currentPage,
  onNavigate,
}: {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { identity } = useInternetIdentity();

  const navItems: { page: Page; label: string; icon: React.ReactNode }[] = [
    { page: "home", label: "Home", icon: <HomeIcon className="h-4 w-4" /> },
    {
      page: "submit-request",
      label: "Submit Request",
      icon: <FileText className="h-4 w-4" />,
    },
    {
      page: "book-appointment",
      label: "Book Appointment",
      icon: <CalendarDays className="h-4 w-4" />,
    },
  ];

  return (
    <header className="bg-white border-b border-border shadow-sm sticky top-0 z-40">
      {/* Tricolor top stripe */}
      <div className="h-1 tricolor-stripe" />

      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
        {/* Logo + Name */}
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <img
            src="/assets/generated/ask-logo-transparent.dim_120x120.png"
            alt="ASK Logo"
            className="h-9 w-9 object-contain"
          />
          <div className="text-left">
            <p className="font-bold text-sm text-[oklch(0.19_0.06_255)] leading-none">
              अटल सेवा केंद्र
            </p>
            <p className="text-xs text-muted-foreground leading-none mt-0.5">
              Atal Seva Kendra
            </p>
          </div>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Button
              key={item.page}
              variant={currentPage === item.page ? "default" : "ghost"}
              size="sm"
              className={
                currentPage === item.page
                  ? "bg-[oklch(0.28_0.12_255)] text-white hover:bg-[oklch(0.22_0.1_255)] gap-1.5"
                  : "text-foreground hover:text-[oklch(0.28_0.12_255)] gap-1.5"
              }
              onClick={() => onNavigate(item.page)}
            >
              {item.icon}
              {item.label}
            </Button>
          ))}
        </nav>

        {/* Admin Login Button */}
        <div className="hidden md:flex items-center gap-2">
          <Button
            size="sm"
            variant={currentPage === "admin" ? "default" : "outline"}
            className={
              currentPage === "admin"
                ? "bg-[oklch(0.72_0.18_48)] hover:bg-[oklch(0.65_0.2_48)] text-white border-0 gap-1.5"
                : "border-[oklch(0.28_0.12_255/0.4)] text-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.93_0.04_255/0.3)] gap-1.5"
            }
            onClick={() => onNavigate("admin")}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {identity ? "Dashboard" : "Admin Login"}
          </Button>
        </div>

        {/* Mobile menu button */}
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden h-8 w-8"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {mobileOpen ? (
            <X className="h-4 w-4" />
          ) : (
            <Menu className="h-4 w-4" />
          )}
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-white px-4 py-3 space-y-1">
          {navItems.map((item) => (
            <Button
              key={item.page}
              variant={currentPage === item.page ? "default" : "ghost"}
              size="sm"
              className={`w-full justify-start gap-2 ${
                currentPage === item.page
                  ? "bg-[oklch(0.28_0.12_255)] text-white"
                  : ""
              }`}
              onClick={() => {
                onNavigate(item.page);
                setMobileOpen(false);
              }}
            >
              {item.icon}
              {item.label}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            className="w-full justify-start gap-2 border-[oklch(0.28_0.12_255/0.4)] text-[oklch(0.28_0.12_255)]"
            onClick={() => {
              onNavigate("admin");
              setMobileOpen(false);
            }}
          >
            <ShieldCheck className="h-4 w-4" />
            {identity ? "Admin Dashboard" : "Admin Login"}
          </Button>
        </div>
      )}
    </header>
  );
}

function AppContent() {
  useSeedData();
  const [currentPage, setCurrentPage] = useState<Page>("home");

  const navigate = (page: string) => {
    setCurrentPage(page as Page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const showHeader = currentPage !== "admin";

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {showHeader && (
        <PublicHeader currentPage={currentPage} onNavigate={setCurrentPage} />
      )}

      <main className="flex-1">
        {currentPage === "home" && <Home onNavigate={navigate} />}
        {currentPage === "submit-request" && (
          <SubmitRequest onNavigate={navigate} />
        )}
        {currentPage === "book-appointment" && (
          <BookAppointment onNavigate={navigate} />
        )}
        {currentPage === "admin" && <AdminDashboard onNavigate={navigate} />}
      </main>

      {/* Footer (only on public pages) */}
      {showHeader && (
        <footer className="bg-[oklch(0.19_0.06_255)] text-white py-8">
          <div className="max-w-6xl mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/generated/ask-logo-transparent.dim_120x120.png"
                  alt="ASK Logo"
                  className="h-8 w-8 object-contain"
                />
                <div>
                  <p className="font-bold text-sm">अटल सेवा केंद्र</p>
                  <p className="text-white/50 text-xs">
                    Government of India Initiative
                  </p>
                </div>
              </div>
              <p className="text-xs text-white/40 text-center">
                © {new Date().getFullYear()}. Built with{" "}
                <span className="text-[oklch(0.72_0.18_48)]">♥</span> using{" "}
                <a
                  href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[oklch(0.72_0.18_48)] hover:underline"
                >
                  caffeine.ai
                </a>
              </p>
            </div>
          </div>
        </footer>
      )}

      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
