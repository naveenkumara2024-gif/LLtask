import { NavLink } from "react-router-dom";
import { 
  LayoutDashboard, 
  Briefcase, 
  CheckSquare, 
  StickyNote, 
  Timer,
  Settings,
  X
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "motion/react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", path: "/", shortcut: "1" },
  { icon: Briefcase, label: "Projects", path: "/projects", shortcut: "2" },
  { icon: CheckSquare, label: "To-Do", path: "/todo", shortcut: "3" },
  { icon: StickyNote, label: "Notes", path: "/notes", shortcut: "4" },
  { icon: Timer, label: "Focus", path: "/focus", shortcut: "5" },
];

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
          />

          {/* Sidebar */}
          <motion.aside 
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-72 border-r border-border flex flex-col bg-white z-50 shadow-2xl"
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-10">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-secondary rounded-xl flex items-center justify-center font-bold text-white text-lg">
                    N
                  </div>
                  <span className="font-bold tracking-tight text-xl">Nexus AI</span>
                </div>
                <button 
                  onClick={onClose}
                  className="p-2 hover:bg-black/5 rounded-xl transition-colors md:hidden"
                >
                  <X className="w-5 h-5 text-muted" />
                </button>
              </div>

              <nav className="space-y-2">
                {navItems.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={onClose}
                    className={({ isActive }) => cn(
                      "flex items-center justify-between px-4 py-3 rounded-2xl transition-all group",
                      isActive 
                        ? "bg-primary text-white shadow-lg shadow-primary/20" 
                        : "text-muted hover:text-secondary hover:bg-bg"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-5 h-5" />
                      <span className="text-sm font-semibold">{item.label}</span>
                    </div>
                    <span className={cn(
                      "text-[10px] font-mono px-2 py-0.5 rounded-lg transition-all",
                      "bg-black/5 text-secondary/40 group-hover:bg-black/10"
                    )}>
                      ⌘{item.shortcut}
                    </span>
                  </NavLink>
                ))}
              </nav>
            </div>

            <div className="mt-auto p-6 border-t border-border space-y-6">
              <div className="flex items-center gap-3 px-4 py-2 text-muted hover:text-secondary cursor-pointer transition-colors font-medium text-sm">
                <Settings className="w-5 h-5" />
                <span>Settings</span>
              </div>
              <div className="flex items-center gap-3 p-4 bg-bg rounded-3xl border border-black/[0.03]">
                <img 
                  src="https://api.dicebear.com/7.x/avataaars/svg?seed=Malar" 
                  alt="Avatar" 
                  className="w-10 h-10 rounded-full bg-primary/10"
                />
                <div className="flex flex-col">
                  <span className="text-xs font-bold">Malar</span>
                  <span className="text-[10px] text-muted font-medium uppercase tracking-wider">Pro Plan</span>
                </div>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
