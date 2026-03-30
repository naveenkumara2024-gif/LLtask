import { useState } from "react";
import { 
  Plus, 
  Search, 
  Hash, 
  Link as LinkIcon, 
  FileText, 
  Image as ImageIcon,
  Zap,
  MoreVertical,
  ArrowUpRight,
  Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  updatedAt: string;
}

export default function Notes({ onMenuClick, isSidebarOpen }: { onMenuClick: () => void, isSidebarOpen: boolean }) {
  const [notes, setNotes] = useState<Note[]>([
    { 
      id: "1", 
      title: "Marketing Strategy Q3", 
      content: "Focus on AI-driven personalization and community building. Key channels: LinkedIn, Twitter, and dedicated Discord server.",
      tags: ["#strategy", "#marketing"],
      updatedAt: "2 hours ago"
    },
    { 
      id: "2", 
      title: "Meeting Notes: Design Sync", 
      content: "Discussed the new sidebar layout. Feedback: needs more contrast in dark mode. @sarah to provide updated mockups.",
      tags: ["#design", "#sync"],
      updatedAt: "Yesterday"
    },
  ]);

  const [isQuickCaptureOpen, setIsQuickCaptureOpen] = useState(false);

  return (
    <div className="p-10 max-w-7xl mx-auto space-y-10 h-full flex flex-col bg-bg">
      <header className="flex justify-between items-center pt-0">
        <div className="flex items-center gap-6 pl-40">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-secondary">Knowledge Capture</h1>
            <p className="text-muted mt-1 font-medium">Frictionless note-taking and AI extraction.</p>
          </div>
        </div>
        <button 
          onClick={() => setIsQuickCaptureOpen(true)}
          className="bg-primary hover:scale-105 text-white font-bold px-6 py-3 rounded-full text-sm transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
        >
          <Plus className="w-5 h-5" />
          New Note
        </button>
      </header>

      <div className="flex items-center gap-4 p-2 bg-white shadow-sm border border-black/[0.03] rounded-2xl max-w-md">
        <div className="flex-1 flex items-center px-4 py-2 gap-3">
          <Search className="w-5 h-5 text-muted" />
          <input 
            placeholder="Search notes, tags, or content..." 
            className="bg-transparent border-none outline-none text-sm w-full placeholder:text-muted/30 font-medium text-secondary"
          />
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg rounded-xl text-[10px] text-muted font-bold border border-black/[0.03]">
          <span className="text-secondary/60">⌘</span>
          <span>F</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 flex-1 overflow-auto pb-10">
        {notes.map((note) => (
          <motion.div
            key={note.id}
            whileHover={{ y: -8, shadow: "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)" }}
            className="bg-white border border-black/[0.03] p-8 rounded-[32px] shadow-sm transition-all group flex flex-col h-[320px]"
          >
            <div className="flex items-start justify-between mb-6">
              <div className="flex flex-wrap gap-2">
                {note.tags.map(tag => (
                  <span key={tag} className="text-[10px] font-bold text-primary bg-primary/10 px-3 py-1 rounded-full uppercase tracking-widest">
                    {tag}
                  </span>
                ))}
              </div>
              <button className="icon-button w-8 h-8 opacity-0 group-hover:opacity-100 transition-opacity">
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            <h3 className="font-bold text-xl mb-4 group-hover:text-primary transition-colors text-secondary leading-tight">{note.title}</h3>
            <p className="text-sm text-muted font-medium leading-relaxed line-clamp-4 flex-1">
              {note.content}
            </p>

            <div className="mt-8 pt-6 border-t border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 text-[10px] text-muted font-bold uppercase tracking-widest">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{note.updatedAt}</span>
                </div>
              </div>
              <button className="icon-button w-9 h-9 text-primary bg-primary/5 hover:bg-primary hover:text-white transition-all">
                <ArrowUpRight className="w-5 h-5" />
              </button>
            </div>
          </motion.div>
        ))}
        
        <button 
          onClick={() => setIsQuickCaptureOpen(true)}
          className="border-2 border-dashed border-black/[0.05] rounded-[32px] flex flex-col items-center justify-center gap-4 text-muted/30 hover:text-primary hover:border-primary/20 hover:bg-primary/5 transition-all group h-[320px]"
        >
          <div className="w-16 h-16 rounded-full bg-black/[0.02] flex items-center justify-center group-hover:bg-primary/10 transition-all">
            <Plus className="w-8 h-8" />
          </div>
          <span className="text-sm font-bold uppercase tracking-widest">Create Blank Note</span>
        </button>
      </div>

      <AnimatePresence>
        {isQuickCaptureOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-6 bg-secondary/20 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-white border border-black/[0.03] rounded-[40px] shadow-2xl overflow-hidden"
            >
              <div className="p-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 text-primary">
                    <Zap className="w-5 h-5" />
                    <span className="text-[11px] font-bold uppercase tracking-widest">AI Quick Capture</span>
                  </div>
                  <button 
                    onClick={() => setIsQuickCaptureOpen(false)}
                    className="icon-button w-10 h-10"
                  >
                    <Plus className="w-6 h-6 rotate-45" />
                  </button>
                </div>
                
                <input 
                  autoFocus
                  placeholder="Note Title..."
                  className="w-full bg-transparent border-none outline-none text-3xl font-bold placeholder:text-muted/20 text-secondary"
                />
                
                <textarea 
                  placeholder="Start typing your thoughts..."
                  className="w-full bg-transparent border-none outline-none text-xl min-h-[250px] resize-none placeholder:text-muted/10 leading-relaxed text-muted font-medium"
                />

                <div className="flex items-center gap-4 pt-8 border-t border-border">
                  <button className="icon-button w-10 h-10">
                    <Hash className="w-5 h-5" />
                  </button>
                  <button className="icon-button w-10 h-10">
                    <LinkIcon className="w-5 h-5" />
                  </button>
                  <button className="icon-button w-10 h-10">
                    <ImageIcon className="w-5 h-5" />
                  </button>
                  <button className="icon-button w-10 h-10">
                    <FileText className="w-5 h-5" />
                  </button>
                  <div className="flex-1" />
                  <button 
                    onClick={() => setIsQuickCaptureOpen(false)}
                    className="bg-primary hover:scale-105 text-white font-bold px-8 py-3 rounded-full text-sm transition-all shadow-lg shadow-primary/20"
                  >
                    Save Note
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
