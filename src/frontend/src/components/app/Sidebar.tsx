import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Briefcase,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FileText,
  LayoutDashboard,
  Package,
  Users,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

export type Page =
  | "dashboard"
  | "customers"
  | "invoices"
  | "tasks"
  | "products";

const NAV_ITEMS: {
  id: Page;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "customers", label: "Customers", icon: Users },
  { id: "invoices", label: "Invoices", icon: FileText },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "products", label: "Products", icon: Package },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export function Sidebar({
  currentPage,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onMobileClose,
}: SidebarProps) {
  const sidebarContent = (
    <div
      className={`flex flex-col h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      {/* Logo */}
      <div
        className={`flex items-center h-16 px-4 border-b border-sidebar-border shrink-0 ${collapsed ? "justify-center" : "gap-3"}`}
      >
        <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/20 shrink-0">
          <Briefcase className="h-4 w-4 text-primary" />
        </div>
        <AnimatePresence mode="wait">
          {!collapsed && (
            <motion.span
              key="logo-text"
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: "auto" }}
              exit={{ opacity: 0, width: 0 }}
              className="font-display font-bold text-sidebar-foreground text-base tracking-tight whitespace-nowrap overflow-hidden"
            >
              BizManager
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 px-2 py-4 space-y-1">
        <TooltipProvider delayDuration={0}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = currentPage === id;
            return (
              <Tooltip key={id} open={collapsed ? undefined : false}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(id);
                      onMobileClose();
                    }}
                    className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring ${
                      isActive
                        ? "bg-sidebar-accent text-sidebar-primary shadow-sm"
                        : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                    } ${collapsed ? "justify-center px-2" : ""}`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${isActive ? "text-sidebar-primary" : ""}`}
                    />
                    <AnimatePresence mode="wait">
                      {!collapsed && (
                        <motion.span
                          key="nav-label"
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: "auto" }}
                          exit={{ opacity: 0, width: 0 }}
                          className="whitespace-nowrap overflow-hidden"
                        >
                          {label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {isActive && !collapsed && (
                      <motion.div
                        layoutId="activeIndicator"
                        className="ml-auto h-1.5 w-1.5 rounded-full bg-sidebar-primary"
                      />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent
                  side="right"
                  className="bg-popover border-border/60"
                >
                  {label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </TooltipProvider>
      </nav>

      {/* Collapse Toggle */}
      <div
        className={`p-3 border-t border-sidebar-border ${collapsed ? "flex justify-center" : "flex justify-end"}`}
      >
        <Button
          size="icon"
          variant="ghost"
          onClick={onToggleCollapse}
          className="h-7 w-7 text-sidebar-foreground/50 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex h-screen sticky top-0">
        {sidebarContent}
      </div>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 md:hidden"
              onClick={onMobileClose}
            />
            <motion.div
              key="mobile-sidebar"
              initial={{ x: -240 }}
              animate={{ x: 0 }}
              exit={{ x: -240 }}
              transition={{ type: "spring", damping: 28, stiffness: 280 }}
              className="fixed left-0 top-0 bottom-0 z-50 md:hidden"
            >
              <div className="relative flex flex-col h-full bg-sidebar border-r border-sidebar-border w-60">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={onMobileClose}
                  className="absolute top-3 right-3 h-7 w-7 text-sidebar-foreground/50 hover:text-sidebar-foreground"
                >
                  <X className="h-4 w-4" />
                </Button>
                {/* Logo */}
                <div className="flex items-center gap-3 h-16 px-4 border-b border-sidebar-border">
                  <div className="flex items-center justify-center h-8 w-8 rounded-lg bg-primary/20">
                    <Briefcase className="h-4 w-4 text-primary" />
                  </div>
                  <span className="font-display font-bold text-sidebar-foreground text-base tracking-tight">
                    BizManager
                  </span>
                </div>
                {/* Nav */}
                <nav className="flex-1 px-2 py-4 space-y-1">
                  {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                    const isActive = currentPage === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => {
                          onNavigate(id);
                          onMobileClose();
                        }}
                        className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                          isActive
                            ? "bg-sidebar-accent text-sidebar-primary"
                            : "text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${isActive ? "text-sidebar-primary" : ""}`}
                        />
                        {label}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
