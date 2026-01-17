import { ReactNode, useState } from 'react';
import { Screen } from '../App';
import { LayoutDashboard, Building2, Workflow, Settings, HelpCircle, LogOut, ChevronDown, Menu, X } from 'lucide-react';
import { Avatar, AvatarFallback } from './ui/avatar';
import { Badge } from './ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface DashboardLayoutProps {
  children: ReactNode;
  activePage?: string;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function DashboardLayout({ children, activePage = 'dashboard', onNavigate, onLogout }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard', screen: 'dashboard' as Screen },
    { id: 'acquisitions', icon: Building2, label: 'Acquisitions', screen: 'dashboard' as Screen },
    { id: 'integrations', icon: Workflow, label: 'Integrations', screen: 'dashboard' as Screen },
    { id: 'settings', icon: Settings, label: 'Settings', screen: 'dashboard' as Screen },
    { id: 'support', icon: HelpCircle, label: 'Support', screen: 'dashboard' as Screen },
  ];

  return (
    <div className="min-h-screen bg-[#0D0D0D]">
      {/* Top Navbar */}
      <nav className="bg-[#141414] border-b border-[#262626] px-6 py-4 sticky top-0 z-40">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            {/* Mobile Menu Toggle */}
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden p-2 hover:bg-[#1F1F1F] rounded-lg"
            >
              {sidebarOpen ? <X className="w-5 h-5 text-[#FAFAFA]" /> : <Menu className="w-5 h-5 text-[#FAFAFA]" />}
            </button>

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-br from-[#F24E45] to-[#FFB800] rounded-lg"></div>
              <span className="text-[#FAFAFA] text-xl">acqr</span>
            </div>

            {/* Company Name & Status */}
            <div className="hidden md:flex items-center gap-3 ml-6">
              <span className="text-[#FAFAFA]">TechVision Inc.</span>
              <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">Active</Badge>
            </div>
          </div>

          {/* User Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center gap-3 hover:bg-[#1F1F1F] rounded-lg px-3 py-2 transition-colors">
              <Avatar className="w-8 h-8">
                <AvatarFallback className="bg-gradient-to-br from-[#F24E45] to-[#FFB800] text-white">JD</AvatarFallback>
              </Avatar>
              <span className="hidden md:block text-[#FAFAFA]">John Doe</span>
              <ChevronDown className="w-4 h-4 text-[#999999]" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 bg-[#141414] border-[#262626]">
              <DropdownMenuItem className="text-[#FAFAFA] focus:bg-[#1F1F1F]">Profile Settings</DropdownMenuItem>
              <DropdownMenuItem className="text-[#FAFAFA] focus:bg-[#1F1F1F]">Account</DropdownMenuItem>
              <DropdownMenuItem className="text-[#FAFAFA] focus:bg-[#1F1F1F]">Billing</DropdownMenuItem>
              <DropdownMenuSeparator className="bg-[#262626]" />
              <DropdownMenuItem onClick={onLogout} className="text-[#F24E45] focus:bg-[#1F1F1F]">
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </nav>

      <div className="flex">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:static inset-y-0 left-0 z-30 w-64 bg-[#141414] border-r border-[#262626] transition-transform duration-300 ease-in-out mt-[73px] lg:mt-0`}
        >
          <div className="p-4">
            <div className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onNavigate(item.screen);
                      setSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-gradient-to-br from-[#F24E45] to-[#FFB800] text-white'
                        : 'text-[#999999] hover:text-[#FAFAFA] hover:bg-[#1F1F1F]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-20 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-h-[calc(100vh-73px)]">{children}</main>
      </div>
    </div>
  );
}