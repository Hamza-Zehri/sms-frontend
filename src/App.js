import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Employees from "./pages/Employees";
import Classes from "./pages/Classes";
import Subjects from "./pages/Subjects";
import Attendance from "./pages/Attendance";
import Exams from "./pages/Exams";
import Salary from "./pages/Salary";
import Fees from "./pages/Fees";
import Profile from "./pages/Profile";
import EmployeeAttendance from "./pages/EmployeeAttendance";
import Results from "./pages/Results";
import { Box, AppBar, Toolbar, Typography, Avatar, useMediaQuery } from "@mui/material";

function App() {
  // Responsive check for mobile
  const isMobile = useMediaQuery('(max-width:600px)');
  return (
    <Router>
      <Box sx={{ display: "flex", minHeight: "100vh", background: "linear-gradient(135deg, #f5f7fa 0%, #e3e6f3 100%)" }}>
        <Sidebar />
        <Box component="main" sx={{ flexGrow: 1, p: { xs: 1, sm: 3 }, width: "100%" }}>
          {/* Top App Bar */}
          <AppBar position="static" elevation={0} sx={{
            background: "linear-gradient(90deg, #3a8dde 0%, #6f3ad6 100%)",
            color: "#fff",
            borderRadius: 3,
            mb: 3,
            boxShadow: "0 2px 12px 0 rgba(60,60,120,0.08)",
          }}>
            <Toolbar sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", minHeight: 64 }}>
              <Typography variant="h5" sx={{ fontWeight: 700, letterSpacing: 1 }}>
                Al-Farooq School Management System
              </Typography>
              <Avatar sx={{ bgcolor: "#fff", color: "#3a8dde", width: 44, height: 44, fontWeight: 700 }}>
                AF
              </Avatar>
            </Toolbar>
          </AppBar>
          <Box sx={{
            background: "#fff",
            borderRadius: 3,
            boxShadow: "0 2px 12px 0 rgba(60,60,120,0.06)",
            p: { xs: 1, sm: 3 },
            minHeight: isMobile ? 'calc(100vh - 120px)' : 'calc(100vh - 140px)',
            transition: 'all 0.2s',
          }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/students" element={<Students />} />
              <Route path="/employees" element={<Employees />} />
              <Route path="/classes" element={<Classes />} />
              <Route path="/subjects" element={<Subjects />} />
              <Route path="/attendance" element={<Attendance />} />
              <Route path="/employee-attendance" element={<EmployeeAttendance />} />
              <Route path="/exams" element={<Exams />} />
              <Route path="/salary" element={<Salary />} />
              <Route path="/fees" element={<Fees />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/results" element={<Results />} />
            </Routes>
          </Box>
        </Box>
      </Box>
    </Router>
  );
}

export default App;
