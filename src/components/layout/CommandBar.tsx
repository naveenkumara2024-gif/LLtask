import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Command, Zap, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface CommandBarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandBar({ isOpen, onClose }: CommandBarProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    } else {
      setQuery("");
    }
  }, [isOpen]);

  const commands = [
    { id: "dash", label: "Go to Dashboard", icon: "1", action: () => navigate("/") },
    { id: "proj", label: "View Projects", icon: "2", action: () => navigate("/projects") },
    { id: "todo", label: "Manage Tasks", icon: "3", action: () => navigate("/todo") },
    { id: "note", label: "Quick Capture Note", icon: "4", action: () => navigate("/notes") },
    { id: "focus", label: "Start Focus Session", icon: "5", action: () => navigate("/focus") },
  ];

  const filteredCommands = commands.filter(c => 
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-secondary/20 backdrop-blur-md"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: -20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: -20 }}
          className="w-full max-w-2xl bg-white border border-black/[0.03] rounded-[32px] shadow-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center px-8 py-6 border-b border-border">
            <Search className="w-6 h-6 text-muted mr-4" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Type a command or search..."
              className="flex-1 bg-transparent border-none outline-none text-xl font-medium placeholder:text-muted/30 text-secondary"
            />
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg rounded-xl text-[10px] text-muted font-bold border border-black/[0.03]">
              <Command className="w-3.5 h-3.5" />
              <span>K</span>
            </div>
          </div>

          <div className="p-4 max-h-[450px] overflow-auto">
            {filteredCommands.length > 0 ? (
              <div className="space-y-2">
                {filteredCommands.map((cmd) => (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      cmd.action();
                      onClose();
                    }}
                    className="w-full flex items-center justify-between px-6 py-4 rounded-2xl hover:bg-bg transition-all group border border-transparent hover:border-black/[0.03]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-bg text-xs font-bold text-muted group-hover:text-primary group-hover:bg-primary/10 transition-all border border-black/[0.03]">
                        {cmd.icon}
                      </div>
                      <span className="text-base font-bold text-secondary/70 group-hover:text-secondary transition-colors">
                        {cmd.label}
                      </span>
                    </div>
                    <ArrowRight className="w-5 h-5 text-muted group-hover:text-primary group-hover:translate-x-1 transition-all" />
                  </button>
                ))}
              </div>
            ) : (
              <div className="py-20 text-center">
                <div className="w-20 h-20 rounded-full bg-bg flex items-center justify-center mx-auto mb-6">
                  <Zap className="w-10 h-10 text-muted/20" />
                </div>
                <p className="text-muted font-bold text-lg">No results found for "{query}"</p>
                <p className="text-muted/40 text-sm mt-2">Try searching for something else.</p>
              </div>
            )}
          </div>

          <div className="px-8 py-4 bg-bg/50 border-t border-border flex items-center justify-between">
            <div className="flex gap-8">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1 bg-white border border-black/[0.03] px-2 py-1 rounded-lg shadow-sm">
                  <span className="text-[10px] font-bold text-muted">↑</span>
                  <span className="text-[10px] font-bold text-muted">↓</span>
                </div>
                <span className="text-[10px] text-muted font-bold uppercase tracking-widest">Navigate</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="bg-white border border-black/[0.03] px-2 py-1 rounded-lg shadow-sm">
                  <span className="text-[10px] font-bold text-muted">Enter</span>
                </div>
                <span className="text-[10px] text-muted font-bold uppercase tracking-widest">Select</span>
              </div>
            </div>
            <span className="text-[10px] text-muted/30 font-bold uppercase tracking-widest">Nexus AI v1.0</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
