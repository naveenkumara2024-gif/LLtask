import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from "recharts";
import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  Zap,
  Plus,
  Search,
  Lock,
  Calendar,
  MoreVertical,
  Maximize2,
  Filter,
  ArrowRight,
  Mic,
  Share2,
  Menu,
  Trash2,
  GripVertical,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Task } from "../types";
import { 
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
  DragStartEvent,
  DragOverlay,
  defaultDropAnimationSideEffects
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  rectSortingStrategy,
  useSortable
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { format } from "date-fns";

const activityData = [
  { name: "Mon", value: 40 },
  { name: "Tue", value: 30 },
  { name: "Wed", value: 60 },
  { name: "Thu", value: 45 },
  { name: "Fri", value: 70 },
  { name: "Sat", value: 35 },
  { name: "Sun", value: 50 },
];

const stockData = [
  { name: "1", value: 12000 },
  { name: "2", value: 13500 },
  { name: "3", value: 12800 },
  { name: "4", value: 14200 },
  { name: "5", value: 15800 },
  { name: "6", value: 15200 },
  { name: "7", value: 16073 },
];

const ContributionCalendar = ({ tasks }: { tasks: Task[] }) => {
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const taskCountsByDate = useMemo(() => {
    const counts: Record<string, number> = {};

    const parse = (value?: string) => {
      if (!value) return null;
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? null : date;
    };

    tasks.forEach((task) => {
      const date = parse(task.completedAt) || parse(task.dueDate);
      if (!date) return;
      const key = format(date, "yyyy-MM-dd");
      counts[key] = (counts[key] || 0) + 1;
    });

    return counts;
  }, [tasks]);

  const gridStart = useMemo(() => {
    const jan1 = new Date(selectedYear, 0, 1);
    const start = new Date(jan1);
    start.setDate(jan1.getDate() - jan1.getDay());
    return start;
  }, [selectedYear]);

  const gridEnd = useMemo(() => {
    const dec31 = new Date(selectedYear, 11, 31);
    const end = new Date(dec31);
    end.setDate(dec31.getDate() + (6 - dec31.getDay()));
    return end;
  }, [selectedYear]);

  const days = useMemo(() => {
    const items: Date[] = [];
    const cursor = new Date(gridStart);
    while (cursor <= gridEnd) {
      items.push(new Date(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return items;
  }, [gridStart, gridEnd]);

  const weeksCount = Math.ceil(days.length / 7);

  const monthMarkers = useMemo(() => {
    const markers: Record<number, string> = {};
    for (let month = 0; month < 12; month += 1) {
      const firstOfMonth = new Date(selectedYear, month, 1);
      const diff = firstOfMonth.getTime() - gridStart.getTime();
      const weekIndex = Math.floor(diff / (7 * 24 * 60 * 60 * 1000));
      markers[weekIndex] = firstOfMonth.toLocaleString("default", { month: "short" });
    }
    return markers;
  }, [selectedYear, gridStart]);

  const yearContributions = useMemo(() => {
    return Object.entries(taskCountsByDate)
      .filter(([key]) => key.startsWith(String(selectedYear)))
      .reduce((sum, [, value]) => sum + value, 0);
  }, [taskCountsByDate, selectedYear]);

  const getIntensityClass = (count: number) => {
    if (count === 0) return "bg-bg border border-black/[0.03]";
    if (count <= 2) return "bg-primary/25";
    if (count <= 4) return "bg-primary/45";
    if (count <= 6) return "bg-primary/70";
    return "bg-primary";
  };

  return (
    <div className="flex flex-col h-full rounded-2xl border border-black/[0.05] p-5 bg-white text-secondary">
      <div className="flex items-center justify-between mb-4 gap-4">
        <h3 className="font-semibold text-2xl tracking-tight">{yearContributions} Work Done in {selectedYear}</h3>
        <div className="flex items-center gap-3">
          <button className="text-xs font-medium text-muted hover:text-secondary transition-colors">Heatmap settings</button>
          <div className="flex items-center gap-1 rounded-lg bg-bg border border-black/[0.03] px-1 py-1">
            <button
              onClick={() => setSelectedYear((prev) => prev - 1)}
              className="w-7 h-7 rounded-md hover:bg-white flex items-center justify-center"
              title="Previous year"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="min-w-[72px] text-center text-sm font-semibold">{selectedYear}</span>
            <button
              onClick={() => setSelectedYear((prev) => prev + 1)}
              className="w-7 h-7 rounded-md hover:bg-white flex items-center justify-center"
              title="Next year"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-black/[0.05] bg-bg p-4 overflow-x-auto">
        <div className="min-w-[760px]">
          <div className="flex items-end gap-2 mb-2">
            <div className="w-8" />
            <div className="grid gap-1" style={{ gridTemplateColumns: `repeat(${weeksCount}, 12px)` }}>
              {Array.from({ length: weeksCount }).map((_, index) => (
                <div key={`month-${index}`} className="h-4 text-[11px] text-muted">
                  {monthMarkers[index] || ""}
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-2">
            <div className="grid grid-rows-7 gap-1 w-8 text-xs text-muted">
              <span />
              <span className="leading-3">Mon</span>
              <span />
              <span className="leading-3">Wed</span>
              <span />
              <span className="leading-3">Fri</span>
              <span />
            </div>

            <div className="grid grid-flow-col grid-rows-7 gap-1">
              {days.map((day) => {
                const key = format(day, "yyyy-MM-dd");
                const count = taskCountsByDate[key] || 0;
                const inYear = day.getFullYear() === selectedYear;

                return (
                  <div
                    key={key}
                    className={`w-3 h-3 rounded-[3px] border border-black/[0.08] ${inYear ? getIntensityClass(count) : "bg-white"}`}
                    title={`${format(day, "MMM d, yyyy")}: ${count} tasks`}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-between items-center mt-4 text-muted">
        <button className="text-sm hover:text-secondary transition-colors">Learn how we count work done</button>
        <div className="flex items-center gap-2 text-sm">
          <span>Less</span>
          <div className="w-3 h-3 rounded-[3px] bg-bg border border-black/[0.08]" />
          <div className="w-3 h-3 rounded-[3px] bg-primary/25 border border-black/[0.08]" />
          <div className="w-3 h-3 rounded-[3px] bg-primary/45 border border-black/[0.08]" />
          <div className="w-3 h-3 rounded-[3px] bg-primary/70 border border-black/[0.08]" />
          <div className="w-3 h-3 rounded-[3px] bg-primary border border-black/[0.08]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
};

const SortableWidget: React.FC<{ id: string, children: React.ReactNode, className: string }> = ({ id, children, className }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`${className} ${isDragging ? 'opacity-50 scale-95 shadow-2xl' : ''} relative group h-full`}
    >
      <div 
        {...attributes} 
        {...listeners} 
        className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10 p-1 bg-white rounded-lg shadow-sm border border-black/[0.03]"
      >
        <GripVertical className="w-4 h-4 text-muted" />
      </div>
      {children}
    </div>
  );
};

const StatusCircle = ({ value, total, label, color }: { value: number, total: number, label: string, color: string }) => {
  const percentage = total > 0 ? (value / total) * 100 : 0;
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bento-card flex flex-col items-center justify-center text-center space-y-4 relative overflow-hidden group hover:scale-[1.02] transition-all duration-300 h-full min-h-[220px]">
      <div className="absolute inset-0 bg-gradient-to-br from-white to-bg/30 opacity-50" />
      <div className="relative w-28 h-28 flex items-center justify-center">
        <div 
          className="absolute inset-0 rounded-full blur-2xl opacity-20 transition-opacity group-hover:opacity-30" 
          style={{ backgroundColor: color }}
        />
        <svg className="w-full h-full -rotate-90 drop-shadow-md relative z-10">
          <circle
            cx="56"
            cy="56"
            r={radius}
            stroke="currentColor"
            strokeWidth="8"
            fill="transparent"
            className="text-bg"
          />
          <motion.circle
            cx="56"
            cy="56"
            r={radius}
            stroke={color}
            strokeWidth="8"
            fill="transparent"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
          <span className="text-3xl font-bold leading-none text-secondary tracking-tighter">{value}</span>
          <span className="text-[10px] text-muted uppercase font-bold mt-1 bg-white/80 px-1.5 py-0.5 rounded-full border border-black/[0.03]">{Math.round(percentage)}%</span>
        </div>
      </div>
      <div className="space-y-1 relative z-10">
        <p className="text-xs font-bold uppercase tracking-widest text-secondary">{label}</p>
        <p className="text-[9px] text-muted font-bold tracking-tight opacity-60">Project Tasks</p>
      </div>
    </div>
  );
};

export default function Dashboard({ onMenuClick, isSidebarOpen, tasks, setTasks }: { onMenuClick: () => void, isSidebarOpen: boolean, tasks: Task[], setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) {
  const navigate = useNavigate();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{id:number; user:string; text:string; time:string}>>([
    { id: 1, user: "Malar", text: "Hey team! Who can help with the API docs?", time: "9:05 AM" },
    { id: 2, user: "Sarah", text: "I can take the first section", time: "9:07 AM" },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [currentUser] = useState("You");
  const chatContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages]);

  const [widgetOrder, setWidgetOrder] = useState<string[]>([
    'task-overview',
    'stats-focus',
    'stats-spent',
    'status-todo',
    'status-in-progress',
    'status-in-review',
    'status-done',
    'annual-profits',
    'contribution-calendar',
    'stocks',
    'rating'
  ]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setWidgetOrder((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
    setActiveId(null);
  };

  const toggleComplete = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { 
      ...t, 
      completed: !t.completed, 
      status: !t.completed ? "done" : "todo",
      completedAt: !t.completed ? new Date().toISOString() : undefined
    } : t));
  };

  const activeTasks = tasks.filter(t => t.source === 'todo' && !t.completed).slice(0, 3);
  const projectTasks = tasks.filter(t => t.source === 'project');

  const widgets: Record<string, { component: React.ReactNode, className: string }> = {
    'task-overview': {
      className: "lg:col-span-6 xl:col-span-4",
      component: (
        <div className="bento-card flex flex-col h-full min-h-[340px]">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="font-bold text-lg text-secondary">Task Overview</h3>
              <p className="text-[10px] text-muted uppercase font-bold tracking-wider mt-1">Manage your daily goals</p>
            </div>
            <button 
              onClick={() => navigate('/todo')}
              className="bg-bg hover:bg-black/[0.05] rounded-lg px-3 py-1.5 text-[10px] font-bold border border-black/[0.03] transition-colors flex items-center gap-1.5"
            >
              View Task <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex-1 space-y-4 overflow-hidden">
            {activeTasks.length > 0 ? (
              activeTasks.map((task) => (
                <div key={task.id} className="group flex items-center gap-4 p-3 rounded-2xl bg-bg/50 border border-black/[0.02] hover:border-primary/20 transition-all">
                  <button 
                    onClick={() => toggleComplete(task.id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all flex-shrink-0 ${
                      task.completed ? 'bg-primary border-primary' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-3 h-3 text-white" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-bold truncate ${task.completed ? 'text-muted/40 line-through' : 'text-secondary'}`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-3 mt-1">
                      {task.dueDate && (
                        <div className="flex items-center gap-1 text-[9px] text-muted font-bold">
                          <Calendar className="w-3 h-3" />
                          <span>{task.dueDate}</span>
                        </div>
                      )}
                      <span className={`text-[8px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded ${
                        task.priority === 'high' ? 'bg-red-500/10 text-red-600' :
                        task.priority === 'medium' ? 'bg-primary/10 text-primary' :
                        'bg-blue-500/10 text-blue-600'
                      }`}>
                        {task.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-2 opacity-40">
                <CheckCircle2 className="w-8 h-8" />
                <p className="text-xs font-bold">All caught up!</p>
              </div>
            )}
          </div>

          <div className="pt-6 mt-auto border-t border-black/[0.03] flex justify-between items-center">
            <div>
              <p className="text-[10px] text-muted uppercase font-bold tracking-wider">Pending tasks</p>
              <p className="text-lg font-bold text-primary">{tasks.filter(t => !t.completed).length}</p>
            </div>
            <button 
              onClick={() => navigate('/todo')}
              className="flex items-center gap-2 text-[10px] font-bold text-primary uppercase tracking-wider hover:translate-x-1 transition-transform"
            >
              Add New Task
              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                <Plus className="w-3 h-3" />
              </div>
            </button>
          </div>
        </div>
      )
    },
    'stats-focus': {
      className: "lg:col-span-3 xl:col-span-4",
      component: (
        <div className="bento-card flex flex-col justify-center h-full min-h-[160px] relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
            <Clock className="w-24 h-24 -mr-8 -mt-8" />
          </div>
          <div className="space-y-4 relative z-10">
            <div className="w-10 h-10 rounded-full bg-bg flex items-center justify-center shadow-sm">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-[10px] text-muted uppercase font-bold tracking-widest">Total focus</p>
              <p className="text-3xl font-bold text-secondary tracking-tighter mt-1">$ 23,194.80</p>
              <div className="flex items-center gap-2 mt-2">
                <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-1.5 py-0.5 rounded">+ 12.5%</span>
                <span className="text-[9px] text-muted font-bold uppercase tracking-tight">vs last week</span>
              </div>
            </div>
          </div>
        </div>
      )
    },
    'stats-spent': {
      className: "lg:col-span-3 xl:col-span-4",
      component: (
        <div className="bento-card flex flex-col h-full min-h-[160px]">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">💬</div>
              <div>
                <p className="text-[10px] uppercase font-bold tracking-widest text-muted">Work Done</p>
                <h3 className="text-lg font-bold text-secondary">Team Chat</h3>
              </div>
            </div>
          </div>

          <div ref={chatContainerRef} className="flex-1 max-h-52 overflow-y-auto space-y-3 p-2 border border-black/[0.04] rounded-xl bg-bg">
            {chatMessages.map((msg) => (
              <div key={msg.id} className={`p-2 rounded-xl ${msg.user === currentUser ? 'bg-primary/10 text-secondary self-end' : 'bg-white text-secondary'}`}>
                <div className="text-[11px] text-muted font-semibold">{msg.user} • {msg.time}</div>
                <div className="text-sm">{msg.text}</div>
              </div>
            ))}
          </div>

          <div className="mt-3 flex gap-2">
            <input
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && chatInput.trim()) {
                  const now = new Date();
                  setChatMessages((prev) => [...prev, {
                    id: Date.now(),
                    user: currentUser,
                    text: chatInput.trim(),
                    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                  }] );
                  setChatInput('');
                }
              }}
              className="flex-1 bg-white border border-black/[0.03] rounded-2xl px-3 py-2 text-sm focus:outline-none"
              placeholder="Type message..."
            />
            <button
              onClick={() => {
                if (!chatInput.trim()) return;
                const now = new Date();
                setChatMessages((prev) => [...prev, {
                  id: Date.now(),
                  user: currentUser,
                  text: chatInput.trim(),
                  time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                }] );
                setChatInput('');
              }}
              className="px-4 py-2 rounded-2xl bg-primary text-white font-bold shadow-sm hover:bg-primary/90 transition-all"
            >Send</button>
          </div>
        </div>
      )
    },
    'status-todo': {
      className: "lg:col-span-3 xl:col-span-3",
      component: (
        <StatusCircle 
          value={projectTasks.filter(t => t.status === 'todo').length} 
          total={projectTasks.length} 
          label="Yet to do" 
          color="#94a3b8" 
        />
      )
    },
    'status-in-progress': {
      className: "lg:col-span-3 xl:col-span-3",
      component: (
        <StatusCircle 
          value={projectTasks.filter(t => t.status === 'in-progress').length} 
          total={projectTasks.length} 
          label="In Progress" 
          color="#3b82f6" 
        />
      )
    },
    'status-in-review': {
      className: "lg:col-span-3 xl:col-span-3",
      component: (
        <StatusCircle 
          value={projectTasks.filter(t => t.status === 'in-review').length} 
          total={projectTasks.length} 
          label="In Review" 
          color="#f59e0b" 
        />
      )
    },
    'status-done': {
      className: "lg:col-span-3 xl:col-span-3",
      component: (
        <StatusCircle 
          value={projectTasks.filter(t => t.status === 'done').length} 
          total={projectTasks.length} 
          label="Done" 
          color="#10b981" 
        />
      )
    },
    'annual-profits': {
      className: "lg:col-span-4 xl:col-span-4",
      component: (
        <div className="bento-card flex flex-col h-full min-h-[300px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-sm text-secondary">Team Work Done</h3>
            <div className="bg-bg rounded-lg px-2 py-1 text-[10px] font-bold">Project % Split</div>
          </div>
          <div className="flex-1 space-y-4 overflow-y-auto pr-1">
            {(() => {
              const contributionMap: Record<string, number> = {};
              const palette = [
                { bar: "#E86B4D", soft: "#FFF0ED" },
                { bar: "#2A9D8F", soft: "#E8F7F5" },
                { bar: "#3B82F6", soft: "#EAF1FF" },
                { bar: "#A855F7", soft: "#F4ECFF" },
                { bar: "#F59E0B", soft: "#FFF8E8" },
              ];

              projectTasks.forEach((task) => {
                task.assignees.forEach((member) => {
                  contributionMap[member] = (contributionMap[member] || 0) + 1;
                });
              });

              const totalContributions = Object.values(contributionMap).reduce((sum, count) => sum + count, 0);
              const rows = Object.entries(contributionMap)
                .map(([member, count], index) => {
                  const theme = palette[index % palette.length];
                  const percent = totalContributions ? Math.round((count / totalContributions) * 100) : 0;
                  return {
                    member,
                    count,
                    percent,
                    bar: theme.bar,
                    soft: theme.soft,
                  };
                })
                .sort((a, b) => b.count - a.count);

              if (rows.length === 0) {
                return (
                  <div className="h-full flex items-center justify-center text-center text-muted text-xs font-bold">
                    No assignees found in project tasks.
                  </div>
                );
              }

              return rows.map((row, idx) => {
                const initials = row.member.replace("@", "").slice(0, 2).toUpperCase() || "TM";
                return (
                  <div key={row.member} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${encodeURIComponent(row.member)}`}
                          alt={row.member}
                          className="w-8 h-8 rounded-full border border-black/[0.05] bg-white"
                        />
                        <div>
                          <p className="text-xs font-bold text-secondary">{row.member}</p>
                          <p className="text-[10px] text-muted">{row.count} tasks</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold"
                          style={{ backgroundColor: row.soft, color: row.bar }}
                        >
                          {initials}
                        </div>
                        <span className="text-xs font-bold" style={{ color: row.bar }}>{row.percent}%</span>
                      </div>
                    </div>

                    <div className="h-2 rounded-full bg-bg overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ backgroundColor: row.bar }}
                        initial={{ width: 0 }}
                        animate={{ width: `${row.percent}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.08 }}
                      />
                    </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      )
    },
    'contribution-calendar': {
      className: "lg:col-span-8 xl:col-span-8",
      component: (
        <div className="bento-card h-full min-h-[300px]">
          <ContributionCalendar tasks={tasks} />
        </div>
      )
    },
    'stocks': {
      className: "lg:col-span-6 xl:col-span-6",
      component: (
        <div className="bento-card space-y-4 h-full min-h-[200px]">
          <div className="flex justify-between items-start">
            <div className="w-8 h-8 rounded-full bg-bg flex items-center justify-center">
              <Share2 className="w-4 h-4" />
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-secondary">$ 16,073.49</p>
              <p className="text-[10px] text-green-500 font-bold">+ 9.3%</p>
            </div>
          </div>
          <div className="h-20">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stockData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E86B4D" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#E86B4D" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="value" stroke="#E86B4D" fillOpacity={1} fill="url(#colorValue)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div>
            <p className="text-xs font-bold text-secondary">Main Stocks</p>
            <p className="text-[10px] text-muted font-bold">Extended & Limited</p>
          </div>
        </div>
      )
    },
    'rating': {
      className: "lg:col-span-6 xl:col-span-6",
      component: (
        <div className="bento-card space-y-4 h-full min-h-[200px]">
          <div className="flex justify-between items-center">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-secondary" />
              <div className="w-1.5 h-1.5 rounded-full bg-muted" />
              <div className="w-1.5 h-1.5 rounded-full bg-muted" />
            </div>
            <Plus className="w-4 h-4 text-muted rotate-45" />
          </div>
          <div className="space-y-2">
            <p className="text-[10px] text-muted uppercase font-bold tracking-wider">Review rating</p>
            <p className="text-sm font-bold leading-tight text-secondary">How is your business management going?</p>
          </div>
          <div className="flex justify-between items-center pt-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-muted hover:bg-secondary hover:text-white transition-colors cursor-pointer border border-black/[0.03] shadow-sm">
                <Menu className="w-3 h-3" />
              </div>
            ))}
          </div>
        </div>
      )
    }
  };

  return (
    <div className="w-full p-[15px] lg:p-[30px] space-y-[30px] bg-bg min-h-screen">
      {/* Top Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pt-4">
        <div className="flex items-center gap-6 pl-24 lg:pl-32">
          <div>
            <h1 className="text-4xl font-bold leading-tight text-secondary tracking-tighter">Dashboard</h1>
            <p className="text-muted mt-1 font-medium text-sm">Welcome back, Malar. Here's your focus for today.</p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <button className="icon-button w-12 h-12">
            <Plus className="w-6 h-6" />
          </button>
          <div className="flex items-center gap-4 bg-white rounded-full px-5 py-2.5 shadow-sm border border-black/[0.03]">
            <img 
              src="https://api.dicebear.com/7.x/avataaars/svg?seed=Dwayne" 
              alt="Avatar" 
              className="w-10 h-10 rounded-full bg-primary/10 border border-black/[0.05]"
            />
            <div className="text-left">
              <div className="text-sm font-bold leading-none text-secondary">Dwayne Tatum</div>
              <div className="text-[10px] text-muted font-bold uppercase tracking-widest mt-1">CEO Assistant</div>
            </div>
          </div>
          <div className="relative flex-1 lg:w-72">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-muted" />
            <input 
              type="text" 
              placeholder="Start searching here..." 
              className="w-full bg-white rounded-full py-4 pl-14 pr-6 text-sm border border-black/[0.03] focus:outline-none focus:ring-4 focus:ring-primary/5 transition-all shadow-sm font-medium"
            />
          </div>
        </div>
      </header>

      {/* Greeting Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-4 flex items-center gap-8">
          <div className="w-24 h-24 rounded-full border-4 border-white bg-white shadow-xl flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-secondary">19</span>
          </div>
          <div className="space-y-1">
            <div className="text-lg font-medium text-muted">Tue,</div>
            <div className="text-lg font-bold text-secondary">December</div>
          </div>
          <button 
            onClick={() => navigate('/todo')}
            className="bg-primary text-white rounded-full px-10 py-4.5 flex items-center gap-4 font-bold shadow-xl shadow-primary/20 hover:scale-105 transition-all text-sm uppercase tracking-widest"
          >
            Show Tasks
            <ArrowRight className="w-5 h-5" />
          </button>
          <button className="icon-button w-12 h-12">
            <Calendar className="w-6 h-6" />
          </button>
        </div>

        <div className="lg:col-span-8 flex items-center justify-between bg-white/60 backdrop-blur-md rounded-[48px] p-10 border border-white shadow-sm">
          <div>
            <h2 className="text-5xl font-bold tracking-tight text-secondary">Hey, Need help? 👋</h2>
            <p className="text-muted text-2xl mt-2 font-medium">Just ask me anything!</p>
          </div>
          <div className="w-20 h-20 rounded-full bg-white shadow-2xl flex items-center justify-center text-secondary hover:scale-110 transition-all cursor-pointer">
            <Mic className="w-8 h-8" />
          </div>
        </div>
      </section>

      {/* Main Bento Grid with DND */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={widgetOrder}
          strategy={rectSortingStrategy}
        >
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-[15px]">
            {widgetOrder.map((id) => (
              <SortableWidget key={id} id={id} className={widgets[id].className}>
                {widgets[id].component}
              </SortableWidget>
            ))}
          </div>
        </SortableContext>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.4',
              },
            },
          }),
        }}>
          {activeId ? (
            <div className={`${widgets[activeId].className} h-full`}>
              <div className="opacity-80 scale-105 shadow-2xl h-full">
                {widgets[activeId].component}
              </div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
