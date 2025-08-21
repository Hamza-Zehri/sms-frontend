import React, { useState, useEffect } from "react";
import {
  Typography,
  Grid,
  Card,
  yCardContent,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  ToggleButton,
  ToggleButtonGroup,
  CircularProgress,
  Snackbar,
  Alert,
  TablePagination,
  Tabs,
  Tab
} from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import axios from "axios";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Attendance() {
  const [students, setStudents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [successOpen, setSuccessOpen] = useState(false);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSection, setSelectedSection] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [bulkAttendance, setBulkAttendance] = useState({});
  const [searchTerm, setSearchTerm] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [viewMode, setViewMode] = useState("mark"); // "mark" or "history"
  const [historyAttendance, setHistoryAttendance] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedClass && selectedSection) {
      if (viewMode === "mark") {
        filterStudents();
      } else {
        loadHistoryAttendance();
      }
    } else {
      setAttendance([]);
      setHistoryAttendance([]);
    }
  }, [students, selectedClass, selectedSection, viewMode]);

  const fetchInitialData = async () => {
    setLoading(true);
    setError("");
    try {
      const [classRes, sectionRes, studentRes] = await Promise.all([
        axios.get("http://localhost:5001/api/classes"),
        axios.get("http://localhost:5001/api/sections"),
        axios.get("http://localhost:5001/api/students")
      ]);
      setClasses(classRes.data);
      setSections(sectionRes.data);
      setStudents(studentRes.data);
    } catch (err) {
      setError("Failed to load data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filterStudents = () => {
    const selectedClassId = parseInt(selectedClass);
    const selectedSectionName = sections.find(s => s.id === parseInt(selectedSection))?.section_name;
    
    const filtered = students.filter(
      s => {
        // Handle both class ID and class name for backward compatibility
        const studentClass = typeof s.class === 'number' ? s.class : 
                           classes.find(c => c.class_name === s.class)?.id;
        return studentClass === selectedClassId && s.section === selectedSectionName;
      }
    );
    setAttendance(filtered.map(s => ({ ...s, status: bulkAttendance[s.id] || "Present" })));
  };

  const loadHistoryAttendance = async () => {
    if (!selectedClass || !selectedSection) return;
    
    setHistoryLoading(true);
    try {
      const response = await axios.get("http://localhost:5001/api/attendance", {
        params: {
          date: selectedDate.toISOString().split('T')[0],
          class_id: parseInt(selectedClass),
          section_id: parseInt(selectedSection)
        }
      });
      
      // Get students for this class/section
      const selectedClassId = parseInt(selectedClass);
      const selectedSectionName = sections.find(s => s.id === parseInt(selectedSection))?.section_name;
      
      const classStudents = students.filter(s => {
        const studentClass = typeof s.class === 'number' ? s.class : 
                           classes.find(c => c.class_name === s.class)?.id;
        return studentClass === selectedClassId && s.section === selectedSectionName;
      });

      // Merge attendance data with student data
      const attendanceMap = {};
      response.data.forEach(record => {
        attendanceMap[record.student_id] = record.status;
      });

      const historyData = classStudents.map(student => ({
        ...student,
        status: attendanceMap[student.id] || "Not Marked"
      }));

      setHistoryAttendance(historyData);
    } catch (err) {
      setError("Failed to load attendance history: " + err.message);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleStatusChange = (studentId, status) => {
    setAttendance(prev => prev.map(s => s.id === studentId ? { ...s, status } : s));
    setBulkAttendance(prev => ({ ...prev, [studentId]: status }));
  };

  const handleBulkMark = (status) => {
    setAttendance(prev => prev.map(s => ({ ...s, status })));
    setBulkAttendance(prev => {
      const updated = { ...prev };
      attendance.forEach(s => { updated[s.id] = status; });
      return updated;
    });
  };

  const handleSaveAttendance = async () => {
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await Promise.all(
        attendance.map(s =>
          axios.post("http://localhost:5001/api/attendance", {
            student_id: s.id,
        class_id: parseInt(selectedClass),
        section_id: parseInt(selectedSection),
        date: selectedDate.toISOString().split('T')[0],
            status: s.status,
            marked_by: 1 // Replace with actual user ID from auth context
          })
        )
      );
      setSuccess("Attendance saved successfully!");
      setSuccessOpen(true);
    } catch (err) {
      setError("Failed to save attendance: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Clear success message when Snackbar closes
  React.useEffect(() => {
    if (!successOpen) setSuccess("");
  }, [successOpen]);

  // Search and pagination
  const currentData = viewMode === "mark" ? attendance : historyAttendance;
  const filteredData = currentData.filter(s =>
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (s.registration_no && s.registration_no.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  const paginatedData = filteredData.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  const getStatusColor = (status) => {
    switch (status) {
      case "Present": return "success";
      case "Absent": return "error";
      case "Late": return "warning";
      case "Leave": return "info";
      default: return "default";
    }
  };

  // PDF Download Handler
  const handleDownloadPDF = async () => {
    const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
    const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
    const logoUrl = '/logo192.png';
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
    doc.text("Student Attendance Sheet", logoImg ? 45 : 10, 36);
    y = 45;
    // Info row
    doc.setFontSize(12);
    doc.text(`Date: ${selectedDate.toLocaleDateString('en-GB')}`, 10, y);
    if (selectedClass) doc.text(`Class: ${classes.find(c => c.id === parseInt(selectedClass))?.class_name || selectedClass}`, 60, y);
    if (selectedSection) doc.text(`Section: ${sections.find(s => s.id === parseInt(selectedSection))?.section_name || selectedSection}`, 120, y);
    y += 8;
    // Table
    const tableColumn = ["#", "Name", "Reg. No.", "Status"];
    const tableRows = filteredData.map((student, idx) => [
      idx + 1,
      student.name,
      student.registration_no,
      student.status,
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
    doc.save(`student-attendance-${selectedDate.toLocaleDateString('en-GB')}.pdf`);
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h4" sx={{ mb: 2, fontWeight: "bold", color: "#1976d2" }}>
        Student Attendance
      </Typography>
      {/* Add prominent View History button */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button
          variant={viewMode === 'history' ? 'contained' : 'outlined'}
          color="secondary"
          onClick={() => setViewMode('history')}
        >
          View History
        </Button>
        <Button
          variant={viewMode === 'mark' ? 'contained' : 'outlined'}
          color="primary"
          onClick={() => setViewMode('mark')}
        >
          Mark Attendance
        </Button>
      </Box>
      
      {/* View Mode Toggle */}
      <Box sx={{ mb: 3 }}>
        <Tabs 
          value={viewMode} 
          onChange={(_, newValue) => setViewMode(newValue)}
          sx={{ borderBottom: 1, borderColor: 'divider' }}
        >
          <Tab label="Mark Attendance" value="mark" />
          <Tab label="View History" value="history" />
        </Tabs>
      </Box>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth>
                <InputLabel>Class</InputLabel>
                <Select
              value={selectedClass}
                  label="Class"
              onChange={e => {
                setSelectedClass(e.target.value);
                setSelectedSection("");
              }}
                >
              <MenuItem value="">Select Class</MenuItem>
              {classes.map(cls => (
                <MenuItem key={cls.id} value={cls.id}>{cls.class_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
        <Grid item xs={12} sm={4} md={3}>
              <FormControl fullWidth>
                <InputLabel>Section</InputLabel>
                <Select
              value={selectedSection}
                  label="Section"
              onChange={e => setSelectedSection(e.target.value)}
              disabled={!selectedClass}
                >
              <MenuItem value="">Select Section</MenuItem>
              {sections.filter(s => s.class_id === parseInt(selectedClass)).map(section => (
                <MenuItem key={section.id} value={section.id}>{section.section_name}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
        <Grid item xs={12} sm={4} md={3}>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <DatePicker
              label="Date"
              value={selectedDate}
              onChange={setSelectedDate}
              renderInput={params => <TextField {...params} fullWidth />}
            />
          </LocalizationProvider>
            </Grid>
        <Grid item xs={12} sm={12} md={3}>
              <Button
                variant="contained"
            color="primary"
                fullWidth
            sx={{ height: "100%" }}
            onClick={viewMode === "mark" ? filterStudents : loadHistoryAttendance}
            disabled={!selectedClass || !selectedSection}
              >
            {viewMode === "mark" ? "Load Students" : "Load History"}
              </Button>
            </Grid>
          </Grid>

      {/* Mark Attendance Mode Controls */}
      {viewMode === "mark" && (
        <Box sx={{ mb: 2, display: 'flex', gap: 2 }}>
          <Button variant="contained" color="success" onClick={() => handleBulkMark("Present")}>Mark All Present</Button>
          <Button variant="contained" color="error" onClick={() => handleBulkMark("Absent")}>Mark All Absent</Button>
          <Button variant="contained" color="warning" onClick={() => handleBulkMark("Late")}>Mark All Late</Button>
          <Button variant="contained" color="info" onClick={() => handleBulkMark("Leave")}>Mark All Leave</Button>
        </Box>
      )}

      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <TextField
          label="Search by Name or Reg. No."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          variant="outlined"
                size="small" 
          sx={{ width: 300 }}
        />
      </Box>

      {/* Download PDF button */}
      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" onClick={handleDownloadPDF}>
          Download PDF
        </Button>
      </Box>

      {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', my: 4 }} />}
      {historyLoading && <CircularProgress sx={{ display: 'block', mx: 'auto', my: 4 }} />}
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <Snackbar
        open={successOpen}
        autoHideDuration={3000}
        onClose={() => setSuccessOpen(false)}
      >
        <Alert severity="success" onClose={() => setSuccessOpen(false)}>
          {success}
        </Alert>
      </Snackbar>

      <TableContainer component={Card} sx={{ boxShadow: 3 }}>
              <Table>
                <TableHead>
                  <TableRow>
              <TableCell>#</TableCell>
              <TableCell>Name</TableCell>
              <TableCell>Reg. No.</TableCell>
                    <TableCell>Status</TableCell>
              {viewMode === "history" && <TableCell>Date</TableCell>}
                  </TableRow>
                </TableHead>
                <TableBody>
            {paginatedData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={viewMode === "history" ? 5 : 4} align="center">
                  {viewMode === "history" ? "No attendance records found for this date." : "No students found."}
                      </TableCell>
                    </TableRow>
            ) : (
              paginatedData.map((student, idx) => (
                <TableRow key={student.id}>
                  <TableCell>{page * rowsPerPage + idx + 1}</TableCell>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.registration_no}</TableCell>
                  <TableCell>
                    {viewMode === "mark" ? (
                        <ToggleButtonGroup
                        value={student.status}
                          exclusive
                        onChange={(_, value) => value && handleStatusChange(student.id, value)}
                          size="small"
                        color="primary"
                        >
                        <ToggleButton value="Present">Present</ToggleButton>
                        <ToggleButton value="Absent">Absent</ToggleButton>
                        <ToggleButton value="Late">Late</ToggleButton>
                        <ToggleButton value="Leave">Leave</ToggleButton>
                        </ToggleButtonGroup>
                    ) : (
                      <Alert severity={getStatusColor(student.status)} sx={{ py: 0, px: 1 }}>
                        {student.status}
                      </Alert>
                    )}
                  </TableCell>
                  {viewMode === "history" && (
                    <TableCell>{selectedDate.toLocaleDateString()}</TableCell>
                  )}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
        <TablePagination
          component="div"
          count={filteredData.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={e => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }}
          rowsPerPageOptions={[5, 10, 25, 50]}
        />
      </TableContainer>

      {/* Save Button - Only show in Mark Attendance mode */}
      {viewMode === "mark" && (
        <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
          <Button variant="contained" color="primary" onClick={handleSaveAttendance} disabled={attendance.length === 0 || loading}>
            Save Attendance
          </Button>
        </Box>
      )}
    </Box>
  );
} 