# BizManager - Business Management App

## Current State
New project. No existing code.

## Requested Changes (Diff)

### Add
- Dashboard with key business metrics (revenue, customers, tasks, invoices)
- Customer/Client management (add, view, edit, delete contacts)
- Invoice management (create, list, mark as paid/unpaid)
- Task/To-do management for team productivity
- Product/Service catalog (add, view, edit, delete items)
- Simple data persistence via Motoko backend

### Modify
N/A

### Remove
N/A

## Implementation Plan

### Backend (Motoko)
- `Customer` record: id, name, email, phone, company, createdAt
- `Invoice` record: id, customerId, title, amount, status (paid/unpaid), dueDate, createdAt
- `Task` record: id, title, description, status (todo/in-progress/done), priority, dueDate, createdAt
- `Product` record: id, name, description, price, category, createdAt
- CRUD operations for each entity
- Dashboard stats query: total revenue (paid invoices), customer count, open tasks, pending invoices

### Frontend
- Sidebar navigation with sections: Dashboard, Customers, Invoices, Tasks, Products
- Dashboard page: metric cards (revenue, customers, tasks, invoices) + recent activity
- Customers page: searchable list + add/edit/delete modal
- Invoices page: list with status badges + create/edit modal + mark paid
- Tasks page: kanban-style or list view with status columns + add/edit
- Products page: catalog grid/list + add/edit/delete modal
- Sample data pre-populated on first load
