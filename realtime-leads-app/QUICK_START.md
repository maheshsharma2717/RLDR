# Quick Start Guide - Dashboard & User Management

## 🚀 Getting Started

### Prerequisites
- You should be logged in (token in localStorage)
- App is running on `http://localhost:3000` (or your configured URL)

---

## 📊 Using the Admin Dashboard

### Step 1: Access Admin Panel
1. After login, you should be redirected to or can navigate to `/admin`
2. You'll see the admin dashboard with statistics

### Step 2: View Admin Dashboard Stats
The dashboard displays three cards:
- **Total Users**: All users in the system
- **Admin Users**: Count of admin-role users
- **Regular Users**: Count of regular-role users

These stats update automatically when the page loads.

---

## 👥 Managing Users

### Adding a New User

1. **Navigate to User Management**
   - Click "Manage Users" in the sidebar (👥 icon)
   - URL: `/admin/users`

2. **Open the Add User Form**
   - Click the blue "Add User" button at top-right
   - The form will appear below the button

3. **Fill in User Details**
   - **Username**: Enter a unique username
   - **Password**: Enter a secure password
   - **Role**: Select from dropdown
     - "Regular User" - Can access dashboard
     - "Admin" - Can access admin panel and user management

4. **Create the User**
   - Click "Create User" button
   - A green success message will appear
   - Form will clear automatically
   - User list will update with the new user

5. **Close the Form** (optional)
   - Click the "Add User" button again to hide the form
   - Or click "Cancel" in the form

### Example: Creating Test Users

**User 1 - Regular User**
```
Username: john_doe
Password: password123
Role: Regular User
```

**User 2 - Admin User**
```
Username: admin_user
Password: admin@123
Role: Admin
```

### Viewing All Users

- **User List Table** shows:
  - Username
  - Role (with icon and badge color)
  - User ID (unique identifier)

- **Search Users**
  - Type in the search box to filter by username
  - Search happens in real-time

- **User Count**
  - Total users shown at bottom of table

---

## 📋 Lead Dashboard

### Accessing the Dashboard
1. Click "Dashboard" in sidebar (📊 icon)
2. URL: `/admin` or `/dashboard` depending on route

### Filtering Leads

1. **Date Range Filter**
   - Click the "From" field and select start date/time
   - Click the "To" field and select end date/time
   - Leads automatically update

2. **Campaign Filter**
   - Click the "Campaign" dropdown
   - Select a specific campaign or "All campaigns"
   - Leads automatically update

3. **Refresh Leads**
   - Click the green "Refresh" button to reload data
   - Useful if data has changed

### Viewing Leads

The table displays:
- **Lead ID**: Unique identifier
- **LB Lead ID**: LeadByte reference ID
- **Created Date**: When the lead was created
- **Campaign**: Which campaign this lead belongs to
- **Disposition**: Current status of the lead

### Loading More Leads

- If there are more leads available, a "Load More" button appears
- Click it to append more leads to the current list
- Pagination is automatic

---

## 🧭 Navigation Guide

### Admin Sidebar
When logged in as admin, sidebar shows:
```
📊 Dashboard      → Go to /admin
👥 Manage Users   → Go to /admin/users
```

### Regular User Sidebar
When logged in as regular user, sidebar shows:
```
📊 Dashboard      → Go to /dashboard
📈 Reports        → Go to /dashboard/reports
⚙️ Admin Panel    → Go to /admin (if accessible)
```

---

## 🔒 Logging Out

1. Look at the **Topbar** (top of page)
2. Find your username and the "Logout" button
3. Click "Logout"
4. You'll be redirected to the login page
5. Your token will be cleared from localStorage

---

## 📱 Mobile Usage

### Mobile Menu Toggle
- A hamburger menu (☰) button appears on mobile
- Located at top-left
- Click to show/hide sidebar
- Sidebar has dark overlay when open
- Click overlay to close sidebar

### Mobile Form
- Forms stack vertically on mobile
- All fields are full-width
- Easy to fill on small screens

### Mobile Table
- Tables scroll horizontally on mobile
- All columns remain visible
- Swipe to see more columns

---

## ⚠️ Error Handling

### Common Error Messages

**"Username and password are required"**
- Solution: Fill in both fields before submitting

**"Failed to create user"**
- Solution: Check your connection, try again

**"Failed to fetch users"**
- Solution: Refresh the page, check token in localStorage

### Success Messages
- Green banner appears when user is created
- Disappears after 3 seconds automatically

### Loading States
- "Loading users..." shown while fetching
- "Loading leads..." shown while fetching leads
- Page shows appropriate messages

---

## 💡 Tips & Tricks

### Efficient User Management
1. Use descriptive usernames (e.g., john.doe instead of jd)
2. Passwords should be at least 8 characters
3. Document admin users separately for security
4. Search to verify user before creating duplicate

### Dashboard Filtering
1. Set date range first, then select campaign
2. Use calendar for precise date selection
3. Clear date for "all time" view (optional)
4. Note campaign names for accurate filtering

### Best Practices
- Logout when done
- Don't share passwords
- Use different passwords for different accounts
- Review user list regularly
- Archive or note inactive users

---

## 🎨 UI Features Explained

### Active Link Highlighting
- Current page link in sidebar appears highlighted
- Shows which page you're viewing

### Role Badges
- **🔐 Admin** - Red badge for admin users
- **👤 User** - Blue badge for regular users

### Empty States
- "No users yet..." when user list is empty
- "No leads found..." when no leads match filters

### Cards & Tables
- Hover effects show interactive elements
- Click-able rows where applicable
- Smooth animations and transitions

---

## 📞 Troubleshooting

### Problem: Can't see sidebar
- **Solution**: Refresh the page or clear browser cache

### Problem: Form won't submit
- **Solution**: Check console for errors, ensure all fields filled

### Problem: Users not showing up
- **Solution**: Check API connection, verify token is valid

### Problem: Logout not working
- **Solution**: Refresh page, check browser localStorage

### Problem: Mobile sidebar won't close
- **Solution**: Click the overlay or the ✕ button

---

## 🎯 Next Steps

1. Create a test admin user
2. Create a test regular user
3. Log in as different users to test functionality
4. Add leads and test filtering
5. Test mobile responsiveness

---

## ❓ FAQ

**Q: Can I edit user passwords after creation?**
A: Not currently. You would need to delete and recreate the user.

**Q: Can I delete users?**
A: Delete functionality is not yet implemented.

**Q: Can I change a user's role?**
A: Not currently. Create a new user with the correct role instead.

**Q: How many users can I create?**
A: Depends on your DynamoDB table limits.

**Q: Are passwords encrypted?**
A: Yes, passwords are hashed using bcrypt before storage.

---

## 📝 Notes

- All data is stored in DynamoDB
- Token-based authentication with JWT
- Responsive design works on all devices
- Real-time updates with proper error handling
- Mobile-optimized interface

Enjoy using your new Dashboard! 🎉
