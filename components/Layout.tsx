import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, Package, Tags, ArrowRightLeft, 
  ShoppingCart, BarChart3, Settings, LogOut, Menu, X, User as UserIcon
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Package, label: 'Products', path: '/products' },
    { icon: Tags, label: 'Categories', path: '/categories' },
    { icon: ArrowRightLeft, label: 'Stock Control', path: '/stock' },
    { icon: ShoppingCart, label: 'Sales / POS', path: '/sales' },
    { icon: BarChart3, label: 'Reports', path: '/reports' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="flex h-screen bg-pink-50 overflow-hidden font-sans">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:flex-col w-64 bg-emerald-850 text-white shadow-xl z-20">
        <div className="p-6 border-b border-emerald-700 flex flex-col items-center">
          <div className="w-12 h-12 bg-amber-400 rounded-full flex items-center justify-center mb-3 shadow-lg">
             <span className="text-emerald-900 font-serif font-bold text-2xl">S</span>
          </div>
          <h1 className="text-xl font-serif font-bold tracking-wide text-amber-400">SUAHIB</h1>
          <p className="text-xs text-emerald-200 uppercase tracking-widest mt-1">Islamic Collection</p>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive(item.path)
                  ? 'bg-amber-450 text-emerald-950 font-medium shadow-md'
                  : 'text-emerald-100 hover:bg-emerald-700 hover:text-white'
              }`}
            >
              <item.icon size={20} className={`mr-3 ${isActive(item.path) ? 'text-emerald-950' : 'text-emerald-300 group-hover:text-white'}`} />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-emerald-700">
          <div className="flex items-center mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center mr-3">
              <UserIcon size={16} />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-medium truncate">{user?.name}</p>
              <p className="text-xs text-emerald-300 truncate">{user?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center w-full px-4 py-2 text-sm text-red-200 hover:bg-red-900/30 hover:text-red-100 rounded transition-colors"
          >
            <LogOut size={16} className="mr-3" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
      )}

      {/* Sidebar - Mobile */}
      <div className={`fixed inset-y-0 left-0 w-64 bg-emerald-850 text-white z-40 transform transition-transform duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex justify-between items-center p-4 border-b border-emerald-700">
          <h1 className="font-serif font-bold text-amber-400">SUAHIB</h1>
          <button onClick={() => setIsMobileMenuOpen(false)} className="text-white">
            <X size={24} />
          </button>
        </div>
        <nav className="p-4 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center px-4 py-3 rounded-lg ${
                isActive(item.path) ? 'bg-amber-450 text-emerald-950' : 'text-emerald-100'
              }`}
            >
              <item.icon size={20} className="mr-3" />
              <span>{item.label}</span>
            </Link>
          ))}
          <button onClick={handleLogout} className="flex items-center px-4 py-3 text-red-300 w-full mt-8">
            <LogOut size={20} className="mr-3" />
            Logout
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden bg-white shadow-sm p-4 flex items-center justify-between z-10">
          <button onClick={() => setIsMobileMenuOpen(true)} className="text-emerald-850">
            <Menu size={24} />
          </button>
          <span className="font-serif font-bold text-emerald-850">SUAHIB</span>
          <div className="w-6"></div> {/* Spacer */}
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;