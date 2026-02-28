import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface ServiceRequest {
    id: bigint;
    status: string;
    serviceName: string;
    createdAt: bigint;
    description: string;
    citizenName: string;
    contactNumber: string;
    serviceId: bigint;
    remarks: string;
}
export interface Stats {
    completedRequests: bigint;
    rejectedRequests: bigint;
    cancelledAppointments: bigint;
    pendingRequests: bigint;
    completedAppointments: bigint;
    inProgressRequests: bigint;
    scheduledAppointments: bigint;
}
export interface Service {
    id: bigint;
    fee: bigint;
    name: string;
    description: string;
    isActive: boolean;
    documentsRequired: Array<string>;
    category: string;
}
export interface Notice {
    id: bigint;
    title: string;
    postedAt: bigint;
    content: string;
    isActive: boolean;
}
export interface Appointment {
    id: bigint;
    status: string;
    serviceName: string;
    date: string;
    createdAt: bigint;
    citizenName: string;
    contactNumber: string;
    serviceId: bigint;
    timeSlot: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addNotice(title: string, content: string): Promise<void>;
    addService(name: string, description: string, category: string, fee: bigint, documents: Array<string>): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookAppointment(citizenName: string, contactNumber: string, serviceId: bigint, date: string, timeSlot: string): Promise<void>;
    getAllAppointments(): Promise<Array<Appointment>>;
    getAllNotices(): Promise<Array<Notice>>;
    getAllServiceRequests(): Promise<Array<ServiceRequest>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getServices(): Promise<Array<Service>>;
    getStats(): Promise<Stats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitServiceRequest(citizenName: string, contactNumber: string, serviceId: bigint, description: string): Promise<void>;
    toggleNotice(id: bigint, isActive: boolean): Promise<void>;
    updateAppointmentStatus(id: bigint, status: string): Promise<void>;
    updateService(id: bigint, name: string, description: string, category: string, fee: bigint, documents: Array<string>, isActive: boolean): Promise<void>;
    updateServiceRequestStatus(id: bigint, status: string, remarks: string): Promise<void>;
}
