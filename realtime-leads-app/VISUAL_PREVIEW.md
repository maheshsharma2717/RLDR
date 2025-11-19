# Visual Preview - UI Components

## Component Screenshots Guide

### 1. Topbar Component

```
┌─────────────────────────────────────────────────────────────────┐
│  Real-time Leads App                Welcome, john_doe  [Logout] │
└─────────────────────────────────────────────────────────────────┘

Features:
- Blue gradient background
- App title on left
- Welcome message with username
- Red Logout button on right
- Full width across page
```

### 2. Sidebar Component (Desktop)

```
├──────────────────┐
│ 📊 Dashboard     │  ← Active link (blue background)
│ 👥 Manage Users  │
│ ⚙️ Admin Panel   │
├──────────────────┤
│ (more links)     │
│                  │
└──────────────────┘

Features:
- Dark gray background (#111827)
- White text
- Icons with labels
- Active link highlighted
- Fixed on left side
- 256px width
```

### 3. Admin Dashboard Page

```
Admin Dashboard
├─────────────────────────────────────────────────────────────┐
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   Total      │  │    Admin     │  │   Regular    │     │
│  │   Users      │  │    Users     │  │   Users      │     │
│  │              │  │              │  │              │     │
│  │     42       │  │      8       │  │      34      │     │
│  │ 👥          │  │ 🔐          │  │ 👤          │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  Quick Links                                               │
│  Manage your application from the sidebar navigation.     │
│                                                              │
└─────────────────────────────────────────────────────────────┘

Features:
- Three stat cards in a row
- Each card shows a metric
- Card colors: blue, green, purple borders
- Statistics cards are clickable
- Background light gray
```

### 4. User Management Page

```
Manage Users                                    [+ Add User]

[Add User Form - Initially Hidden]
┌────────────────────────────────────────┐
│ Create New User                         │
├────────────────────────────────────────┤
│ Username: [__________________]          │
│ Password: [__________________]          │
│ Role:     [Regular User ▼]              │
│                                         │
│ [Create User] [Cancel]                  │
└────────────────────────────────────────┘

User List:
[Search for users...]

┌─────────────────────────────────────┐
│ Username | Role        | User ID     │
├─────────────────────────────────────┤
│ john_doe | 👤 User    | user_123    │
│ jane_admin | 🔐 Admin | admin_456   │
│ mike_smith | 👤 User  | user_789    │
└─────────────────────────────────────┘
Total Users: 3

Features:
- Collapsible form
- Three input fields
- Dropdown for role selection
- User table with search
- Role badges with colors
- User count at bottom
```

### 5. Lead Dashboard Page

```
Lead Dashboard                                  [Refresh]

Filters:
┌──────────────┐ ┌──────────────┐ ┌──────────────┐
│ From         │ │ To           │ │ Campaign     │
│ [picker]     │ │ [picker]     │ │ [All camps.▼]│
└──────────────┘ └──────────────┘ └──────────────┘

Results:
┌──────────────────────────────────────────────────────────────┐
│ Lead ID │ LB ID  │ Created Date │ Campaign  │ Disposition   │
├──────────────────────────────────────────────────────────────┤
│ lead_1  │ 12345  │ Nov 17, 2025 │ Campaign1 │ Contacted     │
│ lead_2  │ 12346  │ Nov 17, 2025 │ Campaign2 │ Interested    │
│ lead_3  │ 12347  │ Nov 16, 2025 │ Campaign1 │ Not Interested│
└──────────────────────────────────────────────────────────────┘

                    [Load More]

Features:
- Date pickers for range
- Campaign dropdown
- Responsive lead table
- Hover effects on rows
- Pagination button
```

---

## Mobile View Examples

### Mobile Topbar
```
┌──────────────────────────────────┐
│ ☰ Real-time Leads [Logout]      │
└──────────────────────────────────┘

When sidebar open:
┌──────────────────────────────────┐
│ ✕ Real-time Leads [Logout]      │
├──────────────────────────────────┤
│ Sidebar Overlay:                 │
│ 📊 Dashboard                     │
│ 👥 Manage Users                  │
│                                  │
│ [Dark overlay background]        │
└──────────────────────────────────┘
```

### Mobile User Form
```
┌──────────────────────────────────┐
│  + Add User                      │
│                                  │
│ Create New User                  │
│ ────────────────────────────────│
│                                  │
│ Username:                        │
│ [__________________]             │
│                                  │
│ Password:                        │
│ [__________________]             │
│                                  │
│ Role:                            │
│ [Select Role    ▼]               │
│                                  │
│ [Create User]  [Cancel]          │
└──────────────────────────────────┘
```

### Mobile User List
```
┌──────────────────────────────────┐
│ [Search for users...]            │
├──────────────────────────────────┤
│ john_doe                         │
│ 👤 User                          │
│ ID: user_123                     │
├──────────────────────────────────┤
│ jane_admin                       │
│ 🔐 Admin                         │
│ ID: admin_456                    │
├──────────────────────────────────┤
│ Total Users: 2                   │
└──────────────────────────────────┘
```

---

## Interaction States

### Button States

**Normal Button**
```
[Create User]
- Background: Blue-600
- Text: White
- Cursor: pointer
```

**Hover Button**
```
[Create User]
- Background: Blue-700 (darker)
- Text: White
- Cursor: pointer
- Shadow: Slight lift
```

**Disabled Button**
```
[Load More]
- Background: Blue-400 (faded)
- Text: White
- Cursor: not-allowed
- Opacity: 50%
```

### Form States

**Empty Field**
```
[__________________]
- Border: Gray-300
- Background: White
```

**Focused Field**
```
[__________________]
- Border: Transparent
- Ring: Blue-500 ring
- Background: White
```

**Error Field**
```
[__________________] ❌ Required field
- Border: Red-300
- Ring: Red-500
- Background: Light red
```

---

## Success & Error Messages

### Success Message
```
┌────────────────────────────────────┐
│ ✓ User added successfully!         │
└────────────────────────────────────┘
(Appears for 3 seconds then disappears)

Style:
- Background: Green-50 (#ECFDF5)
- Border: Green-500 left border
- Text: Green-700
```

### Error Message
```
┌────────────────────────────────────┐
│ ⚠ Failed to create user           │
└────────────────────────────────────┘
(Stays until fixed)

Style:
- Background: Red-50 (#FEF2F2)
- Border: Red-500 left border
- Text: Red-700
```

### Loading State
```
┌────────────────────────────────────┐
│ Loading users...                   │
│ (spinner animation)                │
└────────────────────────────────────┘

Style:
- Centered text
- Gray color
- Appears during async operations
```

---

## Badge & Badge Styles

### Role Badges

**Admin Badge**
```
┌──────────┐
│ 🔐 Admin │
└──────────┘
- Background: Red-100 (#FEE2E2)
- Text: Red-800 (#991B1B)
- Icon: 🔐
```

**User Badge**
```
┌────────┐
│ 👤 User│
└────────┘
- Background: Blue-100 (#DBEAFE)
- Text: Blue-800 (#1E40AF)
- Icon: 👤
```

---

## Color Reference

| Element | Color | Hex | Usage |
|---------|-------|-----|-------|
| Primary | Blue | #2563EB | Buttons, links, active states |
| Primary Dark | Blue | #1E40AF | Hover states |
| Secondary | Gray | #111827 | Sidebar background |
| Success | Green | #16A34A | Success messages |
| Error | Red | #DC2626 | Error messages |
| Warning | Yellow | #D97706 | Warnings |
| Background | White | #FFFFFF | Cards, forms |
| Bg Light | Gray | #F9FAFB | Page background |
| Text | Gray | #111827 | Primary text |
| Text Light | Gray | #6B7280 | Secondary text |
| Border | Gray | #E5E7EB | Borders |

---

## Spacing Reference

| Size | Pixels | Usage |
|------|--------|-------|
| xs | 4px | Tiny gaps |
| sm | 8px | Small gaps |
| md | 12px | Form spacing |
| lg | 16px | Component padding |
| xl | 24px | Section spacing |
| 2xl | 32px | Large gaps |

---

## Typography

```
Headings:
- h1: 30px, bold, text-gray-900
- h2: 24px, semibold, text-gray-900
- h3: 20px, semibold, text-gray-900

Body:
- Large: 16px, regular, text-gray-900
- Regular: 14px, regular, text-gray-700
- Small: 12px, regular, text-gray-600

Labels:
- 14px, medium, text-gray-700
```

---

## Animation & Transitions

### Sidebar Toggle
```
Duration: 300ms
Type: Ease-in-out
From: -translate-x-full
To: translate-x-0
```

### Button Hover
```
Duration: 200ms
Type: Ease
Background color change
```

### Link Active
```
Duration: 100ms
Type: Ease
Immediate state change
```

---

## Responsive Breakpoints

| Breakpoint | Screen Size | Sidebar | Content |
|-----------|-------------|---------|---------|
| sm | 640px | Hidden | Full width |
| md | 768px | Hidden (toggle) | Full width |
| lg | 1024px | Visible | With margin |
| xl | 1280px | Visible | With margin |
| 2xl | 1536px | Visible | With margin |

---

## Component Testing Guide

### Test Admin Dashboard
1. Navigate to `/admin`
2. Should see three stat cards
3. Each card shows a number
4. Stats load automatically
5. Sidebar shows correct links

### Test User Management
1. Navigate to `/admin/users`
2. Click "+ Add User"
3. Fill in form fields
4. Click "Create User"
5. Success message appears
6. User appears in list
7. Search filters users
8. Close form by clicking button

### Test Dashboard
1. Navigate to `/dashboard`
2. Set date range
3. Select campaign
4. Leads table updates
5. Click "Load More"
6. More leads load
7. Works on mobile

---

## Accessibility Features

✓ Semantic HTML
✓ ARIA labels where needed
✓ Keyboard navigation
✓ Color contrast compliant
✓ Focus states visible
✓ Form labels associated
✓ Loading indicators
✓ Error messages clear

---

This visual guide shows the complete UI layout and styling of your new dashboard system!
