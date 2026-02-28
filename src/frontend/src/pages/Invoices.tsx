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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  type Invoice,
  useCreateInvoice,
  useCustomers,
  useDeleteInvoice,
  useInvoices,
  useMarkInvoicePaid,
  useUpdateInvoice,
} from "../hooks/useQueries";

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

interface InvoiceFormData {
  title: string;
  customerId: string;
  amount: string;
  dueDate: string;
}

const EMPTY_FORM: InvoiceFormData = {
  title: "",
  customerId: "",
  amount: "",
  dueDate: "",
};

function InvoiceModal({
  open,
  onClose,
  invoice,
}: {
  open: boolean;
  onClose: () => void;
  invoice: Invoice | null;
}) {
  const { data: customers } = useCustomers();
  const [form, setForm] = useState<InvoiceFormData>(
    invoice
      ? {
          title: invoice.title,
          customerId: String(invoice.customerId),
          amount: String(invoice.amount),
          dueDate: invoice.dueDate,
        }
      : EMPTY_FORM,
  );
  const createMutation = useCreateInvoice();
  const updateMutation = useUpdateInvoice();
  const isPending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number.parseFloat(form.amount);
    if (Number.isNaN(amount) || amount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    const customerId = BigInt(form.customerId);
    try {
      if (invoice) {
        await updateMutation.mutateAsync({
          id: invoice.id,
          title: form.title,
          customerId,
          amount,
          dueDate: form.dueDate,
        });
        toast.success("Invoice updated");
      } else {
        await createMutation.mutateAsync({
          title: form.title,
          customerId,
          amount,
          dueDate: form.dueDate,
        });
        toast.success("Invoice created");
      }
      onClose();
    } catch {
      toast.error("Something went wrong");
    }
  };

  const update =
    (field: keyof InvoiceFormData) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="bg-card border-border/60 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {invoice ? "Edit Invoice" : "Create Invoice"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="inv-title">Invoice Title</Label>
            <Input
              id="inv-title"
              value={form.title}
              onChange={update("title")}
              placeholder="Q2 Software License"
              required
              className="bg-background border-border/60"
            />
          </div>
          <div className="space-y-2">
            <Label>Customer</Label>
            <Select
              value={form.customerId}
              onValueChange={(v) =>
                setForm((prev) => ({ ...prev, customerId: v }))
              }
            >
              <SelectTrigger className="bg-background border-border/60">
                <SelectValue placeholder="Select customer…" />
              </SelectTrigger>
              <SelectContent className="bg-popover border-border/60">
                {(customers ?? []).map((c) => (
                  <SelectItem key={String(c.id)} value={String(c.id)}>
                    {c.name} — {c.company}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="inv-amount">Amount ($)</Label>
              <Input
                id="inv-amount"
                type="number"
                min="0"
                step="0.01"
                value={form.amount}
                onChange={update("amount")}
                placeholder="4800"
                required
                className="bg-background border-border/60"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="inv-due">Due Date</Label>
              <Input
                id="inv-due"
                type="date"
                value={form.dueDate}
                onChange={update("dueDate")}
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
              disabled={isPending || !form.customerId}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {invoice ? "Save Changes" : "Create Invoice"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const rowVariants = {
  hidden: { opacity: 0, x: -8 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.3 } },
};

export default function Invoices() {
  const { data: invoices, isLoading } = useInvoices();
  const { data: customers } = useCustomers();
  const markPaidMutation = useMarkInvoicePaid();
  const deleteMutation = useDeleteInvoice();

  const [tab, setTab] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editInvoice, setEditInvoice] = useState<Invoice | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Invoice | null>(null);

  const customerMap = new Map(
    (customers ?? []).map((c) => [String(c.id), c.name]),
  );

  const filtered = (invoices ?? []).filter((inv) => {
    if (tab === "paid") return inv.status === "paid";
    if (tab === "unpaid") return inv.status !== "paid";
    return true;
  });

  const totalRevenue = filtered.reduce(
    (sum, inv) => (inv.status === "paid" ? sum + inv.amount : sum),
    0,
  );
  const totalPending = filtered.reduce(
    (sum, inv) => (inv.status !== "paid" ? sum + inv.amount : sum),
    0,
  );

  const openAdd = () => {
    setEditInvoice(null);
    setModalOpen(true);
  };
  const openEdit = (inv: Invoice) => {
    setEditInvoice(inv);
    setModalOpen(true);
  };
  const closeModal = () => {
    setModalOpen(false);
    setEditInvoice(null);
  };

  const handleMarkPaid = async (inv: Invoice) => {
    try {
      await markPaidMutation.mutateAsync(inv.id);
      toast.success("Invoice marked as paid");
    } catch {
      toast.error("Failed to update invoice");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteMutation.mutateAsync(deleteTarget.id);
      toast.success("Invoice deleted");
    } catch {
      toast.error("Failed to delete invoice");
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <motion.div
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">
            Invoices
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            {isLoading ? "Loading…" : `${invoices?.length ?? 0} total invoices`}
          </p>
        </div>
        <Button
          onClick={openAdd}
          className="bg-primary text-primary-foreground hover:bg-primary/90 self-start sm:self-auto"
        >
          <Plus className="mr-2 h-4 w-4" />
          Create Invoice
        </Button>
      </div>

      {/* Summary mini-cards */}
      <div className="grid grid-cols-2 gap-4 max-w-sm">
        <div className="bg-card border border-border/60 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-success" />
            Collected
          </div>
          <div className="font-mono font-bold text-lg text-success">
            {formatCurrency(totalRevenue)}
          </div>
        </div>
        <div className="bg-card border border-border/60 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
            <Clock className="h-3.5 w-3.5 text-warning" />
            Outstanding
          </div>
          <div className="font-mono font-bold text-lg text-warning">
            {formatCurrency(totalPending)}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="bg-muted/40 border border-border/40">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="paid">Paid</TabsTrigger>
          <TabsTrigger value="unpaid">Unpaid</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Table */}
      <div className="rounded-xl border border-border/60 overflow-hidden bg-card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/60 bg-muted/30">
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Title
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden sm:table-cell">
                  Customer
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Amount
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3 hidden md:table-cell">
                  Due Date
                </th>
                <th className="text-left text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Status
                </th>
                <th className="text-right text-xs font-medium text-muted-foreground uppercase tracking-wider px-4 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <motion.tbody
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {isLoading ? (
                ["sk-inv-1", "sk-inv-2", "sk-inv-3", "sk-inv-4"].map((k) => (
                  <tr key={k} className="border-b border-border/40">
                    <td className="px-4 py-3">
                      <Skeleton className="h-4 w-36" />
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <Skeleton className="h-4 w-28" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Skeleton className="h-4 w-20 ml-auto" />
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <Skeleton className="h-4 w-24" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-5 w-16" />
                    </td>
                    <td className="px-4 py-3">
                      <Skeleton className="h-8 w-24 ml-auto" />
                    </td>
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="text-center py-12 text-muted-foreground"
                  >
                    <FileText className="h-8 w-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm">No invoices found</p>
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => (
                  <motion.tr
                    key={String(inv.id)}
                    variants={rowVariants}
                    className="border-b border-border/40 last:border-0 hover:bg-accent/20 transition-colors"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium truncate max-w-[150px]">
                          {inv.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {customerMap.get(String(inv.customerId)) ?? "Unknown"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="font-mono text-sm font-semibold">
                        {formatCurrency(inv.amount)}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell">
                      <span className="text-sm text-muted-foreground">
                        {formatDate(inv.dueDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {inv.status === "paid" ? (
                        <Badge className="bg-success/10 text-success border border-success/20 text-[10px]">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Paid
                        </Badge>
                      ) : (
                        <Badge className="bg-warning/10 text-warning border border-warning/20 text-[10px]">
                          <Clock className="h-3 w-3 mr-1" />
                          Pending
                        </Badge>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {inv.status !== "paid" && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs hover:bg-success/10 hover:text-success"
                            onClick={() => handleMarkPaid(inv)}
                            disabled={markPaidMutation.isPending}
                          >
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Paid
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 hover:bg-accent hover:text-primary"
                          onClick={() => openEdit(inv)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setDeleteTarget(inv)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </motion.tbody>
          </table>
        </div>
      </div>

      <InvoiceModal
        open={modalOpen}
        onClose={closeModal}
        invoice={editInvoice}
      />

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
      >
        <AlertDialogContent className="bg-card border-border/60">
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Invoice</AlertDialogTitle>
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
