import { Link, useLocation } from "wouter";
import { Building2, MessageSquare, LayoutDashboard, User, SlidersHorizontal } from "lucide-react";
import { ReactNode, useState } from "react";
import { HotelDataModal } from "./HotelDataModal";
import { useHotelData } from "@/contexts/HotelDataContext";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const [showModal, setShowModal] = useState(false);
  const { hasData } = useHotelData();

  const navItems = [
    { href: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { href: "/chat", icon: MessageSquare, label: "AI Chat" },
  ];

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 border-r border-border bg-sidebar flex-col shrink-0">
        <div className="p-5 flex items-center gap-3 border-b border-border">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
            <Building2 className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-lg font-bold tracking-wide text-foreground">ZYTHERA</span>
        </div>

        <nav className="flex-1 px-3 pt-4 space-y-1">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                location === href
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
              data-testid={`nav-link-${label.toLowerCase().replace(" ", "-")}`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              {label}
            </Link>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-1">
          <button
            onClick={() => setShowModal(true)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left text-sm font-medium ${
              hasData
                ? "bg-primary/10 text-primary"
                : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
            }`}
            data-testid="button-open-hotel-data"
          >
            <SlidersHorizontal className="w-5 h-5 shrink-0" />
            <span>{hasData ? "Hotel Data Active" : "Enter Hotel Data"}</span>
            {hasData && <span className="ml-auto w-2 h-2 rounded-full bg-green-500 shrink-0" />}
          </button>
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl text-sidebar-foreground hover:bg-sidebar-accent cursor-pointer transition-colors text-sm font-medium">
            <User className="w-5 h-5 shrink-0" />
            Profile
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <main className="flex-1 flex flex-col overflow-hidden h-[100dvh] md:h-screen">
        {/* Mobile top bar */}
        <div className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-background/95 backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-sm">
              <Building2 className="text-primary-foreground w-4 h-4" />
            </div>
            <span className="font-bold text-sm tracking-wide">ZYTHERA</span>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className={`text-xs px-3 py-1.5 rounded-full font-semibold transition-colors ${
              hasData
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-primary/10 text-primary border border-primary/20"
            }`}
            data-testid="button-mobile-hotel-data"
          >
            {hasData ? "Data Active" : "Add Hotel Data"}
          </button>
        </div>

        {/* Page content — leave room for mobile bottom nav */}
        <div className="flex-1 overflow-hidden pb-16 md:pb-0">
          {children}
        </div>

        {/* Mobile bottom navigation */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-border z-50 flex safe-area-inset-bottom">
          {navItems.map(({ href, icon: Icon, label }) => (
            <Link
              key={href}
              href={href}
              className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
                location === href ? "text-primary" : "text-muted-foreground"
              }`}
              data-testid={`mobile-nav-${label.toLowerCase().replace(" ", "-")}`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-semibold">{label}</span>
            </Link>
          ))}
          <button
            onClick={() => setShowModal(true)}
            className={`flex-1 flex flex-col items-center justify-center py-3 gap-1 transition-colors ${
              hasData ? "text-green-600" : "text-muted-foreground"
            }`}
            data-testid="mobile-nav-profile"
          >
            <User className="w-5 h-5" />
            <span className="text-[10px] font-semibold">Profile</span>
          </button>
        </nav>
      </main>

      <HotelDataModal open={showModal} onClose={() => setShowModal(false)} />
    </div>
  );
}
