import { useState, useEffect } from 'react';
import { Routes, Route } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Workspace from './pages/Workspace';
import ProposalEditor from './pages/ProposalEditor';
import BidHistory from './pages/BidHistory';
import ActiveBids from './pages/ActiveBids';
import CapabilityLibrary from './pages/CapabilityLibrary';
import Settings from './pages/Settings';

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <div className="flex h-screen w-full bg-brand-bg text-brand-body overflow-hidden font-sans relative">
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)} 
      />
      
      <div className="flex-1 overflow-y-auto relative flex flex-col min-w-0">
        {/* Top Header / Nav Polish */}
        <header className="h-16 border-b border-brand-border bg-brand-surface shrink-0 flex items-center justify-between px-6 z-10 sticky top-0">
          <div className="flex items-center gap-4">
            {!sidebarOpen && (
              <button 
                onClick={() => setSidebarOpen(true)}
                className="w-9 h-9 bg-brand-elevated border border-brand-border rounded-lg flex items-center justify-center text-brand-muted hover:text-brand-heading hover:border-brand-primary/50 transition-all hover:scale-[0.97]"
                title="Expand Sidebar"
              >
                <Menu className="w-4 h-4" />
              </button>
            )}
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-muted">
              <span>WORKSPACE</span>
              <span className="text-brand-border">/</span>
              <span className="text-brand-primary font-bold">BIDFORGE AI</span>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Minimal search indicator / placeholder */}
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-elevated border border-brand-border rounded-lg text-xs text-brand-muted w-48">
              <span>Search...</span>
              <span className="ml-auto text-[10px] bg-brand-surface border border-brand-border px-1.5 py-0.5 rounded text-brand-muted">⌘K</span>
            </div>
            
            {/* Profile Avatar */}
            <div className="flex items-center gap-2 pl-2 border-l border-brand-border">
              <div className="w-8 h-8 rounded-full bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-xs font-bold text-brand-primary">
                BM
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-semibold text-brand-heading leading-tight">Bid Manager</p>
                <p className="text-[10px] text-brand-muted leading-tight">Enterprise Administrator</p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/workspace/:id" element={<Workspace />} />
            <Route path="/workspace/:id/proposal" element={<ProposalEditor />} />
            <Route path="/bids" element={<ActiveBids />} />
            <Route path="/bid-history" element={<BidHistory />} />
            <Route path="/capabilities" element={<CapabilityLibrary />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

export default App;
