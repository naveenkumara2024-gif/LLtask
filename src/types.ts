export interface Task {
  id: string;
  title: string;
  project?: string;
  dueDate?: string;
  priority: "high" | "medium" | "low";
  status: "todo" | "in-progress" | "in-review" | "done";
  assignees: string[];
  completed: boolean;
  description?: string;
  comments?: number;
  attachments?: number;
  completedAt?: string;
  source: "todo" | "project";
}
