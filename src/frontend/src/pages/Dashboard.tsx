import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  Clock,
  DollarSign,
  FileText,
  TrendingUp,
  Users,
} from "lucide-react";
import { type Variants, motion } from "motion/react";
import { useDashboardStats, useInvoices, useTasks } from "../hooks/useQueries";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(dateStr: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(dateStr));
}

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

interface MetricCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  subtitle: string;
  accentColor: string;
  loading: boolean;
}

function MetricCard({
  title,
  value,
  icon,
  subtitle,
  accentColor,
  loading,
}: MetricCardProps) {
  return (
    <motion.div variants={itemVariants}>
      <Card className="relative overflow-hidden border-border/60 bg-card hover:border-primary/30 transition-colors duration-300">
        <div
          className="absolute inset-0 opacity-5"
          style={{
            background: `radial-gradient(circle at 80% 20%, ${accentColor}, transparent 60%)`,
          }}
        />
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground font-sans tracking-wide uppercase">
            {title}
          </CardTitle>
          <div className="p-2 rounded-lg bg-accent/40">{icon}</div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <Skeleton className="h-8 w-32 mb-2" />
          ) : (
            <div className="text-3xl font-mono font-bold text-foreground glow-text">
              {value}
            </div>
          )}
          <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const { data: tasks, isLoading: tasksLoading } = useTasks();

  const recentInvoices =
    invoices
      ?.slice()
      .sort((a, b) => Number(b.createdAt - a.createdAt))
      .slice(0, 4) ?? [];
  const recentTasks =
    tasks
      ?.slice()
      .sort((a, b) => Number(b.createdAt - a.createdAt))
      .slice(0, 4) ?? [];

  const metrics = [
    {
      title: "Total Revenue",
      value: statsLoading ? "—" : formatCurrency(stats?.totalRevenue ?? 0),
      icon: <DollarSign className="h-4 w-4 text-primary" />,
      subtitle: "Cumulative from paid invoices",
      accentColor: "oklch(0.78 0.15 195)",
    },
    {
      title: "Total Customers",
      value: statsLoading ? "—" : String(stats?.totalCustomers ?? 0),
      icon: <Users className="h-4 w-4 text-chart-2" />,
      subtitle: "Active accounts in system",
      accentColor: "oklch(0.72 0.14 155)",
    },
    {
      title: "Open Tasks",
      value: statsLoading ? "—" : String(stats?.openTasks ?? 0),
      icon: <CheckSquare className="h-4 w-4 text-chart-4" />,
      subtitle: "Pending and in-progress work",
      accentColor: "oklch(0.68 0.18 285)",
    },
    {
      title: "Pending Invoices",
      value: statsLoading ? "—" : String(stats?.pendingInvoices ?? 0),
      icon: <FileText className="h-4 w-4 text-chart-5" />,
      subtitle: "Awaiting payment",
      accentColor: "oklch(0.65 0.22 25)",
    },
  ];

  return (
    <motion.div
      className="space-y-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl font-display font-bold text-foreground tracking-tight">
          Dashboard
        </h1>
        <p className="text-muted-foreground mt-1">Your business at a glance.</p>
      </motion.div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.title} {...metric} loading={statsLoading} />
        ))}
      </div>

      {/* Activity Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Invoices */}
        <motion.div variants={itemVariants}>
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-display">
                  Recent Invoices
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {invoicesLoading ? (
                ["sk-inv-1", "sk-inv-2", "sk-inv-3"].map((k) => (
                  <div
                    key={k}
                    className="flex items-center justify-between py-2"
                  >
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-5 w-20" />
                  </div>
                ))
              ) : recentInvoices.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  No invoices yet
                </div>
              ) : (
                recentInvoices.map((inv) => (
                  <div
                    key={String(inv.id)}
                    className="flex items-center justify-between py-2 border-b border-border/40 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground truncate max-w-[180px]">
                        {inv.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Due {formatDate(inv.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-semibold">
                        {formatCurrency(inv.amount)}
                      </span>
                      {inv.status === "paid" ? (
                        <Badge className="bg-success/10 text-success border-success/20 text-[10px] px-2">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Paid
                        </Badge>
                      ) : (
                        <Badge className="bg-warning/10 text-warning border-warning/20 text-[10px] px-2">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Tasks */}
        <motion.div variants={itemVariants}>
          <Card className="border-border/60">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <CheckSquare className="h-4 w-4 text-primary" />
                <CardTitle className="text-base font-display">
                  Recent Tasks
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {tasksLoading ? (
                ["sk-task-1", "sk-task-2", "sk-task-3"].map((k) => (
                  <div
                    key={k}
                    className="flex items-center justify-between py-2"
                  >
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-5 w-16" />
                  </div>
                ))
              ) : recentTasks.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground text-sm">
                  No tasks yet
                </div>
              ) : (
                recentTasks.map((task) => (
                  <div
                    key={String(task.id)}
                    className="flex items-center justify-between py-2 border-b border-border/40 last:border-0"
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground truncate max-w-[180px]">
                        {task.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Due {formatDate(task.dueDate)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {task.priority === "high" && (
                        <Badge className="bg-destructive/10 text-destructive border-destructive/20 text-[10px] px-2">
                          <AlertCircle className="h-3 w-3 mr-1" />
                          High
                        </Badge>
                      )}
                      {task.priority === "medium" && (
                        <Badge className="bg-warning/10 text-warning border-warning/20 text-[10px] px-2">
                          Medium
                        </Badge>
                      )}
                      {task.priority === "low" && (
                        <Badge className="bg-info/10 text-info border-info/20 text-[10px] px-2">
                          Low
                        </Badge>
                      )}
                      <Badge
                        variant="outline"
                        className={`text-[10px] px-2 ${
                          task.status === "done"
                            ? "border-success/30 text-success"
                            : task.status === "in-progress"
                              ? "border-primary/30 text-primary"
                              : "border-border text-muted-foreground"
                        }`}
                      >
                        {task.status === "todo"
                          ? "To Do"
                          : task.status === "in-progress"
                            ? "In Progress"
                            : "Done"}
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
