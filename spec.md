# Atal Seva Kendra

## Current State
The workspace contains a previous BizManager project. It will be replaced with a new Atal Seva Kendra (ASK) citizen services portal app.

## Requested Changes (Diff)

### Add
- **Service Registry**: List of government services offered at the kendra (e.g., Aadhaar, PAN card, certificates, utility bill payments, pension, etc.)
- **Citizen Service Requests**: Citizens can submit service requests with name, contact, service type, documents description, and status tracking
- **Operator Dashboard**: Operators can view all pending/in-progress/completed service requests, update request status, and add remarks
- **Appointments**: Citizens can book appointments for specific services with date and time slot selection
- **Notice Board**: Admin can post public notices and announcements visible to citizens
- **Statistics Overview**: Dashboard showing total requests, pending, in-progress, completed counts

### Modify
- None (new project replacing existing)

### Remove
- All previous BizManager code

## Implementation Plan
1. Backend:
   - `Service` type: id, name, description, category, fee, documents required
   - `ServiceRequest` type: id, citizenName, contactNumber, serviceId, serviceName, description, status (Pending/InProgress/Completed/Rejected), createdAt, remarks
   - `Appointment` type: id, citizenName, contactNumber, serviceId, date, timeSlot, status, createdAt
   - `Notice` type: id, title, content, postedAt, isActive
   - CRUD operations for all types
   - Status update functions for requests and appointments
   - Stats query (counts by status)
   - Pre-seeded list of common ASK services

2. Frontend:
   - Home page with service grid and notice board
   - Submit Service Request form
   - Book Appointment form
   - Operator/Admin dashboard with tabbed view (Requests, Appointments, Notices, Services)
   - Status badge coloring (Pending=yellow, InProgress=blue, Completed=green, Rejected=red)
   - Stats cards on dashboard
