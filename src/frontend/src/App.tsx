import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { Menu } from "lucide-react";
import { useState } from "react";
import { type Page, Sidebar } from "./components/app/Sidebar";
import { useSeedData } from "./hooks/useSeedData";
import Customers from "./pages/Customers";
import Dashboard from "./pages/Dashboard";
import Invoices from "./pages/Invoices";
import Products from "./pages/Products";
import Tasks from "./pages/Tasks";

const PAGE_TITLES: Record<Page, string> = {
  dashboard: "Dashboard",
  customers: "Customers",
  invoices: "Invoices",
  tasks: "Tasks",
  products: "Products",
};

function AppContent() {
  useSeedData();

  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderPage = () => {
    switch (currentPage) {
      case "dashboard":
        return <Dashboard />;
      case "customers":
        return <Customers />;
      case "invoices":
        return <Invoices />;
      case "tasks":
        return <Tasks />;
      case "products":
        return <Products />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <Sidebar
        currentPage={currentPage}
        onNavigate={setCurrentPage}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Bar */}
        <header className="flex items-center h-16 px-4 md:px-6 border-b border-border/60 bg-background/80 backdrop-blur-sm sticky top-0 z-30 shrink-0">
          {/* Mobile Menu Button */}
          <Button
            size="icon"
            variant="ghost"
            className="md:hidden mr-3 h-8 w-8"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-3">
            <h2 className="text-base font-display font-semibold text-foreground">
              {PAGE_TITLES[currentPage]}
            </h2>
          </div>

          <div className="ml-auto flex items-center gap-2">
            {/* Status dot */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <div className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
              <span className="hidden sm:inline">Live</span>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-6 scrollbar-thin">
          <div className="max-w-7xl mx-auto">{renderPage()}</div>

          {/* Footer */}
          <footer className="mt-12 pt-6 border-t border-border/40 text-center">
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()}. Built with{" "}
              <span className="text-primary">♥</span> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </footer>
        </main>
      </div>

      <Toaster richColors position="bottom-right" />
    </div>
  );
}

export default function App() {
  return <AppContent />;
}
