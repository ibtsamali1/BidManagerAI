import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, Library, History, Settings, Hexagon, PanelLeftClose, Sun, Moon } from 'lucide-react';

export default function Sidebar({ isOpen, toggleSidebar }) {
  const location = useLocation();

  const navItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Active Bids', path: '/bids', icon: FileText },
    { label: 'Capability Library', path: '/capabilities', icon: Library },
    { label: 'Bidding History', path: '/bid-history', icon: History },
    { label: 'Settings', path: '/settings', icon: Settings },
  ];

  if (!isOpen) return null;

  return (
    <div className="w-[240px] h-full bg-brand-elevated border-r border-brand-border flex flex-col shrink-0 transition-all duration-300">
      {/* Brand Header */}
      <div className="p-4 flex items-center justify-between border-b border-brand-border shrink-0 h-16">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-brand-primary/10 flex items-center justify-center text-brand-primary border border-brand-primary/20">
            <Hexagon className="w-3.5 h-3.5 fill-current" />
          </div>
          <span className="text-brand-heading font-extrabold text-sm tracking-tight">BidForge AI</span>
        </div>
        <button 
          onClick={toggleSidebar} 
          className="w-7 h-7 rounded-lg flex items-center justify-center text-brand-muted hover:text-brand-heading hover:bg-brand-surface transition-all"
          title="Collapse Sidebar"
        >
          <PanelLeftClose className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
                isActive 
                  ? 'bg-brand-primary text-white shadow-premium' 
                  : 'text-brand-muted hover:text-brand-heading hover:bg-brand-surface/60'
              }`}
            >
              <item.icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-brand-muted'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Footer Actions */}
      <div className="p-4 border-t border-brand-border/60 shrink-0 bg-brand-elevated/20">
        <div className="text-[9px] font-extrabold text-brand-muted/70 tracking-widest text-center uppercase bg-brand-surface border border-brand-border py-2.5 rounded-xl shadow-sm">
          CUST Hackathon 2026
        </div>
      </div>
    </div>
  );
}
