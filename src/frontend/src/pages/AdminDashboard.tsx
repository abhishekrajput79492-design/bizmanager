import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  BarChart2,
  Bell,
  CalendarDays,
  ChevronDown,
  Eye,
  FileText,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Settings,
  Trash2,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useAddNotice,
  useAddService,
  useAllAppointments,
  useAllNotices,
  useAllServiceRequests,
  useIsAdmin,
  useServices,
  useStats,
  useToggleNotice,
  useUpdateAppointmentStatus,
  useUpdateService,
  useUpdateServiceRequestStatus,
} from "../hooks/useQueries";
import type {
  Appointment,
  Notice,
  Service,
  ServiceRequest,
} from "../hooks/useQueries";

// ─── Status Badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; className: string }> = {
    Pending: {
      label: "Pending",
      className: "bg-amber-100 text-amber-800 border-amber-200",
    },
    InProgress: {
      label: "In Progress",
      className: "bg-blue-100 text-blue-800 border-blue-200",
    },
    Completed: {
      label: "Completed",
      className: "bg-green-100 text-green-800 border-green-200",
    },
    Rejected: {
      label: "Rejected",
      className: "bg-red-100 text-red-800 border-red-200",
    },
    Scheduled: {
      label: "Scheduled",
      className:
        "bg-[oklch(0.93_0.04_255/0.5)] text-[oklch(0.28_0.12_255)] border-[oklch(0.28_0.12_255/0.2)]",
    },
    Cancelled: {
      label: "Cancelled",
      className: "bg-red-100 text-red-800 border-red-200",
    },
  };
  const config = map[status] ?? {
    label: status,
    className: "bg-muted text-muted-foreground",
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs font-medium ${config.className}`}
    >
      {config.label}
    </Badge>
  );
}

// ─── Requests Tab ─────────────────────────────────────────────────────────────

function RequestsTab() {
  const { data: requests = [], isLoading } = useAllServiceRequests();
  const updateStatus = useUpdateServiceRequestStatus();
  const [filterStatus, setFilterStatus] = useState("all");
  const [editingId, setEditingId] = useState<bigint | null>(null);
  const [editForm, setEditForm] = useState({ status: "", remarks: "" });

  const filtered =
    filterStatus === "all"
      ? requests
      : requests.filter((r) => r.status === filterStatus);

  const startEdit = (req: ServiceRequest) => {
    setEditingId(req.id);
    setEditForm({ status: req.status, remarks: req.remarks });
  };

  const saveEdit = async (id: bigint) => {
    try {
      await updateStatus.mutateAsync({
        id,
        status: editForm.status,
        remarks: editForm.remarks,
      });
      toast.success("Request status updated.");
      setEditingId(null);
    } catch {
      toast.error("Failed to update status.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="InProgress">In Progress</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {filtered.length} request{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <FileText className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No requests found.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Citizen</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((req) => (
                <>
                  <TableRow key={String(req.id)}>
                    <TableCell className="font-medium">
                      {req.citizenName}
                    </TableCell>
                    <TableCell className="text-sm">{req.serviceName}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {req.contactNumber}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={req.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(
                        Number(req.createdAt) / 1_000_000,
                      ).toLocaleDateString("en-IN")}
                    </TableCell>
                    <TableCell>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs"
                        onClick={() =>
                          editingId === req.id
                            ? setEditingId(null)
                            : startEdit(req)
                        }
                      >
                        {editingId === req.id ? (
                          "Cancel"
                        ) : (
                          <>
                            <Eye className="h-3 w-3 mr-1" />
                            Update
                          </>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                  {editingId === req.id && (
                    <TableRow className="bg-muted/30">
                      <TableCell colSpan={6} className="py-3">
                        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
                          <div className="space-y-1">
                            <Label className="text-xs">Status</Label>
                            <Select
                              value={editForm.status}
                              onValueChange={(v) =>
                                setEditForm((f) => ({ ...f, status: v }))
                              }
                            >
                              <SelectTrigger className="w-36 h-8 text-xs">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Pending">Pending</SelectItem>
                                <SelectItem value="InProgress">
                                  In Progress
                                </SelectItem>
                                <SelectItem value="Completed">
                                  Completed
                                </SelectItem>
                                <SelectItem value="Rejected">
                                  Rejected
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-1 flex-1">
                            <Label className="text-xs">Remarks</Label>
                            <Input
                              className="h-8 text-xs"
                              placeholder="Add remarks..."
                              value={editForm.remarks}
                              onChange={(e) =>
                                setEditForm((f) => ({
                                  ...f,
                                  remarks: e.target.value,
                                }))
                              }
                            />
                          </div>
                          <Button
                            size="sm"
                            className="bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white h-8 text-xs"
                            onClick={() => saveEdit(req.id)}
                            disabled={updateStatus.isPending}
                          >
                            {updateStatus.isPending ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              "Save"
                            )}
                          </Button>
                        </div>
                        {req.description && (
                          <p className="text-xs text-muted-foreground mt-2">
                            <span className="font-medium">Description:</span>{" "}
                            {req.description}
                          </p>
                        )}
                      </TableCell>
                    </TableRow>
                  )}
                </>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Appointments Tab ─────────────────────────────────────────────────────────

function AppointmentsTab() {
  const { data: appointments = [], isLoading } = useAllAppointments();
  const updateStatus = useUpdateAppointmentStatus();
  const [filterStatus, setFilterStatus] = useState("all");

  const filtered =
    filterStatus === "all"
      ? appointments
      : appointments.filter((a) => a.status === filterStatus);

  const handleStatusChange = async (apt: Appointment, newStatus: string) => {
    try {
      await updateStatus.mutateAsync({ id: apt.id, status: newStatus });
      toast.success("Appointment status updated.");
    } catch {
      toast.error("Failed to update status.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-44">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="Scheduled">Scheduled</SelectItem>
            <SelectItem value="Completed">Completed</SelectItem>
            <SelectItem value="Cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">
          {filtered.length} appointment{filtered.length !== 1 ? "s" : ""}
        </span>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <CalendarDays className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No appointments found.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Citizen</TableHead>
                <TableHead>Service</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Update</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((apt) => (
                <TableRow key={String(apt.id)}>
                  <TableCell className="font-medium">
                    {apt.citizenName}
                  </TableCell>
                  <TableCell className="text-sm">{apt.serviceName}</TableCell>
                  <TableCell className="text-sm">{apt.date}</TableCell>
                  <TableCell className="text-sm">{apt.timeSlot}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {apt.contactNumber}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={apt.status} />
                  </TableCell>
                  <TableCell>
                    <Select
                      value={apt.status}
                      onValueChange={(v) => handleStatusChange(apt, v)}
                    >
                      <SelectTrigger className="w-32 h-7 text-xs">
                        <SelectValue />
                        <ChevronDown className="h-3 w-3 ml-1 opacity-50" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Scheduled">Scheduled</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Notices Tab ──────────────────────────────────────────────────────────────

function NoticesTab() {
  const { data: notices = [], isLoading } = useAllNotices();
  const addNotice = useAddNotice();
  const toggleNotice = useToggleNotice();
  const [form, setForm] = useState({ title: "", content: "" });
  const [dialogOpen, setDialogOpen] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Please fill in all fields.");
      return;
    }
    try {
      await addNotice.mutateAsync({ title: form.title, content: form.content });
      toast.success("Notice added.");
      setForm({ title: "", content: "" });
      setDialogOpen(false);
    } catch {
      toast.error("Failed to add notice.");
    }
  };

  const handleToggle = async (notice: Notice) => {
    try {
      await toggleNotice.mutateAsync({
        id: notice.id,
        isActive: !notice.isActive,
      });
      toast.success(`Notice ${notice.isActive ? "deactivated" : "activated"}.`);
    } catch {
      toast.error("Failed to toggle notice.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Notice
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Notice</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-2">
              <div className="space-y-1.5">
                <Label htmlFor="noticeTitle">Title</Label>
                <Input
                  id="noticeTitle"
                  placeholder="Notice title..."
                  value={form.title}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, title: e.target.value }))
                  }
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="noticeContent">Content</Label>
                <Textarea
                  id="noticeContent"
                  placeholder="Notice content..."
                  value={form.content}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, content: e.target.value }))
                  }
                  rows={4}
                  required
                />
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  type="submit"
                  className="flex-1 bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white"
                  disabled={addNotice.isPending}
                >
                  {addNotice.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Publish Notice"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-20 w-full" />
          ))}
        </div>
      ) : notices.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Bell className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No notices yet. Add one above.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notices.map((notice) => (
            <Card
              key={String(notice.id)}
              className={`${!notice.isActive ? "opacity-60" : ""}`}
            >
              <CardContent className="p-4 flex items-start gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="font-semibold text-sm text-foreground truncate">
                      {notice.title}
                    </p>
                    <Badge
                      variant="outline"
                      className={
                        notice.isActive
                          ? "text-xs bg-green-50 text-green-700 border-green-200"
                          : "text-xs bg-muted text-muted-foreground"
                      }
                    >
                      {notice.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {notice.content}
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(
                      Number(notice.postedAt) / 1_000_000,
                    ).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Switch
                    checked={notice.isActive}
                    onCheckedChange={() => handleToggle(notice)}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Services Tab (Admin only) ────────────────────────────────────────────────

function ServicesTab() {
  const { data: services = [], isLoading } = useServices();
  const addService = useAddService();
  const updateService = useUpdateService();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    fee: "",
    documents: "",
  });

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) {
      toast.error("Please fill name and category.");
      return;
    }
    try {
      await addService.mutateAsync({
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category.trim(),
        fee: BigInt(Number.parseInt(form.fee || "0", 10)),
        documents: form.documents
          .split("\n")
          .map((d) => d.trim())
          .filter(Boolean),
      });
      toast.success("Service added.");
      setForm({
        name: "",
        description: "",
        category: "",
        fee: "",
        documents: "",
      });
      setDialogOpen(false);
    } catch {
      toast.error("Failed to add service.");
    }
  };

  const handleToggleService = async (service: Service) => {
    try {
      await updateService.mutateAsync({
        id: service.id,
        name: service.name,
        description: service.description,
        category: service.category,
        fee: service.fee,
        documents: service.documentsRequired,
        isActive: !service.isActive,
      });
      toast.success(
        `Service ${service.isActive ? "deactivated" : "activated"}.`,
      );
    } catch {
      toast.error("Failed to toggle service.");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white">
              <Plus className="mr-2 h-4 w-4" />
              Add Service
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Add New Service</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleAdd} className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5 col-span-2">
                  <Label>Service Name *</Label>
                  <Input
                    placeholder="e.g. Marriage Certificate"
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Category *</Label>
                  <Input
                    placeholder="e.g. Civil Registration"
                    value={form.category}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, category: e.target.value }))
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Fee (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    placeholder="0 for free"
                    value={form.fee}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fee: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Brief description of the service..."
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    rows={3}
                  />
                </div>
                <div className="space-y-1.5 col-span-2">
                  <Label>Required Documents (one per line)</Label>
                  <Textarea
                    placeholder={"Aadhaar card\nRation card\nPassport photo"}
                    value={form.documents}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, documents: e.target.value }))
                    }
                    rows={3}
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  type="submit"
                  className="flex-1 bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white"
                  disabled={addService.isPending}
                >
                  {addService.isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "Add Service"
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : services.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Settings className="h-10 w-10 mx-auto mb-2 opacity-30" />
          <p>No services yet.</p>
        </div>
      ) : (
        <div className="rounded-lg border border-border overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Service Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Fee</TableHead>
                <TableHead>Documents</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Toggle</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.map((svc) => (
                <TableRow
                  key={String(svc.id)}
                  className={!svc.isActive ? "opacity-50" : ""}
                >
                  <TableCell className="font-medium text-sm">
                    {svc.name}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {svc.category}
                  </TableCell>
                  <TableCell className="text-sm">
                    {Number(svc.fee) === 0 ? (
                      <Badge
                        variant="outline"
                        className="text-xs bg-green-50 text-green-700 border-green-200"
                      >
                        Free
                      </Badge>
                    ) : (
                      `₹${Number(svc.fee)}`
                    )}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {svc.documentsRequired.length} doc
                    {svc.documentsRequired.length !== 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        svc.isActive
                          ? "text-xs bg-green-50 text-green-700 border-green-200"
                          : "text-xs bg-muted text-muted-foreground"
                      }
                    >
                      {svc.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={svc.isActive}
                      onCheckedChange={() => handleToggleService(svc)}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ─── Overview Tab ─────────────────────────────────────────────────────────────

function OverviewTab() {
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: requests = [], isLoading: reqLoading } =
    useAllServiceRequests();

  const recentRequests = [...requests]
    .sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    .slice(0, 5);

  const statCards = stats
    ? [
        {
          label: "Pending",
          value: Number(stats.pendingRequests),
          color: "text-amber-600",
          bg: "bg-amber-50",
          border: "border-amber-200",
        },
        {
          label: "In Progress",
          value: Number(stats.inProgressRequests),
          color: "text-blue-600",
          bg: "bg-blue-50",
          border: "border-blue-200",
        },
        {
          label: "Completed",
          value: Number(stats.completedRequests),
          color: "text-green-600",
          bg: "bg-green-50",
          border: "border-green-200",
        },
        {
          label: "Rejected",
          value: Number(stats.rejectedRequests),
          color: "text-red-600",
          bg: "bg-red-50",
          border: "border-red-200",
        },
        {
          label: "Scheduled Appts",
          value: Number(stats.scheduledAppointments),
          color: "text-[oklch(0.28_0.12_255)]",
          bg: "bg-[oklch(0.93_0.04_255/0.3)]",
          border: "border-[oklch(0.28_0.12_255/0.2)]",
        },
        {
          label: "Completed Appts",
          value: Number(stats.completedAppointments),
          color: "text-[oklch(0.48_0.15_155)]",
          bg: "bg-[oklch(0.92_0.05_155/0.3)]",
          border: "border-[oklch(0.48_0.15_155/0.2)]",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      {statsLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {Array.from({ length: 6 }, (_, i) => i).map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {statCards.map((card) => (
            <Card
              key={card.label}
              className={`${card.bg} ${card.border} border`}
            >
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">
                  {card.label}
                </p>
                <p className={`text-3xl font-bold ${card.color}`}>
                  {card.value}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div>
        <h3 className="text-sm font-semibold text-foreground mb-3">
          Recent Service Requests
        </h3>
        {reqLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }, (_, i) => i).map((i) => (
              <Skeleton key={i} className="h-12" />
            ))}
          </div>
        ) : recentRequests.length === 0 ? (
          <p className="text-sm text-muted-foreground py-4 text-center">
            No requests yet.
          </p>
        ) : (
          <div className="rounded-lg border border-border overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead>Citizen</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentRequests.map((req) => (
                  <TableRow key={String(req.id)}>
                    <TableCell className="font-medium text-sm">
                      {req.citizenName}
                    </TableCell>
                    <TableCell className="text-sm">{req.serviceName}</TableCell>
                    <TableCell>
                      <StatusBadge status={req.status} />
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(
                        Number(req.createdAt) / 1_000_000,
                      ).toLocaleDateString("en-IN")}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard ─────────────────────────────────────────────────────

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
  const { data: isAdmin } = useIsAdmin();

  const isAuthenticated = !!identity;

  if (isInitializing) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-3">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-[oklch(0.28_0.12_255)]" />
          <p className="text-sm text-muted-foreground">Initializing...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="max-w-sm w-full"
        >
          <Card className="shadow-lg border-border">
            <CardContent className="p-8 text-center">
              <div className="h-16 w-16 rounded-full bg-[oklch(0.93_0.04_255/0.5)] flex items-center justify-center mx-auto mb-4">
                <LogIn className="h-8 w-8 text-[oklch(0.28_0.12_255)]" />
              </div>
              <h2 className="text-xl font-bold text-foreground mb-1">
                Admin Portal
              </h2>
              <p className="text-sm text-muted-foreground mb-2">
                अटल सेवा केंद्र प्रशासन
              </p>
              <p className="text-sm text-muted-foreground mb-6">
                Log in with your government identity to access the operator
                dashboard.
              </p>
              <Button
                className="w-full bg-[oklch(0.28_0.12_255)] hover:bg-[oklch(0.22_0.1_255)] text-white font-semibold py-5"
                onClick={login}
                disabled={isLoggingIn}
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <LogIn className="mr-2 h-4 w-4" />
                    Login with Internet Identity
                  </>
                )}
              </Button>
              <Button
                variant="ghost"
                className="w-full mt-2 text-sm text-muted-foreground"
                onClick={() => onNavigate("home")}
              >
                ← Back to Public Portal
              </Button>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <div className="bg-[oklch(0.19_0.06_255)] text-white px-4 py-4 sticky top-0 z-20 shadow-md">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/assets/generated/ask-logo-transparent.dim_120x120.png"
              alt="ASK Logo"
              className="h-8 w-8 object-contain"
            />
            <div>
              <p className="font-bold text-sm leading-none">Admin Dashboard</p>
              <p className="text-white/50 text-xs mt-0.5">
                Atal Seva Kendra Portal
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isAdmin && (
              <Badge className="bg-[oklch(0.72_0.18_48/0.2)] text-[oklch(0.85_0.08_48)] border border-[oklch(0.72_0.18_48/0.3)] text-xs">
                Admin
              </Badge>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-white/70 hover:text-white hover:bg-white/10 text-xs gap-1"
              onClick={() => onNavigate("home")}
            >
              Public Portal
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-white/20 text-white hover:bg-white/10 text-xs gap-1"
              onClick={clear}
            >
              <LogOut className="h-3 w-3" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="h-auto flex-wrap gap-1 bg-muted p-1 rounded-lg">
              <TabsTrigger
                value="overview"
                className="flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <BarChart2 className="h-3.5 w-3.5" />
                Overview
              </TabsTrigger>
              <TabsTrigger
                value="requests"
                className="flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <FileText className="h-3.5 w-3.5" />
                Requests
              </TabsTrigger>
              <TabsTrigger
                value="appointments"
                className="flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Appointments
              </TabsTrigger>
              <TabsTrigger
                value="notices"
                className="flex items-center gap-1.5 text-xs sm:text-sm"
              >
                <Bell className="h-3.5 w-3.5" />
                Notices
              </TabsTrigger>
              {isAdmin && (
                <TabsTrigger
                  value="services"
                  className="flex items-center gap-1.5 text-xs sm:text-sm"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Services
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="overview">
              <OverviewTab />
            </TabsContent>
            <TabsContent value="requests">
              <RequestsTab />
            </TabsContent>
            <TabsContent value="appointments">
              <AppointmentsTab />
            </TabsContent>
            <TabsContent value="notices">
              <NoticesTab />
            </TabsContent>
            {isAdmin && (
              <TabsContent value="services">
                <ServicesTab />
              </TabsContent>
            )}
          </Tabs>
        </motion.div>
      </div>
    </div>
  );
}
