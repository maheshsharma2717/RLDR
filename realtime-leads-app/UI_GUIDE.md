# UI Layout & Navigation Guide

## Visual Layout Structure

### Desktop View
```
┌─────────────────────────────────────────────────────────────────────┐
│  Real-time Leads App        Welcome, [username]        [Logout]     │ ← Topbar
├──────────┬──────────────────────────────────────────────────────────┤
│          │                                                            │
│ 📊 Dashboard      Main Content Area                                  │
│ 👥 Manage Users   - Displays current page content                    │
│ ⚙️ Admin Panel    - Responsive to page requirements                  │
│                   - Smooth scrolling                                 │
│                                                                      │
│    Sidebar       Content Section                                     │
│                  Responsive & Adaptive                               │
│                                                                      │
└──────────┴──────────────────────────────────────────────────────────┘
```

### Mobile View
```
┌────────────────────────────────┐
│ ☰ Real-time Leads App [Logout] │ ← Topbar (Compact)
├────────────────────────────────┤
│  Main Content Area              │
│  (Full Width)                   │
│                                 │
│  ☰ Button on top-left to       │
│    toggle sidebar               │
│                                 │
└────────────────────────────────┘

When Sidebar Opened:
┌────────────────────────────────┐
│ ✕ Real-time Leads App [Logout] │
├────────────────────────────────┤
│ Sidebar Overlay:                │
│ • 📊 Dashboard                 │
│ • 👥 Manage Users              │
│ • ⚙️ Admin Panel               │
│                                 │
│ [Dark Overlay Behind]           │
└────────────────────────────────┘
```

## Navigation Flow

### Admin Panel Navigation
```
Login Page (/)
    ↓
Admin Dashboard (/admin)
    ├→ User Management (/admin/users)
    │   ├→ Add User (Form)
    │   └→ View All Users (List)
    └→ Main Dashboard (/dashboard)
```

### Regular User Navigation
```
Login Page (/)
    ↓
Dashboard (/dashboard)
    ├→ View Leads (Table)
    ├→ Filter Leads
    ├→ Load More
    └→ Admin Panel (/admin) [if admin role]
```

## Component Hierarchy

```
App Root (layout.tsx)
└── Page Routes
    ├── Admin Routes
    │   └── AdminLayout
    │       ├── Topbar
    │       │   ├── App Title
    │       │   ├── Welcome Message
    │       │   └── Logout Button
    │       ├── Sidebar
    │       │   ├── Mobile Toggle Button
    │       │   └── Navigation Links
    │       └── Content Area
    │           ├── AdminDashboard (/admin)
    │           └── AdminUsers (/admin/users)
    │
    └── Dashboard Routes
        └── DashboardLayout
            ├── Topbar
            ├── Sidebar
            └── Content Area
                └── Dashboard (/dashboard)
```

## Page-by-Page Guide

### 1. Admin Dashboard (/admin)

**Layout**: Full-width with sidebar
**Components**:
- Header with title
- Three stat cards
  - Total Users count
  - Admin Users count
  - Regular Users count
- Info box with quick links

**Interactions**:
- Stats update on page load
- Navigate to user management via sidebar

---

### 2. User Management (/admin/users)

**Layout**: Full-width with sidebar
**Components**:

#### Top Section
- Title: "Manage Users"
- "Add User" button (toggles form)

#### Form (Collapsible)
- Username field (required)
- Password field (required)
- Role dropdown (Admin/User)
- Create User button
- Cancel button

#### User List
- Search box
- Users table with columns:
  - Username
  - Role (with badge: 🔐 Admin / 👤 User)
  - User ID
- Empty state message
- Total user count

**Interactions**:
- Click "Add User" to show form
- Fill form and click "Create User"
- Success message appears and clears after 3s
- User list auto-updates
- Search filters in real-time
- Click "Add User" again to hide form

---

### 3. Dashboard (/dashboard)

**Layout**: Full-width with sidebar
**Components**:

#### Top Section
- Title: "Lead Dashboard"
- Subtitle: "View and filter all campaign leads"
- Refresh button

#### Filter Section
- Three columns:
  - From (datetime picker)
  - To (datetime picker)
  - Campaign (dropdown)

#### Results Section
- Leads table with columns:
  - Lead ID
  - LB Lead ID
  - Created Date
  - Campaign
  - Disposition
- Load More button (if more data available)
- Empty state or loading message

**Interactions**:
- Adjust date range to filter
- Select campaign to filter
- Click Refresh to reload
- Click Load More for pagination

---

## Styling Guide

### Colors Used

| Element | Color | Hex |
|---------|-------|-----|
| Topbar Background | Blue Gradient | #1E40AF → #2563EB |
| Topbar Text | White | #FFFFFF |
| Sidebar Background | Dark Gray | #111827 |
| Sidebar Text | Light Gray | #F3F4F6 |
| Active Link | Blue | #2563EB |
| Hover Background | Darker Gray | #1F2937 |
| Card Background | White | #FFFFFF |
| Success Message | Light Green | #ECFDF5 |
| Error Message | Light Red | #FEF2F2 |
| Admin Badge | Light Red | #FEE2E2 |
| User Badge | Light Blue | #DBEAFE |

### Border Radius
- Small: `rounded-lg` (8px)
- Medium: `rounded-lg` (8px)
- Cards: `rounded-lg` (8px)

### Shadows
- Subtle: `shadow-md` (0 4px 6px)
- Light: `shadow-sm` (0 1px 2px)

### Spacing
- Padding: 4px, 8px, 12px, 16px, 24px, etc.
- Gaps: 8px, 12px, 16px, 24px

---

## User Roles

### Admin Role 🔐
- Access to Admin Panel
- Can view and manage users
- Can create new users
- Can assign roles
- Access to dashboard

### Regular User Role 👤
- Access to main dashboard
- Can view leads
- Can filter leads
- Cannot access user management

---

## Responsive Breakpoints

### Mobile (< 768px)
- Single column layout
- Sidebar toggles with button
- Full-width content
- Stacked form fields
- Single-column tables (or horizontal scroll)

### Tablet (768px - 1024px)
- Two column layouts where applicable
- Sidebar still visible
- Responsive grids
- Readable font sizes

### Desktop (> 1024px)
- Full sidebar always visible
- Multi-column layouts
- Optimal spacing
- Large interactive elements

---

## Feature Checklist

### Topbar Features
- ✅ App title
- ✅ Username display
- ✅ Logout button
- ✅ Responsive design

### Sidebar Features
- ✅ Navigation links
- ✅ Active link highlighting
- ✅ Mobile toggle
- ✅ Icons with labels
- ✅ Smooth animations
- ✅ Mobile overlay

### Admin Dashboard Features
- ✅ Statistics cards
- ✅ Real-time data
- ✅ Quick links
- ✅ Professional styling

### User Management Features
- ✅ Create user form
- ✅ User list
- ✅ Search functionality
- ✅ Role selection
- ✅ Validation
- ✅ Success messages
- ✅ Error handling

### Dashboard Features
- ✅ Lead table
- ✅ Date filtering
- ✅ Campaign filtering
- ✅ Pagination
- ✅ Responsive table
- ✅ Loading states
- ✅ Error handling
