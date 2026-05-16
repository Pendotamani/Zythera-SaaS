import { Link, useLocation } from "wouter";
import { Building, MessageSquare, LayoutDashboard, Settings, User } from "lucide-react";
import { ReactNode } from "react";

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row dark">
      {/* Sidebar */}
      <aside className="w-full md:w-64 border-r border-border bg-card flex flex-col">
        <div className="p-6 flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-primary flex items-center justify-center">
            <Building className="text-primary-foreground w-5 h-5" />
          </div>
          <span className="text-xl font-bold tracking-wider uppercase text-foreground">ZYTHERA</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-2 mt-4">
          <Link href="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 ${location === '/dashboard' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
            <LayoutDashboard className="w-5 h-5" />
            <span className="font-medium">Command Center</span>
          </Link>
          <Link href="/chat" className={`flex items-center gap-3 px-4 py-3 rounded-md transition-all duration-200 ${location === '/chat' ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}>
            <MessageSquare className="w-5 h-5" />
            <span className="font-medium">AI Analysis</span>
          </Link>
        </nav>
        
        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 px-4 py-3 rounded-md text-muted-foreground hover:text-foreground cursor-pointer transition-colors">
            <Settings className="w-5 h-5" />
            <span className="font-medium">Settings</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3 rounded-md text-muted-foreground hover:text-foreground cursor-pointer transition-colors mt-1">
            <User className="w-5 h-5" />
            <span className="font-medium">Profile</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative overflow-hidden h-[100dvh]">
        {children}
      </main>
    </div>
  );
}
