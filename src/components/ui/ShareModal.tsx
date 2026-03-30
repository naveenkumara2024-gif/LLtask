import React, { useState } from 'react';
import { X, Mail, Link as LinkIcon, Copy, Check, Users, Shield, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
}

export default function ShareModal({ isOpen, onClose, title }: ShareModalProps) {
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);
  const inviteLink = `https://nexus-ai.app/join/${Math.random().toString(36).substring(7)}`;

  const handleCopy = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    toast.success("Link copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    toast.success(`Invitation sent to ${email}`);
    setEmail('');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-secondary/20 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-lg bg-white border border-black/[0.03] rounded-[40px] shadow-2xl overflow-hidden"
          >
            <div className="p-8 space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3 text-primary">
                  <Users className="w-6 h-6" />
                  <span className="text-sm font-bold uppercase tracking-widest">Collaborative Workspace</span>
                </div>
                <button onClick={onClose} className="icon-button w-10 h-10">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-secondary">Share "{title}"</h2>
                <p className="text-muted text-sm font-medium">Invite your team to collaborate in real-time.</p>
              </div>

              <form onSubmit={handleSendInvite} className="space-y-4">
                <div className="relative group">
                  <Mail className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted group-focus-within:text-primary transition-colors" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter friend's email..."
                    className="w-full bg-bg border border-black/[0.03] rounded-2xl py-4 pl-14 pr-6 text-sm outline-none focus:border-primary/30 transition-all font-medium"
                  />
                  <button 
                    type="submit"
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-primary text-white px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-all"
                  >
                    Invite
                  </button>
                </div>
              </form>

              <div className="space-y-4">
                <label className="text-[11px] font-bold uppercase tracking-widest text-muted">Or share via link</label>
                <div className="flex items-center gap-3 bg-bg p-2 rounded-2xl border border-black/[0.03]">
                  <div className="flex-1 px-3 text-xs font-mono text-muted truncate">
                    {inviteLink}
                  </div>
                  <button 
                    onClick={handleCopy}
                    className="bg-white p-2.5 rounded-xl border border-black/[0.05] shadow-sm hover:bg-secondary hover:text-white transition-all"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-border space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-muted">Permissions</span>
                  <div className="flex items-center gap-2 text-xs font-bold text-primary">
                    <Shield className="w-4 h-4" />
                    Full Access
                  </div>
                </div>
                <p className="text-[10px] text-muted leading-relaxed">
                  Collaborators can simultaneously add, edit, and read the task list, update statuses, and provide feedback in real-time.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
