import React, { useState, useEffect, useCallback } from "react";
import {
  Typography, Grid, Card, CardContent, Box, Button, Dialog, DialogTitle, DialogContent, DialogActions, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, IconButton, Chip, Alert, LinearProgress, FormControl, InputLabel, Select, MenuItem, ToggleButton, ToggleButtonGroup, TextField, TablePagination
} from "@mui/material";
import { Add as AddIcon, Event as EventIcon, People as PeopleIcon, CheckCircle as CheckCircleIcon, Cancel as CancelIcon, Schedule as ScheduleIcon, FilterList as FilterIcon, Download as DownloadIcon, Print as PrintIcon, Visibility as ViewIcon, Edit as EditIcon } from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import axios from "axios";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function EmployeeAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filters, setFilters] = useState({ date: new Date(), department: "", designation: "" });
  const [bulkAttendance, setBulkAttendance] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [attendanceDialogOpen, setAttendanceDialogOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [employeeAttendanceHistory, setEmployeeAttendanceHistory] = useState([]);
  const [editHistory, setEditHistory] = useState({});

  // Fetch attendance records when filters or date change
  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      if (filters.date) params.append('date', filters.date.toISOString().split('T')[0]);
      if (filters.department) params.append('department', filters.department);
      if (filters.designation) params.append('designation', filters.designation);
      // Remove token and Authorization header from axios.get for attendance
      const res = await axios.get(
        `http://localhost:5001/api/employee-attendance?${params}`
      );
      setAttendance(res.data);
      // Prefill bulkAttendance from fetched records
      const initial = {};
      res.data.forEach(rec => { initial[rec.employee_id] = rec.status; });
      setBulkAttendance(initial);
    } catch (err) {
      setError("Failed to load attendance: " + err.message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    // Fetch employees, departments, designations
    const fetchData = async () => {
      setLoading(true);
      try {
        const [empRes] = await Promise.all([
          axios.get("http://localhost:5001/api/employees")
          // Add endpoints for departments/designations if available
        ]);
        setEmployees(empRes.data);
        // Extract unique departments and designations
        setDepartments([...new Set(empRes.data.map(e => e.department).filter(Boolean))]);
        setDesignations([...new Set(empRes.data.map(e => e.designation).filter(Boolean))]);
      } catch (err) {
        setError("Failed to load data: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Filter employees by department/designation
  const filteredEmployees = employees.filter(e =>
    (!filters.department || e.department === filters.department) &&
    (!filters.designation || e.designation === filters.designation)
  );

  // Search and pagination
  const filteredAndSearchedEmployees = filteredEmployees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (e.employee_id && e.employee_id.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const paginatedEmployees = filteredAndSearchedEmployees.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // Attendance stats (mocked for now)
  const stats = {
    present: Object.values(bulkAttendance).filter(s => s === "Present").length,
    absent: Object.values(bulkAttendance).filter(s => s === "Absent").length,
    late: Object.values(bulkAttendance).filter(s => s === "Late").length,
    leave: Object.values(bulkAttendance).filter(s => s === "Leave").length,
    total: filteredAndSearchedEmployees.length
  };

  // Mark attendance for all employees in view
  const handleMarkAttendance = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    const token = localStorage.getItem('token');
    try {
      const dateStr = filters.date.toISOString().split('T')[0];
      // Remove token and Authorization header from axios.post for marking attendance
      await Promise.all(
        paginatedEmployees.map(emp =>
          axios.post('http://localhost:5001/api/employee-attendance', {
            employee_id: emp.id,
            date: dateStr,
            status: bulkAttendance[emp.id] || 'Present',
            remarks: '',
            marked_by: null // Optionally set to current user/employee id
          })
        )
      );
      setSuccess("Attendance marked successfully!");
      fetchAttendance();
    } catch (err) {
      setError("Failed to mark attendance: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch attendance history for an employee
  const openAttendanceDialog = async (employee) => {
    setSelectedEmployee(employee);
    setAttendanceDialogOpen(true);
    setLoading(true);
    try {
      // Remove token and Authorization header from axios.get for attendance history
      const res = await axios.get(`http://localhost:5001/api/employee-attendance?employee_id=${employee.id}`);
      setEmployeeAttendanceHistory(res.data);
      // Prefill editHistory
      const initial = {};
      res.data.forEach(rec => { initial[rec.id] = { status: rec.status, remarks: rec.remarks || '' }; });
      setEditHistory(initial);
    } catch (err) {
      setError("Failed to load employee attendance history: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditHistoryChange = (id, field, value) => {
    setEditHistory(prev => ({ ...prev, [id]: { ...prev[id], [field]: value } }));
  };

  const handleSaveHistory = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    const token = localStorage.getItem('token');
    try {
      // Remove token and Authorization header from axios.put for updating attendance history
      await Promise.all(
        Object.entries(editHistory).map(([id, { status, remarks }]) =>
          axios.put(`http://localhost:5001/api/employee-attendance/${id}`, {
            status,
            remarks,
            marked_by: null // Optionally set to current user/employee id
          })
        )
      );
      setSuccess("Attendance history updated successfully!");
      setAttendanceDialogOpen(false);
      fetchAttendance();
    } catch (err) {
      setError("Failed to update attendance history: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // PDF Download Handler
  const handleDownloadPDF = async () => {
    const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
    const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
    const logoUrl = '/logo192.png'; // fallback logo
    const doc = new jsPDF('landscape');
    let y = 15;
    // Try to load logo as base64
    let logoImg = null;
    try {
      const img = new window.Image();
      img.src = logoUrl;
      await new Promise((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject();
      });
      // Create canvas to get base64
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      logoImg = canvas.toDataURL('image/png');
    } catch (e) {
      logoImg = null;
    }
    if (logoImg) {
      doc.addImage(logoImg, 'PNG', 10, 10, 30, 30);
    }
    doc.setFontSize(20);
    doc.setTextColor(25, 118, 210);
    doc.text(SCHOOL_NAME, logoImg ? 45 : 10, 20);
    doc.setFontSize(12);
    doc.setTextColor(51, 51, 51);
    doc.text(SCHOOL_ADDRESS, logoImg ? 45 : 10, 28);
    doc.setFontSize(14);
    doc.setTextColor(51, 51, 51);
    doc.text("Employee Attendance Sheet", logoImg ? 45 : 10, 36);
    y = 45;
    // Info row
    doc.setFontSize(12);
    doc.text(`Date: ${filters.date.toLocaleDateString('en-GB')}`, 10, y);
    if (filters.department) doc.text(`Department: ${filters.department}`, 60, y);
    if (filters.designation) doc.text(`Designation: ${filters.designation}`, 130, y);
    y += 8;
    // Table
    const tableColumn = ["#", "Name", "Emp. ID", "Department", "Designation", "Status"];
    const tableRows = filteredAndSearchedEmployees.map((emp, idx) => [
      idx + 1,
      emp.name,
      emp.employee_id,
      emp.department,
      emp.designation,
      bulkAttendance[emp.id] || 'Present',
    ]);
    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: y,
      styles: {
        fontSize: 10,
        cellPadding: 2,
        halign: 'center',
        valign: 'middle',
      },
      headStyles: {
        fillColor: [13, 26, 38],
        textColor: [255, 215, 0],
        fontStyle: 'bold',
      },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: 10, right: 10 },
      tableWidth: 'auto',
    });
    // Signature lines
    let finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 20 : y + 40;
    doc.setFontSize(12);
    doc.text('Accountant Signature: ____________________', 10, finalY);
    doc.text('Principal Signature: ____________________', 120, finalY);
    // Save
    doc.save(`employee-attendance-${filters.date.toLocaleDateString('en-GB')}.pdf`);
  };

  return (
    <Box>
      <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 2 }}>
        Employee Attendance
      </Typography>
      {/* 1. Summary cards */}
      <Box sx={{ mb: 3 }}>
        <Grid container spacing={3}>
          {[
            { label: 'Present', color: '#4caf50', value: stats.present },
            { label: 'Absent', color: '#f44336', value: stats.absent },
            { label: 'Late', color: '#ff9800', value: stats.late },
            { label: 'Leave', color: '#2196f3', value: stats.leave },
            { label: 'Total', color: '#1976d2', value: stats.total },
          ].map((stat) => (
            <Grid item xs={12} sm={6} md={2.4} key={stat.label}>
              <Card sx={{ background: stat.color, color: '#fff', boxShadow: 3 }}>
                <CardContent>
                  <Typography variant="h6" sx={{ fontWeight: 'bold' }}>{stat.label}</Typography>
                  <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{stat.value}</Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
      {/* 2. Filters */}
      <Box sx={{ mb: 3, p: 2, background: '#f8f9fa', borderRadius: 2, boxShadow: 1 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={4} md={3}>
            <LocalizationProvider dateAdapter={AdapterDateFns}>
              <DatePicker
                label="Date"
                value={filters.date}
                onChange={(date) => setFilters((f) => ({ ...f, date }))}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </LocalizationProvider>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth>
              <InputLabel>Department</InputLabel>
              <Select
                value={filters.department}
                label="Department"
                onChange={(e) => setFilters((f) => ({ ...f, department: e.target.value }))}
              >
                <MenuItem value="">All Departments</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={4} md={3}>
            <FormControl fullWidth>
              <InputLabel>Designation</InputLabel>
              <Select
                value={filters.designation}
                label="Designation"
                onChange={(e) => setFilters((f) => ({ ...f, designation: e.target.value }))}
              >
                <MenuItem value="">All Designations</MenuItem>
                {designations.map((d) => (
                  <MenuItem key={d} value={d}>{d}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </Box>
      {/* 3. Export, print, bulk actions */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }} className="no-print">
        <Button variant="outlined" startIcon={<DownloadIcon />} onClick={handleDownloadPDF}>
          Download PDF
        </Button>
      </Box>
      {/* 4. Search bar */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <TextField
          label="Search by Name or Emp. ID"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          variant="outlined"
          size="small"
          sx={{ width: 300 }}
        />
      </Box>
      {/* 5. Employee attendance table */}
      <TableContainer component={Card} sx={{ boxShadow: 3 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Emp. ID</TableCell>
              <TableCell>Department</TableCell>
              <TableCell>Designation</TableCell>
              <TableCell>Status</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedEmployees.map((emp, idx) => (
              <TableRow key={emp.id}>
                <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                <TableCell>{emp.name}</TableCell>
                <TableCell>{emp.employee_id}</TableCell>
                <TableCell>{emp.department}</TableCell>
                <TableCell>{emp.designation}</TableCell>
                <TableCell>
                  <ToggleButtonGroup
                    value={bulkAttendance[emp.id] || 'Present'}
                    exclusive
                    onChange={(_, value) => {
                      if (value) setBulkAttendance((prev) => ({ ...prev, [emp.id]: value }));
                    }}
                    size="small"
                    color="primary"
                  >
                    <ToggleButton value="Present">Present</ToggleButton>
                    <ToggleButton value="Absent">Absent</ToggleButton>
                    <ToggleButton value="Late">Late</ToggleButton>
                    <ToggleButton value="Leave">Leave</ToggleButton>
                  </ToggleButtonGroup>
                  <IconButton onClick={() => openAttendanceDialog(emp)} title="View History">
                    <ScheduleIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredAndSearchedEmployees.length}
          page={page}
          onPageChange={(e, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>
      {/* Show success/error alerts */}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

      {/* Add the dialog for viewing/editing attendance history */}
      <Dialog open={attendanceDialogOpen} onClose={() => setAttendanceDialogOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle>Attendance History - {selectedEmployee?.name}</DialogTitle>
        <DialogContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Remarks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {employeeAttendanceHistory.map((rec) => (
                <TableRow key={rec.id}>
                  <TableCell>{new Date(rec.date).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' })}</TableCell>
                  <TableCell>{rec.status}</TableCell>
                  <TableCell>{rec.remarks}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAttendanceDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
} 