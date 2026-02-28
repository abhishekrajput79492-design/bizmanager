import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckSquare,
  ChevronRight,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type Task,
  useCreateTask,
  useDeleteTask,
  useTasks,
  useUpdateTask,
  useUpdateTaskStatus,
} from "../hooks/useQueries";

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(dateStr));
}

const STATUSES = [
  { id: "todo", label: "To Do", color: "border-border text-muted-foreground" },
  {
    id: "in-progress",
    label: "In Progress",
    color: "border-primary/40 text-primary",
  },
  { id: "done", label: "Done", color: "border-success/40 text-success" },
];

const NEXT_STATUS: Record<string, string> = {
  todo: "in-progress",
  "in-progress": "done",
  done: "todo",
};
const PREV_STATUS: Record<string, string> = {
  todo: "done",
  "in-progress": "todo",
  done: "in-progress",
};

function PriorityBadge({ priority }: { priority: string }) {
  if (priority === "high")
    return (
      <Badge className="bg-destructive/10 text-destructive border border-destructive/20 text-[10px] px-1.5 py-0">
        <AlertCircle className="h-2.5 w-2.5 mr-0.5" />
        High
      </Badge>
    );
  if (priority === "medium")
    return (
      <Badge className="bg-warning/10 text-warning border border-warning/20 text-[10px] px-1.5 py-0">
        Medium
      </Badge>
    );
  return (
    <Badge className="bg-info/10 text-[oklch(0.7_0.14_220)] border border-[oklch(0.7_0.14_220)/0.2] text-[10px] px-1.5 py-0">
      Low
    </Badge>
  );
}

interface TaskFormData {
  title: string;
  description: string;
  priority: string;
  dueDate: string;
}
const EMPTY_FORM: TaskFormData = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: "",
};

function TaskModal({
  open,
  onClose,
  task,
}: { open: boolean; onClose: () => void; task: Task | null }) {
  const [form, setForm] = useState<TaskFormData>(
    task
      ? {
          title: task.title,
          description: task.description,
          priority: task.priority,
          dueDate: task.dueDate,
        }
      : EMPTY_FORM,
  );
  const createMutation = useCreateTask();
  const updateMutation = useUpdateTask();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (task) {
        await updateMutation.mutateAsync({ id: task.id, ...form });
        toast.success("Task updated");
      } else {
        await createMutation.mutateAsync(form);
        toast.success("Task created");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-card border-border/60 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {task ? "Edit Task" : "Add Task"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="task-title">Title</Label>
            <Input
              id="task-title"
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Finalize Q2 budget proposal"
              required
              className="bg-background border-border/60"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="task-desc">Description</Label>
            <Textarea
              id="task-desc"
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
              placeholder="Describe the task…"
              className="bg-background border-border/60 resize-none"
              rows={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select
                value={form.priority}
                onValueChange={(v) => setForm((p) => ({ ...p, priority: v }))}
              >
                <SelectTrigger className="bg-background border-border/60">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-popover border-border/60">
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="task-due">Due Date</Label>
              <Input
                id="task-due"
                type="date"
                value={form.dueDate}
                onChange={(e) =>
                  setForm((p) => ({ ...p, dueDate: e.target.value }))
                }
                required
                className="bg-background border-border/60"
              />
            </div>
          </div>
          <DialogFooter className="pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              disabled={isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {task ? "Save Changes" : "Add Task"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function TaskCard({
  task,
  onEdit,
  onDelete,
  onMoveNext,
  onMovePrev,
  isMoving,
}: {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onMoveNext: () => void;
  onMovePrev: () => void;
  isMoving: boolean;
}) {
  const nextLabel = NEXT_STATUS[task.status];
  const labelMap: Record<string, string> = {
    todo: "To Do",
    "in-progress": "In Progress",
    done: "Done",
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className="bg-background border border-border/60 rounded-xl p-4 group hover:border-primary/30 transition-colors duration-200"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <h3 className="text-sm font-semibold text-foreground leading-snug line-clamp-2">
          {task.title}
        </h3>
        <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 hover:bg-accent hover:text-primary"
            onClick={onEdit}
          >
            <Pencil className="h-3 w-3" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="h-6 w-6 hover:bg-destructive/10 hover:text-destructive"
            onClick={onDelete}
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>
      {task.description && (
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
          {task.description}
        </p>
      )}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <PriorityBadge priority={task.priority} />
          <span className="text-[10px] text-muted-foreground">
            Due {formatDate(task.dueDate)}
          </span>
        </div>
      </div>
      {task.status !== "done" && (
        <div className="mt-3 pt-3 border-t border-border/40">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-2 w-full text-[11px] text-primary hover:bg-accent/40 justify-between"
            onClick={onMoveNext}
            disabled={isMoving}
          >
            {isMoving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                Move to {labelMap[nextLabel]}
                <ChevronRight className="h-3 w-3" />
              </>
            )}
          </Button>
        </div>
      )}
      {task.status === "done" && (
        <div className="mt-3 pt-3 border-t border-border/40">
          <Button
            size="sm"
            variant="ghost"
            className="h-6 px-2 w-full text-[11px] text-muted-foreground hover:bg-accent/40 justify-between"
            onClick={onMovePrev}
            disabled={isMoving}
          >
            {isMoving ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <>
                Reopen as In Progress
                <ChevronRight className="h-3 w-3 rotate-180" />
              </>
            )}
          </Button>
        </div>
      )}
    </motion.div>
  );
}

export default function Tasks() {
  const { data: tasks, isLoading } = useTasks();
  const updateStatusMutation = useUpdateTaskStatus();
  const deleteMutation = useDeleteTask();

  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Task | null>(null);
  const [movingId, setMovingId] = useState<string | null>(null);

  const openAdd = () => {
    setEditTask(null);
    setModalOpen(true);
  };
  const openEdit = (t: Task) => {
    setEditTask(t);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditTask(null);
  };

  const moveTask = async (task: Task, direction: "next" | "prev") => {
    const newStatus =
      direction === "next"
        ? NEXT_STATUS[task.status]
        : PREV_STATUS[task.status];
    setMovingId(String(task.id));
    try {
      await updateStatusMutation.mutateAsync({
        id: task.id,
        status: newStatus,
      });
      toast.success(
        `Moved to ${newStatus === "todo" ? "To Do" : newStatus === "in-progress" ? "In Progress" : "Done"}`,
      );
    } catch {
      toast.error("Failed to move task");
    } finally {
      setMovingId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Task deleted");
    } catch {
      toast.error("Failed to delete");
    } finally {
      setDeleteTarget(null);
    }
  };

  const getColumnTasks = (status: string) =>
    (tasks ?? [])
      .filter((t) => t.status === status)
      .sort((a, b) => Number(b.createdAt - a.createdAt));

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Tasks
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isLoading ? "Loading…" : `${tasks?.length ?? 0} total tasks`}
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 self-start sm:self-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Add Task
        </Button>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STATUSES.map((col) => {
          const colTasks = getColumnTasks(col.id);
          return (
            <div key={col.id} className="flex flex-col gap-3">
              {/* Column Header */}
              <div
                className={`flex items-center justify-between px-3 py-2 rounded-xl border bg-card/40 ${col.color}`}
              >
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-3.5 w-3.5" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    {col.label}
                  </span>
                </div>
                <span className="font-mono text-xs font-bold bg-background rounded-full px-2 py-0.5 text-foreground">
                  {isLoading ? "—" : colTasks.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex flex-col gap-2 min-h-[120px]">
                {isLoading ? (
                  [`sk-${col.id}-1`, `sk-${col.id}-2`].map((k) => (
                    <div
                      key={k}
                      className="bg-card border border-border/60 rounded-xl p-4 space-y-2"
                    >
                      <Skeleton className="h-4 w-full" />
                      <Skeleton className="h-3 w-2/3" />
                      <div className="flex gap-2">
                        <Skeleton className="h-4 w-12" />
                        <Skeleton className="h-4 w-16" />
                      </div>
                    </div>
                  ))
                ) : colTasks.length === 0 ? (
                  <div className="flex-1 flex items-center justify-center py-8 text-muted-foreground text-xs border border-dashed border-border/40 rounded-xl">
                    No tasks here
                  </div>
                ) : (
                  <AnimatePresence mode="popLayout">
                    {colTasks.map((task) => (
                      <TaskCard
                        key={String(task.id)}
                        task={task}
                        onEdit={() => openEdit(task)}
                        onDelete={() => setDeleteTarget(task)}
                        onMoveNext={() => moveTask(task, "next")}
                        onMovePrev={() => moveTask(task, "prev")}
                        isMoving={movingId === String(task.id)}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <TaskModal open={modalOpen} onClose={closeModal} task={editTask} />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              Delete <strong>{deleteTarget?.title}</strong>? This cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {deleteMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </motion.div>
  );
}
