# Matbook Employee Onboarding Management System (Prototype)

This repository contains a front-end prototype designed to collect, view, export, and manage employee onboarding information. All data operations are performed on the client side using browser Local Storage, serving as a simulated storage layer for demonstration purposes.

## Features and Completion Status

The essential functionality required for an employee onboarding workflow has been completed.

| Feature | Status | Notes |
|--------|--------|-------|
| Data Intake (Create) | Complete | Fully functional employee onboarding form. |
| Data Viewing (Read) | Complete | Submission list and detailed submission pages implemented. |
| Data Deletion (Delete) | Complete | Records can be permanently removed. |
| Data Export | Complete | Submission details can be exported as a PDF report. |
| Data Utilities | Complete | Pagination activates automatically when more than 10 entries are present in the submissions list. |

## Technology Stack

- React (TypeScript)
- TanStack Query (React Query)
- React Router DOM
- Tailwind CSS
- html2pdf.js
- Local Storage (simulated data persistence)

## Installation and Setup

### Prerequisites
- Node.js v16 or higher
- npm or Yarn

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd <project-folder>
   ```

2. **Install dependencies**
   ```bash
   npm install
   # or
   yarn install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   # or
   yarn dev
   ```

The application will be accessible at:
(https://matbook-assignment-49tvq3a0w-vaibhav463s-projects.vercel.app)

## Known Limitations

1. Local Storage data loss when browser storage is cleared.
2. Uploaded files are not persistently stored without a backend.
3. PDF rendering may show layout inconsistencies depending on styling.

## Implementation Assumptions

- A backend will replace Local Storage for all CRUD operations.
- File uploads will be stored on a server or cloud storage provider.
- Authentication and authorization will be added on the backend.
- Existing model functions will be converted into API service calls.

## Future Enhancements

### Backend & Data Handling
- Backend API integration.
- Database support.
- Persistent and secure file storage.
- Role-based access control.

### Form Enhancements
- Ability to edit existing submissions.
- Improved real-time validation.

### Reporting & Administration
- Automatic employee ID card generation.
- Company asset tracking.
- CSV and Excel export options.
- Submission status tracking (e.g., Pending, Approved).

## Project Status

This is a prototype and not suitable for production without backend integration and proper security.
