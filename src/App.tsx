/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { subDays } from "date-fns";
import Sidebar from "./components/layout/Sidebar";
import CommandBar from "./components/layout/CommandBar";
import Dashboard from "./pages/Dashboard";
import Projects from "./pages/Projects";
import ToDo from "./pages/ToDo";
import Notes from "./pages/Notes";
import Focus from "./pages/Focus";
import { Toaster } from "sonner";
import { Menu } from "lucide-react";
import { Task } from "./types";

export default function App() {
  const [isCommandBarOpen, setIsCommandBarOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [tasks, setTasks] = useState<Task[]>([
    { id: "1", title: "Finalize Q3 roadmap", project: "Nexus AI", priority: "high", status: "todo", assignees: ["@malar"], completed: false, description: "Review the strategic objectives for the next quarter and align with the engineering team.", comments: 3, attachments: 2, source: "todo" },
    { id: "2", title: "Review design system", project: "Internal", priority: "medium", status: "done", assignees: ["@sarah"], completed: true, description: "Check the new component library for accessibility and consistency.", comments: 5, attachments: 1, completedAt: new Date().toISOString(), source: "project" },
    { id: "3", title: "API documentation", project: "Nexus AI", priority: "high", status: "in-progress", assignees: ["@malar"], completed: false, description: "Document the new API endpoints for the mobile app.", comments: 12, attachments: 5, source: "project" },
    { id: "4", title: "Landing page copy", project: "Nexus AI", priority: "low", status: "in-review", assignees: ["@sarah"], completed: false, description: "Draft the copy for the new landing page.", comments: 5, attachments: 0, source: "project" },
    { id: "5", title: "Initial prototype", project: "Nexus AI", priority: "high", status: "done", assignees: ["@malar"], completed: true, description: "Create the initial prototype for the dashboard.", comments: 24, attachments: 8, completedAt: subDays(new Date(), 2).toISOString(), source: "project" },
    { id: "6", title: "Database migration", project: "Nexus AI", priority: "high", status: "done", assignees: ["@malar"], completed: true, description: "Migrate the database to the new schema.", comments: 10, attachments: 3, completedAt: subDays(new Date(), 5).toISOString(), source: "project" },
    { id: "7", title: "Security audit", project: "Nexus AI", priority: "high", status: "done", assignees: ["@malar"], completed: true, description: "Perform a security audit of the application.", comments: 8, attachments: 2, completedAt: subDays(new Date(), 10).toISOString(), source: "project" },
  ]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandBarOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <Router>
      <div className="flex h-screen bg-bg text-secondary font-sans selection:bg-primary/30 overflow-hidden">
        <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
        
        <main className="flex-1 overflow-hidden relative h-full">
          {/* Global Top Left Icons */}
          <div className="absolute top-10 left-10 z-30">
            {!isSidebarOpen && (
              <div className="relative w-[110px] h-14 group">
                <button 
                  onClick={() => setIsSidebarOpen(true)}
                  className="absolute left-0 top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white border border-border flex items-center justify-center shadow-sm transition-all duration-300 group-hover:-translate-y-[55%] group-hover:shadow-md"
                  aria-label="Open sidebar"
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="w-5 h-0.5 bg-muted group-hover:bg-secondary transition-colors" />
                    <div className="w-3 h-0.5 bg-muted group-hover:bg-secondary transition-colors" />
                  </div>
                </button>

                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-secondary text-white flex items-center justify-center font-bold text-2xl shadow-xl shadow-secondary/20 z-10 transition-transform duration-300 group-hover:translate-x-12">
                  Nº
                </div>
              </div>
            )}
          </div>

          <div className="h-full overflow-auto no-scrollbar">
            <Routes>
              <Route path="/" element={<Dashboard onMenuClick={() => setIsSidebarOpen(true)} isSidebarOpen={isSidebarOpen} tasks={tasks} setTasks={setTasks} />} />
              <Route path="/projects" element={<Projects onMenuClick={() => setIsSidebarOpen(true)} isSidebarOpen={isSidebarOpen} tasks={tasks} setTasks={setTasks} />} />
              <Route path="/todo" element={<ToDo onMenuClick={() => setIsSidebarOpen(true)} isSidebarOpen={isSidebarOpen} tasks={tasks} setTasks={setTasks} />} />
              <Route path="/notes" element={<Notes onMenuClick={() => setIsSidebarOpen(true)} isSidebarOpen={isSidebarOpen} />} />
              <Route path="/focus" element={<Focus onMenuClick={() => setIsSidebarOpen(true)} isSidebarOpen={isSidebarOpen} />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </main>
        
        <CommandBar 
          isOpen={isCommandBarOpen} 
          onClose={() => {
            setIsCommandBarOpen(false);
            setIsSidebarOpen(false);
          }} 
        />
        
        <Toaster position="bottom-right" theme="light" />
      </div>
    </Router>
  );
}

