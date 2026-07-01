# 🎯 GoalSync - Employee Goal Management System

GoalSync is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application that helps organizations manage employee goals, track progress, approve objectives, monitor performance, and generate analytics reports.

The system provides separate dashboards for Employees, Managers, and Administrators with role-based access and interactive analytics.

---

# 📌 Features

## 🔐 Authentication
- JWT Authentication
- Secure Login
- Role-Based Access Control
- Protected Routes

---

# 👨‍💼 Employee Module

Employees can:

- Create Goals
- Edit Goals
- Delete Goals
- Update Achievement
- Submit Quarterly Check-ins
- Track Goal Progress
- View Goal Status
- Set Goal Priority
- Set Due Date
- View Manager Comments

---

# 👨‍💻 Manager Module

Managers can:

- View Team Goals
- Search Employee Goals
- Filter by:
  - Status
  - Priority
  - Quarter
- Approve Goals
- Add Manager Comments
- Edit Goals
- Monitor Team Progress
- View Dashboard Analytics
- View Charts

---

# 👨‍💼 Admin Module

Administrators can:

- View Organization Analytics
- Manage Goal Cycles
- Unlock Locked Goals
- Run Escalations
- Export Reports to CSV
- View Employee Statistics
- View Goal Statistics
- Monitor Completion Dashboard
- Monitor Analytics Dashboard

---

# 📊 Reports & Analytics

- Interactive Dashboard
- Pie Charts
- Bar Charts
- Completion Dashboard
- Goal Status Distribution
- Target vs Achievement Analysis
- CSV Report Export

---

# 📢 Additional Features

- Shared Goals
- Notifications
- Escalation Management
- Goal Cycle Management
- Dashboard Cards
- Search & Filtering
- Responsive Layout
- Status Badges
- Beautiful UI

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- Axios
- Material UI Icons
- Recharts
- React Router DOM

## Backend

- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt

---

# 📂 Project Structure

```
GoalSync
│
├── client
│   ├── src
│   │
│   ├── components
│   ├── pages
│   ├── App.jsx
│   └── main.jsx
│
├── server
│   ├── controllers
│   ├── middleware
│   ├── models
│   ├── routes
│   ├── server.js
│   └── .env
│
├── README.md
└── package.json
```

---

# ⚙ Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/goalsync.git
```

---

## Move into Project

```bash
cd goalsync
```

---

## Install Frontend

```bash
cd client
npm install
```

---

## Install Backend

```bash
cd ../server
npm install
```

---

# Environment Variables

Create a **.env** file inside the **server** folder.

```env
PORT=5000

MONGO_URI=Your MongoDB Connection String

JWT_SECRET=YourSecretKey
```

---

# Run Backend

```bash
cd server

npm run dev
```

---

# Run Frontend

```bash
cd client

npm run dev
```

---

# Login Roles

## Admin

- Manage Entire Organization
- Analytics
- Reports
- Goal Cycle
- Escalations

---

## Manager

- Approve Goals
- Team Dashboard
- Comments
- Progress Tracking

---

## Employee

- Create Goals
- Update Progress
- Check-ins
- View Goal Status

---

# 📈 Dashboards

## Employee Dashboard

- Goal Management
- Progress Tracking
- Check-ins
- Goal Status

---

## Manager Dashboard

- Team Overview
- Goal Approval
- Search & Filters
- Statistics
- Charts

---

## Admin Dashboard

- Analytics
- Goal Distribution
- Employee Statistics
- CSV Export
- Goal Unlock
- Goal Cycle Control

---

# 📊 Reports

- Analytics Dashboard
- Completion Dashboard
- Goal Progress Reports
- CSV Export

---

# 🔒 Security

- JWT Authentication
- Password Hashing using bcrypt
- Protected API Routes
- Role-Based Authorization

---

# 🚀 Future Enhancements

- Email Notifications
- OTP Authentication
- Dark Mode
- Profile Picture Upload
- Mobile Responsive Improvements
- Calendar Integration
- Performance Reviews
- AI Goal Suggestions
- PDF Report Generation


```

---

# 👩‍💻 Developer

**Name:** Sanika Hadavale

**Project:** GoalSync – Employee Goal Management System

**Technology:** MERN Stack

---

# 📄 License

This project is developed for educational and learning purposes.

---

# ⭐ If you found this project useful, don't forget to star the repository!