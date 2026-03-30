import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Calendar, 
  Flag, 
  User as UserIcon,
  Zap,
  Loader2,
  X,
  CheckCircle2,
  Clock,
  Tag,
  MessageSquare,
  Paperclip,
  FileText,
  Users,
  Trash2,
  CheckSquare,
  Square
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { parseTaskNLP } from "../lib/gemini";
import { toast } from "sonner";
import ShareModal from "../components/ui/ShareModal";
import { Task } from "../types";

export default function ToDo({ onMenuClick, isSidebarOpen, tasks, setTasks }: { onMenuClick: () => void, isSidebarOpen: boolean, tasks: Task[], setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) {
  const [input, setInput] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"active" | "completed" | "all">("active");
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [selectedTaskIds, setSelectedTaskIds] = useState<string[]>([]);

  const selectedTask = tasks.find(t => t.id === selectedTaskId);

  const filteredTasks = tasks.filter(t => {
    if (activeTab === "active") return !t.completed;
    if (activeTab === "completed") return t.completed;
    return true;
  });

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setIsParsing(true);
    try {
      const parsed = await parseTaskNLP(input);
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: parsed.title || input,
        project: parsed.project || "General",
        dueDate: parsed.dueDate,
        priority: parsed.priority || "medium",
        status: "todo",
        assignees: parsed.assignees || [],
        completed: false,
        description: "",
        source: "todo",
      };
      setTasks([newTask, ...tasks]);
      setInput("");
      toast.success("Task added intelligently");
    } catch (error) {
      toast.error("Failed to parse task, adding as raw text");
      const newTask: Task = {
        id: Math.random().toString(36).substr(2, 9),
        title: input,
        priority: "medium",
        status: "todo",
        assignees: [],
        completed: false,
        description: "",
        source: "todo",
      };
      setTasks([newTask, ...tasks]);
      setInput("");
    } finally {
      setIsParsing(false);
    }
  };

  const toggleComplete = (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    setTasks(tasks.map(t => {
      if (t.id === id) {
        const newCompleted = !t.completed;
        return { 
          ...t, 
          completed: newCompleted, 
          status: newCompleted ? "done" : "todo",
          completedAt: newCompleted ? new Date().toISOString() : undefined
        };
      }
      return t;
    }));
  };

  const updateTask = (id: string, updates: Partial<Task>) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
    setSelectedTaskId(null);
    setSelectedTaskIds(prev => prev.filter(taskId => taskId !== id));
    toast.success("Task deleted");
  };

  const toggleSelectTask = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedTaskIds(prev => 
      prev.includes(id) ? prev.filter(taskId => taskId !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    if (selectedTaskIds.length === filteredTasks.length) {
      setSelectedTaskIds([]);
    } else {
      setSelectedTaskIds(filteredTasks.map(t => t.id));
    }
  };

  const handleBulkComplete = () => {
    setTasks(tasks.map(t => 
      selectedTaskIds.includes(t.id) ? { ...t, completed: true, status: "done", completedAt: new Date().toISOString() } : t
    ));
    setSelectedTaskIds([]);
    toast.success(`${selectedTaskIds.length} tasks marked as complete`);
  };

  const handleBulkDelete = () => {
    setTasks(tasks.filter(t => !selectedTaskIds.includes(t.id)));
    setSelectedTaskIds([]);
    toast.success(`${selectedTaskIds.length} tasks deleted`);
  };

  const handleBulkPriority = (priority: "high" | "medium" | "low") => {
    setTasks(tasks.map(t => 
      selectedTaskIds.includes(t.id) ? { ...t, priority } : t
    ));
    setSelectedTaskIds([]);
    toast.success(`${selectedTaskIds.length} tasks updated to ${priority} priority`);
  };

  return (
    <div className="flex h-full overflow-hidden bg-bg">
      <div className={`flex-1 overflow-y-auto p-10 transition-all duration-300 ${selectedTaskId ? 'mr-0' : ''}`}>
        <div className="max-w-6xl mx-auto space-y-10">
          <header className="flex items-center justify-between pt-0">
            <div className="flex items-center gap-6 pl-40">
              <div>
                <h1 className="text-3xl font-bold tracking-tight text-secondary">Intelligent To-Do</h1>
                <p className="text-muted mt-1 font-medium">Natural language task orchestration.</p>
              </div>
            </div>
            <div className="flex items-center gap-6">
              <div className="flex -space-x-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <img 
                    key={i} 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 10}`} 
                    className="w-10 h-10 rounded-full border-4 border-white shadow-sm" 
                    alt="User"
                  />
                ))}
                <div className="w-10 h-10 rounded-full border-4 border-white bg-primary flex items-center justify-center text-[10px] font-bold text-white shadow-sm">+2</div>
              </div>
              <button 
                onClick={() => setIsShareModalOpen(true)}
                className="bg-primary hover:scale-105 text-white font-bold px-6 py-3 rounded-full text-sm transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
              >
                <Users className="w-4 h-4" />
                Share
              </button>
            </div>
          </header>

          <form onSubmit={handleAddTask} className="relative group">
            <div className="absolute left-5 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-primary transition-colors">
              {isParsing ? <Loader2 className="w-6 h-6 animate-spin" /> : <Zap className="w-6 h-6" />}
            </div>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder='Try "Review proposal for Project Alpha next Tuesday @sarah !high"'
              className="w-full bg-white border border-black/[0.03] rounded-[28px] py-6 pl-14 pr-6 text-lg outline-none focus:border-primary/30 shadow-sm focus:shadow-md transition-all placeholder:text-muted/30 font-medium"
              disabled={isParsing}
            />
            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2">
              <span className="text-[10px] font-bold text-muted uppercase tracking-widest bg-bg px-3 py-1.5 rounded-full border border-black/[0.03]">Enter to Add</span>
            </div>
          </form>

          <div className="flex items-center justify-between py-2 border-b border-border">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-3">
                <button 
                  onClick={toggleSelectAll}
                  className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                    selectedTaskIds.length === filteredTasks.length && filteredTasks.length > 0
                    ? 'bg-primary border-primary shadow-sm' 
                    : 'border-border hover:border-primary/50'
                  }`}
                >
                  {selectedTaskIds.length === filteredTasks.length && filteredTasks.length > 0 ? (
                    <CheckSquare className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <Square className="w-3.5 h-3.5 text-transparent" />
                  )}
                </button>
                <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Select All</span>
              </div>
              <div className="flex gap-8">
                <button 
                  onClick={() => setActiveTab("active")}
                  className={`text-sm font-bold pb-4 transition-all relative ${activeTab === "active" ? "text-secondary" : "text-muted hover:text-secondary"}`}
                >
                  Active
                  {activeTab === "active" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full" />}
                </button>
                <button 
                  onClick={() => setActiveTab("completed")}
                  className={`text-sm font-bold pb-4 transition-all relative ${activeTab === "completed" ? "text-secondary" : "text-muted hover:text-secondary"}`}
                >
                  Completed
                  {activeTab === "completed" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full" />}
                </button>
                <button 
                  onClick={() => setActiveTab("all")}
                  className={`text-sm font-bold pb-4 transition-all relative ${activeTab === "all" ? "text-secondary" : "text-muted hover:text-secondary"}`}
                >
                  All
                  {activeTab === "all" && <motion.div layoutId="activeTab" className="absolute bottom-0 left-0 right-0 h-1 bg-primary rounded-full" />}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <button className="icon-button w-10 h-10"><Search className="w-4 h-4" /></button>
              <button className="icon-button w-10 h-10"><Filter className="w-4 h-4" /></button>
            </div>
          </div>

          <div className="space-y-4">
            <AnimatePresence initial={false}>
              {filteredTasks.map((task) => (
                <motion.div
                  key={task.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  onClick={() => setSelectedTaskId(task.id)}
                  className={`group bg-white border p-5 rounded-[24px] flex items-center gap-5 cursor-pointer transition-all shadow-sm ${
                    selectedTaskId === task.id ? 'border-primary/30 ring-4 ring-primary/5 shadow-md' : 'border-black/[0.03] hover:border-black/[0.08] hover:shadow-md'
                  } ${selectedTaskIds.includes(task.id) ? 'bg-primary/5 border-primary/20' : ''}`}
                >
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={(e) => toggleSelectTask(task.id, e)}
                      className={`w-6 h-6 rounded-lg border-2 flex items-center justify-center transition-all ${
                        selectedTaskIds.includes(task.id) ? 'bg-primary border-primary shadow-sm' : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {selectedTaskIds.includes(task.id) && <CheckSquare className="w-3.5 h-3.5 text-white" />}
                    </button>
                    <button 
                      onClick={(e) => toggleComplete(task.id, e)}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all ${
                        task.completed ? 'bg-primary border-primary shadow-lg shadow-primary/20' : 'border-border hover:border-primary/50'
                      }`}
                    >
                      {task.completed && <CheckCircle2 className="w-4 h-4 text-white" />}
                      {!task.completed && <div className="w-3.5 h-3.5 rounded-full bg-primary opacity-0 group-hover:opacity-20 transition-opacity" />}
                    </button>
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1.5">
                      <span className={`font-bold text-base truncate ${task.completed ? 'text-muted/40 line-through' : 'text-secondary'}`}>{task.title}</span>
                      {task.priority === "high" && (
                        <span className="px-2 py-0.5 rounded-lg bg-red-500/10 text-red-600 text-[9px] font-bold uppercase tracking-wider">High</span>
                      )}
                    </div>
                    <div className="flex items-center gap-5 text-[11px] text-muted font-bold">
                      {task.project && (
                        <div className="flex items-center gap-1.5">
                          <Zap className="w-3.5 h-3.5 text-primary" />
                          <span>{task.project}</span>
                        </div>
                      )}
                      {task.dueDate && (
                        <div className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{task.dueDate}</span>
                        </div>
                      )}
                      {task.assignees.length > 0 && (
                        <div className="flex items-center gap-1.5">
                          <UserIcon className="w-3.5 h-3.5" />
                          <span>{task.assignees.join(", ")}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-2">
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteTask(task.id); }}
                      className="w-9 h-9 flex items-center justify-center hover:bg-red-500/10 rounded-xl transition-colors text-muted/40 hover:text-red-500"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <button className="w-9 h-9 flex items-center justify-center hover:bg-bg rounded-xl transition-colors text-muted/40 hover:text-secondary">
                      <MoreVertical className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredTasks.length === 0 && (
              <div className="py-24 text-center space-y-6 bg-white rounded-[40px] border border-black/[0.03] shadow-sm">
                <div className="w-20 h-20 bg-bg rounded-full flex items-center justify-center mx-auto border border-black/[0.03]">
                  <CheckCircle2 className="w-10 h-10 text-muted/20" />
                </div>
                <div className="space-y-2">
                  <p className="text-secondary font-bold text-xl">No tasks found</p>
                  <p className="text-muted font-medium">Try adding a new task or changing filters.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedTask && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="w-[500px] bg-white border-l border-border h-full flex flex-col shadow-2xl z-20"
          >
            <div className="p-8 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => toggleComplete(selectedTask.id)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-sm ${
                    selectedTask.completed 
                    ? 'bg-green-500 text-white shadow-green-500/20' 
                    : 'bg-bg text-secondary border border-black/[0.03] hover:bg-black/[0.05]'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {selectedTask.completed ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSelectedTaskId(null)}
                  className="icon-button w-10 h-10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-10 space-y-10">
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <select 
                    value={selectedTask.priority}
                    onChange={(e) => updateTask(selectedTask.id, { priority: e.target.value as any })}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer shadow-sm ${
                      selectedTask.priority === 'high' ? 'bg-red-500/10 text-red-600' :
                      selectedTask.priority === 'medium' ? 'bg-primary/10 text-primary' :
                      'bg-blue-500/10 text-blue-600'
                    }`}
                  >
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                  <select 
                    value={selectedTask.status}
                    onChange={(e) => updateTask(selectedTask.id, { status: e.target.value as any, completed: e.target.value === "done" })}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-widest bg-transparent border-none focus:ring-0 cursor-pointer shadow-sm ${
                      selectedTask.status === 'todo' ? 'bg-gray-500/10 text-gray-600' :
                      selectedTask.status === 'in-progress' ? 'bg-blue-500/10 text-blue-600' :
                      selectedTask.status === 'in-review' ? 'bg-amber-500/10 text-amber-600' :
                      'bg-green-500/10 text-green-600'
                    }`}
                  >
                    <option value="todo">Yet to do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="in-review">In Review</option>
                    <option value="done">Done</option>
                  </select>
                  {selectedTask.project && (
                    <span className="px-3 py-1.5 rounded-xl bg-bg text-muted text-[10px] font-bold uppercase tracking-widest border border-black/[0.03]">
                      {selectedTask.project}
                    </span>
                  )}
                </div>
                <input 
                  type="text"
                  value={selectedTask.title}
                  onChange={(e) => updateTask(selectedTask.id, { title: e.target.value })}
                  className="text-3xl font-bold leading-tight bg-transparent border-none p-0 focus:ring-0 w-full text-secondary"
                />
              </div>

              <div className="grid grid-cols-2 gap-8">
                <div className="space-y-2.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted flex items-center gap-2">
                    <Calendar className="w-4 h-4" /> Due Date
                  </label>
                  <div className="bg-bg p-4 rounded-3xl border border-black/[0.03]">
                    <input 
                      type="date"
                      value={selectedTask.dueDate || ""}
                      onChange={(e) => updateTask(selectedTask.id, { dueDate: e.target.value })}
                      className="bg-transparent border-none p-0 text-sm font-bold text-secondary focus:ring-0 w-full cursor-pointer"
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <label className="text-[11px] font-bold uppercase tracking-widest text-muted flex items-center gap-2">
                    <UserIcon className="w-4 h-4" /> Assignees
                  </label>
                  <div className="flex items-center gap-3 bg-bg p-3 rounded-3xl border border-black/[0.03]">
                    <div className="flex -space-x-3">
                      {selectedTask.assignees.length > 0 ? (
                        selectedTask.assignees.map((a, i) => (
                          <div key={i} className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-[11px] font-bold text-white border-2 border-white shadow-sm">
                            {a.charAt(1).toUpperCase()}
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-muted font-bold ml-2 italic">Unassigned</span>
                      )}
                    </div>
                    <button className="w-9 h-9 rounded-full bg-white flex items-center justify-center border border-black/[0.03] shadow-sm hover:bg-black/[0.02] transition-colors">
                      <Plus className="w-4 h-4 text-muted" />
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-[11px] font-bold uppercase tracking-widest text-muted flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Description
                </label>
                <div className="bg-bg p-6 rounded-[32px] border border-black/[0.03]">
                  <textarea 
                    className="w-full bg-transparent border-none p-0 text-sm font-medium text-secondary leading-relaxed focus:ring-0 resize-none min-h-[180px] placeholder:text-muted/30"
                    placeholder="Add a detailed description..."
                    value={selectedTask.description || ""}
                    onChange={(e) => updateTask(selectedTask.id, { description: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-10 border-t border-border space-y-8">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-muted">Activity Timeline</h3>
                  <div className="flex items-center gap-3">
                    <button className="icon-button w-9 h-9">
                      <Paperclip className="w-4 h-4" />
                    </button>
                    <button className="icon-button w-9 h-9">
                      <MessageSquare className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex gap-4">
                    <img 
                      src="https://api.dicebear.com/7.x/avataaars/svg?seed=Malar" 
                      className="w-10 h-10 rounded-full bg-bg border border-black/[0.03] shadow-sm" 
                      alt="User"
                    />
                    <div className="flex-1 space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-secondary">Malar</span>
                        <span className="text-[10px] font-bold text-muted uppercase tracking-wider">2h ago</span>
                      </div>
                      <p className="text-sm text-muted font-medium leading-relaxed">Created this task via Intelligent Capture.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-border bg-bg/50">
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="Add a comment..." 
                  className="w-full bg-white border border-black/[0.03] rounded-2xl py-4 pl-6 pr-14 text-sm font-medium outline-none focus:border-primary/30 shadow-sm transition-all"
                />
                <button className="absolute right-2.5 top-1/2 -translate-y-1/2 w-10 h-10 bg-primary rounded-xl text-white flex items-center justify-center shadow-lg shadow-primary/20 hover:scale-105 transition-all">
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedTaskIds.length > 0 && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-secondary text-white px-8 py-4 rounded-[32px] shadow-2xl flex items-center gap-8 z-50 border border-white/10"
          >
            <div className="flex items-center gap-3 pr-8 border-r border-white/10">
              <span className="bg-primary text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shadow-lg shadow-primary/20">
                {selectedTaskIds.length}
              </span>
              <span className="text-sm font-bold tracking-tight">Tasks Selected</span>
            </div>
            
            <div className="flex items-center gap-4">
              <button 
                onClick={handleBulkComplete}
                className="flex items-center gap-2 px-4 py-2 hover:bg-white/10 rounded-2xl transition-all text-sm font-bold"
              >
                <CheckCircle2 className="w-4 h-4 text-primary" />
                Complete
              </button>
              
              <div className="h-6 w-px bg-white/10 mx-2" />
              
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-white/40 uppercase tracking-widest mr-2">Set Priority:</span>
                <button 
                  onClick={() => handleBulkPriority("high")}
                  className="px-3 py-1.5 rounded-xl bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-all text-[10px] font-bold uppercase tracking-wider"
                >
                  High
                </button>
                <button 
                  onClick={() => handleBulkPriority("medium")}
                  className="px-3 py-1.5 rounded-xl bg-primary/20 text-primary hover:bg-primary/30 transition-all text-[10px] font-bold uppercase tracking-wider"
                >
                  Med
                </button>
                <button 
                  onClick={() => handleBulkPriority("low")}
                  className="px-3 py-1.5 rounded-xl bg-blue-500/20 text-blue-400 hover:bg-blue-500/30 transition-all text-[10px] font-bold uppercase tracking-wider"
                >
                  Low
                </button>
              </div>

              <div className="h-6 w-px bg-white/10 mx-2" />

              <button 
                onClick={handleBulkDelete}
                className="flex items-center gap-2 px-4 py-2 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded-2xl transition-all text-sm font-bold"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
              <button 
                onClick={() => setSelectedTaskIds([])}
                className="flex items-center justify-center w-8 h-8 hover:bg-white/10 rounded-full transition-all"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        title="Intelligent To-Do" 
      />
    </div>
  );
}
