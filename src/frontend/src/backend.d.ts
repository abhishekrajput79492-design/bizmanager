import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Product {
    id: bigint;
    name: string;
    createdAt: bigint;
    description: string;
    category: string;
    price: number;
}
export interface Task {
    id: bigint;
    status: string;
    title: string;
    createdAt: bigint;
    dueDate: string;
    description: string;
    priority: string;
}
export interface Invoice {
    id: bigint;
    status: string;
    title: string;
    createdAt: bigint;
    dueDate: string;
    customerId: bigint;
    amount: number;
}
export interface Customer {
    id: bigint;
    name: string;
    createdAt: bigint;
    email: string;
    company: string;
    phone: string;
}
export interface DashboardStats {
    openTasks: bigint;
    pendingInvoices: bigint;
    totalRevenue: number;
    totalCustomers: bigint;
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
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createCustomer(name: string, email: string, phone: string, company: string): Promise<Customer>;
    createInvoice(title: string, customerId: bigint, amount: number, dueDate: string): Promise<Invoice>;
    createProduct(name: string, description: string, price: number, category: string): Promise<Product>;
    createTask(title: string, description: string, priority: string, dueDate: string): Promise<Task>;
    deleteCustomer(id: bigint): Promise<void>;
    deleteInvoice(id: bigint): Promise<void>;
    deleteProduct(id: bigint): Promise<void>;
    deleteTask(id: bigint): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCustomer(id: bigint): Promise<Customer>;
    getDashboardStats(): Promise<DashboardStats>;
    getInvoice(id: bigint): Promise<Invoice>;
    getProduct(id: bigint): Promise<Product>;
    getTask(id: bigint): Promise<Task>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listCustomers(): Promise<Array<Customer>>;
    listInvoices(): Promise<Array<Invoice>>;
    listProducts(): Promise<Array<Product>>;
    listTasks(): Promise<Array<Task>>;
    markInvoicePaid(id: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateCustomer(id: bigint, name: string, email: string, phone: string, company: string): Promise<void>;
    updateInvoice(id: bigint, title: string, customerId: bigint, amount: number, dueDate: string): Promise<void>;
    updateProduct(id: bigint, name: string, description: string, price: number, category: string): Promise<void>;
    updateTask(id: bigint, title: string, description: string, priority: string, dueDate: string): Promise<void>;
    updateTaskStatus(id: bigint, status: string): Promise<void>;
}
