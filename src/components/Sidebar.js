import React from "react";
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Toolbar, Typography, Box, Avatar, Divider } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import SchoolIcon from "@mui/icons-material/School";
import PeopleIcon from "@mui/icons-material/People";
import ClassIcon from "@mui/icons-material/Class";
import MenuBookIcon from "@mui/icons-material/MenuBook";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import AssignmentIcon from "@mui/icons-material/Assignment";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import ReceiptIcon from "@mui/icons-material/Receipt";
import { Link, useLocation } from "react-router-dom";

const drawerWidth = 260;

const navItems = [
  { text: "Dashboard", icon: <DashboardIcon />, path: "/" },
  { text: "Students", icon: <SchoolIcon />, path: "/students" },
  { text: "Employees", icon: <PeopleIcon />, path: "/employees" },
  { text: "Classes & Sections", icon: <ClassIcon />, path: "/classes" },
  { text: "Subjects", icon: <MenuBookIcon />, path: "/subjects" },
  { text: "Attendance", icon: <EventAvailableIcon />, path: "/attendance" },
  { text: "Employee Attendance", icon: <PeopleIcon />, path: "/employee-attendance" },
  { text: "Exams", icon: <AssignmentIcon />, path: "/exams" },
  { text: "Results", icon: <AssignmentIcon />, path: "/results" },
  { text: "Fee Management", icon: <ReceiptIcon />, path: "/fees" },
  { text: "Salary Management", icon: <AttachMoneyIcon />, path: "/salary" },
  { text: "Profile", icon: <AccountCircleIcon />, path: "/profile" },
];

export default function Sidebar() {
  const location = useLocation();
  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        [`& .MuiDrawer-paper`]: {
          width: drawerWidth,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #3a8dde 0%, #6f3ad6 100%)",
          color: "#fff",
          border: "none",
          boxShadow: "2px 0 12px 0 rgba(60,60,120,0.08)",
        },
      }}
    >
      <Toolbar sx={{ minHeight: 96, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", p: 2 }}>
        <Avatar sx={{ width: 56, height: 56, mb: 1, bgcolor: "#fff" }}>
          <img src="/logo192.png" alt="Logo" style={{ width: 40, height: 40 }} />
        </Avatar>
        <Typography variant="h6" sx={{ fontWeight: "bold", color: "#fff", letterSpacing: 1 }}>
          Al-Farooq School
        </Typography>
        <Typography variant="caption" sx={{ color: "#e0e0e0" }}>
          Khuzdar
        </Typography>
      </Toolbar>
      <Divider sx={{ bgcolor: "rgba(255,255,255,0.15)", mb: 1 }} />
      <List sx={{ px: 1 }}>
        {navItems.map((item, idx) => (
          <ListItem
            key={item.text}
            component={Link}
            to={item.path}
            selected={location.pathname === item.path}
            sx={{
              my: 0.5,
              borderRadius: 2,
              px: 2,
              py: 1.2,
              background: location.pathname === item.path ? "linear-gradient(90deg, #6f3ad6 0%, #3a8dde 100%)" : "transparent",
              color: location.pathname === item.path ? "#fff" : "#f3f3f3",
              boxShadow: location.pathname === item.path ? "0 2px 8px 0 rgba(60,60,120,0.10)" : "none",
              transition: "background 0.2s, color 0.2s, box-shadow 0.2s",
              '&:hover': {
                background: "linear-gradient(90deg, #3a8dde 0%, #6f3ad6 100%)",
                color: "#fff",
                boxShadow: "0 2px 8px 0 rgba(60,60,120,0.10)",
              },
            }}
          >
            <ListItemIcon sx={{ color: location.pathname === item.path ? "#ffe082" : "#e0e0e0", minWidth: 36 }}>
              {item.icon}
            </ListItemIcon>
            <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: location.pathname === item.path ? 600 : 400, fontSize: 16 }} />
          </ListItem>
        ))}
      </List>
    </Drawer>
  );
}
