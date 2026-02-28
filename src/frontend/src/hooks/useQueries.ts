import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  Appointment,
  Notice,
  Service,
  ServiceRequest,
  Stats,
  UserRole,
} from "../backend.d.ts";
import { useActor } from "./useActor";

export type { Service, ServiceRequest, Appointment, Notice, Stats, UserRole };

// ─── Services ────────────────────────────────────────────────────────────────

export function useServices() {
  const { actor, isFetching } = useActor();
  return useQuery<Service[]>({
    queryKey: ["services"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getServices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAddService() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      name: string;
      description: string;
      category: string;
      fee: bigint;
      documents: string[];
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.addService(
        args.name,
        args.description,
        args.category,
        args.fee,
        args.documents,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["services"] });
    },
  });
}

export function useUpdateService() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      id: bigint;
      name: string;
      description: string;
      category: string;
      fee: bigint;
      documents: string[];
      isActive: boolean;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateService(
        args.id,
        args.name,
        args.description,
        args.category,
        args.fee,
        args.documents,
        args.isActive,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["services"] });
    },
  });
}

// ─── Service Requests ────────────────────────────────────────────────────────

export function useSubmitServiceRequest() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      citizenName: string;
      contactNumber: string;
      serviceId: bigint;
      description: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.submitServiceRequest(
        args.citizenName,
        args.contactNumber,
        args.serviceId,
        args.description,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["serviceRequests"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useAllServiceRequests() {
  const { actor, isFetching } = useActor();
  return useQuery<ServiceRequest[]>({
    queryKey: ["serviceRequests"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllServiceRequests();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateServiceRequestStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: bigint; status: string; remarks: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateServiceRequestStatus(
        args.id,
        args.status,
        args.remarks,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["serviceRequests"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

// ─── Appointments ─────────────────────────────────────────────────────────────

export function useBookAppointment() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: {
      citizenName: string;
      contactNumber: string;
      serviceId: bigint;
      date: string;
      timeSlot: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return actor.bookAppointment(
        args.citizenName,
        args.contactNumber,
        args.serviceId,
        args.date,
        args.timeSlot,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useAllAppointments() {
  const { actor, isFetching } = useActor();
  return useQuery<Appointment[]>({
    queryKey: ["appointments"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllAppointments();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateAppointmentStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: bigint; status: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.updateAppointmentStatus(args.id, args.status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["appointments"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

// ─── Notices ─────────────────────────────────────────────────────────────────

export function useAddNotice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { title: string; content: string }) => {
      if (!actor) throw new Error("No actor");
      return actor.addNotice(args.title, args.content);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notices"] });
    },
  });
}

export function useAllNotices() {
  const { actor, isFetching } = useActor();
  return useQuery<Notice[]>({
    queryKey: ["notices"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllNotices();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useToggleNotice() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (args: { id: bigint; isActive: boolean }) => {
      if (!actor) throw new Error("No actor");
      return actor.toggleNotice(args.id, args.isActive);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["notices"] });
    },
  });
}

// ─── Stats ────────────────────────────────────────────────────────────────────

export function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery<Stats>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
  });
}

// ─── Auth / Role ──────────────────────────────────────────────────────────────

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCallerRole() {
  const { actor, isFetching } = useActor();
  return useQuery<UserRole>({
    queryKey: ["callerRole"],
    queryFn: async () => {
      if (!actor) throw new Error("No actor");
      return actor.getCallerUserRole();
    },
    enabled: !!actor && !isFetching,
  });
}
