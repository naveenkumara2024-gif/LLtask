import React, { useState, useCallback, useEffect } from "react";
import { 
  Plus, 
  MoreVertical, 
  MessageSquare, 
  Paperclip, 
  Clock,
  LayoutGrid,
  List,
  Kanban as KanbanIcon,
  Zap,
  GripVertical,
  Users
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import ShareModal from "../components/ui/ShareModal";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  rectIntersection,
  CollisionDetection,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragStartEvent,
  DragOverEvent,
  DragEndEvent,
  useDroppable,
  defaultDropAnimationSideEffects,
  closestCenter,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { Task } from "../types";

interface Column {
  id: string;
  title: string;
  taskIds: string[];
}

const initialColumns: Column[] = [
  { id: "todo", title: "To Do", taskIds: [] },
  { id: "in-progress", title: "In Progress", taskIds: [] },
  { id: "in-review", title: "Review", taskIds: [] },
  { id: "done", title: "Done", taskIds: [] },
];

const SortableTaskCard: React.FC<{ task: Task; isOverlay?: boolean }> = ({ task, isOverlay = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: task.id,
    data: {
      type: "Task",
      task,
    },
  });

  const style = {
    transition,
    transform: CSS.Translate.toString(transform),
  };

  if (isDragging && !isOverlay) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="bg-bg border-2 border-dashed border-black/5 p-4 rounded-3xl h-[120px] opacity-50"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white border border-black/[0.03] p-5 rounded-[24px] shadow-sm hover:shadow-md transition-all cursor-grab active:cursor-grabbing group relative ${isOverlay ? 'shadow-2xl ring-2 ring-primary/50' : ''}`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`px-2 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider ${
          task.priority === "high" ? "bg-red-500/10 text-red-600" :
          task.priority === "medium" ? "bg-primary/10 text-primary" :
          "bg-blue-500/10 text-blue-600"
        }`}>
          {task.priority}
        </div>
        <div className="flex items-center gap-2">
          <GripVertical className="w-3.5 h-3.5 text-muted/30 group-hover:text-muted transition-colors" />
          <button className="opacity-0 group-hover:opacity-100 transition-opacity">
            <MoreVertical className="w-4 h-4 text-muted" />
          </button>
        </div>
      </div>
      
      <h4 className="text-sm font-bold mb-5 leading-snug text-secondary">{task.title}</h4>
      
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 text-[10px] text-muted font-bold">
          <div className="flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>{task.comments || 0}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Paperclip className="w-3.5 h-3.5" />
            <span>{task.attachments || 0}</span>
          </div>
        </div>
        <img 
          src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${task.id}`} 
          alt="Assignee" 
          className="w-6 h-6 rounded-full bg-bg border border-white shadow-sm"
        />
      </div>
    </div>
  );
}

function DroppableColumn({ column, children }: { column: Column; children: React.ReactNode }) {
  const { setNodeRef } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  return (
    <div ref={setNodeRef} className="flex-1 bg-black/[0.01] rounded-[32px] p-2 min-h-[400px]">
      {children}
    </div>
  );
}

export default function Projects({ onMenuClick, isSidebarOpen, tasks, setTasks }: { onMenuClick: () => void, isSidebarOpen: boolean, tasks: Task[], setTasks: React.Dispatch<React.SetStateAction<Task[]>> }) {
  const [columns, setColumns] = useState<Column[]>(() => {
    const cols = initialColumns.map(c => ({ ...c, taskIds: [] }));
    tasks.forEach(task => {
      const col = cols.find(c => c.id === task.status);
      if (col) {
        col.taskIds.push(task.id);
      }
    });
    return cols;
  });
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Sync columns when tasks change externally
  useEffect(() => {
    setColumns(prev => {
      const newCols = initialColumns.map(c => ({ ...c, taskIds: [] }));
      tasks.forEach(task => {
        const colId = task.status;
        const col = newCols.find(c => c.id === colId);
        if (col) {
          col.taskIds.push(task.id);
        }
      });
      return newCols;
    });
  }, [tasks]);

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

  const collisionDetectionStrategy: CollisionDetection = useCallback(
    (args) => {
      // First, try to find a collision with a task using rectIntersection
      const rectCollisions = rectIntersection(args);
      if (rectCollisions.length > 0) {
        return rectCollisions;
      }

      // If no task is found, use closestCorners to find the nearest column
      return closestCorners(args);
    },
    []
  );

  const findColumnOfTask = (taskId: string) => {
    return columns.find((col) => col.taskIds.includes(taskId));
  };

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find(t => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    if (activeId === overId) return;

    setColumns((prev) => {
      const activeCol = prev.find(col => col.taskIds.includes(activeId));
      const overCol = prev.find(col => col.taskIds.includes(overId)) || prev.find(col => col.id === overId);

      if (!activeCol || !overCol || activeCol.id === overCol.id) return prev;

      const activeTaskIds = [...activeCol.taskIds];
      const overTaskIds = [...overCol.taskIds];

      const activeIndex = activeTaskIds.indexOf(activeId);
      if (activeIndex !== -1) {
        activeTaskIds.splice(activeIndex, 1);
      }

      const overIndex = overCol.taskIds.includes(overId)
        ? overTaskIds.indexOf(overId)
        : overTaskIds.length;

      overTaskIds.splice(overIndex, 0, activeId);

      return prev.map((col) => {
        if (col.id === activeCol.id) return { ...col, taskIds: activeTaskIds };
        if (col.id === overCol.id) return { ...col, taskIds: overTaskIds };
        return col;
      });
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    setColumns((prev) => {
      const activeCol = prev.find(col => col.taskIds.includes(activeId));
      const overCol = prev.find(col => col.taskIds.includes(overId)) || prev.find(col => col.id === overId);

      if (!activeCol || !overCol) return prev;

      const activeIndex = activeCol.taskIds.indexOf(activeId);
      const overIndex = overCol.taskIds.includes(overId) 
        ? overCol.taskIds.indexOf(overId) 
        : overCol.taskIds.length;

      if (activeCol.id === overCol.id) {
        if (activeIndex !== overIndex) {
          return prev.map((col) => {
            if (col.id === activeCol.id) {
              return {
                ...col,
                taskIds: arrayMove(col.taskIds, activeIndex, overIndex),
              };
            }
            return col;
          });
        }
        return prev;
      } else {
        // Finalize cross-column move
        setTasks(tPrev => tPrev.map(t => {
          if (t.id === activeId) {
            const isDone = overCol.id === "done";
            return { 
              ...t, 
              status: overCol.id as any, 
              completed: isDone,
              completedAt: isDone ? new Date().toISOString() : undefined
            };
          }
          return t;
        }));

        const activeTaskIds = [...activeCol.taskIds];
        const overTaskIds = [...overCol.taskIds];
        
        const aIdx = activeTaskIds.indexOf(activeId);
        if (aIdx !== -1) activeTaskIds.splice(aIdx, 1);
        
        overTaskIds.splice(overIndex, 0, activeId);

        return prev.map(col => {
          if (col.id === activeCol.id) return { ...col, taskIds: activeTaskIds };
          if (col.id === overCol.id) return { ...col, taskIds: overTaskIds };
          return col;
        });
      }
    });
  };

  const addTaskToColumn = (columnId: string) => {
    const isDone = columnId === "done";
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: "New Task",
      priority: "medium",
      status: columnId as any,
      assignees: [],
      completed: isDone,
      completedAt: isDone ? new Date().toISOString() : undefined,
      description: "",
      comments: 0,
      attachments: 0,
      source: "project",
    };
    setTasks(prev => [newTask, ...prev]);
    toast.success("Task added to " + columnId);
  };

  return (
    <div className="p-10 h-full flex flex-col space-y-10 overflow-hidden bg-bg">
      <header className="flex justify-between items-center flex-shrink-0 pt-0">
        <div className="flex items-center gap-6 pl-40">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-secondary">Project Alpha</h1>
            <div className="flex items-center gap-4 mt-1">
              <div className="flex -space-x-2">
                {[1, 2, 3, 4, 5].map((i) => (
                  <img 
                    key={i} 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${i + 20}`} 
                    className="w-8 h-8 rounded-full border-2 border-white bg-bg shadow-sm" 
                    alt="Team member"
                  />
                ))}
                <div className="w-8 h-8 rounded-full border-2 border-white bg-primary flex items-center justify-center text-[10px] font-bold text-white shadow-sm">+3</div>
              </div>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-1.5 text-xs font-bold text-muted uppercase tracking-wider">
                <Clock className="w-3.5 h-3.5" />
                <span>Due in 12 days</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex bg-white shadow-sm border border-black/[0.03] p-1.5 rounded-2xl">
            <button className="p-2 bg-secondary text-white rounded-xl shadow-md"><KanbanIcon className="w-4 h-4" /></button>
            <button className="p-2 text-muted hover:text-secondary transition-colors"><List className="w-4 h-4" /></button>
            <button className="p-2 text-muted hover:text-secondary transition-colors"><LayoutGrid className="w-4 h-4" /></button>
          </div>
          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="bg-white hover:bg-black/[0.02] text-secondary font-bold px-6 py-3.5 rounded-full text-sm transition-all flex items-center gap-2 border border-black/[0.03] shadow-sm"
          >
            <Users className="w-4 h-4" />
            Share
          </button>
          <button 
            onClick={() => addTaskToColumn("todo")}
            className="bg-primary hover:scale-105 text-white font-bold px-6 py-3.5 rounded-full text-sm transition-all flex items-center gap-2 shadow-lg shadow-primary/20"
          >
            <Plus className="w-5 h-5" />
            New Task
          </button>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetectionStrategy}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="flex-1 flex gap-8 overflow-x-auto pb-6">
          {columns.map((column) => (
            <div key={column.id} className="w-80 flex-shrink-0 flex flex-col gap-6">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-xs uppercase tracking-widest text-muted">{column.title}</h3>
                  <span className="text-[10px] font-bold bg-white shadow-sm border border-black/[0.03] px-2 py-0.5 rounded-full text-secondary">{column.taskIds.length}</span>
                </div>
                <button 
                  onClick={() => addTaskToColumn(column.id)}
                  className="icon-button w-8 h-8"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <DroppableColumn column={column}>
                <SortableContext
                  id={column.id}
                  items={column.taskIds}
                  strategy={verticalListSortingStrategy}
                >
                  <div className="space-y-4 h-full">
                    {column.taskIds.map((taskId) => {
                      const task = tasks.find(t => t.id === taskId);
                      return task ? <SortableTaskCard key={taskId} task={task} /> : null;
                    })}
                    {column.taskIds.length === 0 && (
                      <div className="h-full flex items-center justify-center text-muted/20 border-2 border-dashed border-black/[0.03] rounded-[32px] pointer-events-none">
                        <span className="text-[10px] uppercase tracking-widest font-bold">Drop here</span>
                      </div>
                    )}
                  </div>
                </SortableContext>
              </DroppableColumn>
              
              <button 
                onClick={() => addTaskToColumn(column.id)}
                className="w-full py-4 border-2 border-dashed border-black/[0.03] rounded-[32px] text-muted/40 hover:text-primary hover:border-primary/20 hover:bg-primary/5 transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Add Card
              </button>
            </div>
          ))}
          <button className="w-80 flex-shrink-0 h-14 border-2 border-dashed border-black/[0.03] rounded-[32px] text-muted/40 hover:text-primary hover:border-primary/20 hover:bg-primary/5 transition-all text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2">
            <Plus className="w-4 h-4" />
            Add Column
          </button>
        </div>

        <DragOverlay dropAnimation={{
          sideEffects: defaultDropAnimationSideEffects({
            styles: {
              active: {
                opacity: '0.5',
              },
            },
          }),
        }}>
          {activeTask ? (
            <SortableTaskCard task={activeTask} isOverlay />
          ) : null}
        </DragOverlay>
      </DndContext>

      <ShareModal 
        isOpen={isShareModalOpen} 
        onClose={() => setIsShareModalOpen(false)} 
        title="Project Workspace" 
      />
    </div>
  );
}
