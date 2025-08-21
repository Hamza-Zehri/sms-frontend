import React, { useState, useEffect } from "react";
import {
  Typography,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  Chip,
  Alert,
  LinearProgress,
  SpeedDial,
  SpeedDialAction,
  SpeedDialIcon,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  Switch,
  FormControlLabel,
  Drawer,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Assignment as AssignmentIcon,
  Assessment as AssessmentIcon,
  School as SchoolIcon,
  Book as BookIcon,
  ExpandMore as ExpandMoreIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Grade as GradeIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import axios from "axios";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function Exams() {
  const [examTerms, setExamTerms] = useState([]);
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Dialog states
  const [termDialog, setTermDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedTerm, setSelectedTerm] = useState(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState(0);
  
  // Form states
  const [termForm, setTermForm] = useState({
    term_name: "",
    start_date: new Date(),
    end_date: new Date(),
    academic_year: new Date().getFullYear().toString(),
    is_active: true,
  });

  const [marksEntryDialog, setMarksEntryDialog] = useState(false);
  const [marksEntryClass, setMarksEntryClass] = useState(null);
  const [marksEntryStudents, setMarksEntryStudents] = useState([]);
  const [marksEntrySubjects, setMarksEntrySubjects] = useState([]);
  const [marksEntryData, setMarksEntryData] = useState([]); // [{studentId, studentInfo, subjects: [{subjectId, total, passing, obtained}]}]
  const [selectedExamTermId, setSelectedExamTermId] = useState("");
  // --- Redesigned Enter Marks Popup Logic ---
  const [loadingPopup, setLoadingPopup] = useState(false);

  // --- Subject Selection State ---
  const [selectedSubjects, setSelectedSubjects] = useState([]); // Array of selected subject IDs
  const [showSubjectSelection, setShowSubjectSelection] = useState(false);

  // --- Subject Selection Handlers ---
  const handleSubjectToggle = (subjectId) => {
    setSelectedSubjects(prev => {
      if (prev.includes(subjectId)) {
        return prev.filter(id => id !== subjectId);
      } else {
        return [...prev, subjectId];
      }
    });
  };

  const handleSelectAllSubjects = () => {
    const allSubjectIds = marksEntrySubjects.map(subj => subj.id);
    setSelectedSubjects(allSubjectIds);
  };

  const handleClearAllSubjects = () => {
    setSelectedSubjects([]);
  };

  // --- Get Filtered Subjects for Table ---
  const getFilteredSubjects = () => {
    return marksEntrySubjects.filter(subj => selectedSubjects.includes(subj.id));
  };

  // --- Update marksEntryData when subjects change ---
  useEffect(() => {
    if (marksEntryData.length > 0 && selectedSubjects.length > 0) {
      const filteredSubjects = getFilteredSubjects();
      setMarksEntryData(prev => prev.map(student => ({
        ...student,
        subjects: filteredSubjects.map(subj => {
          const existingSubject = student.subjects.find(s => s.subjectId === subj.id);
          return existingSubject || {
            subjectId: subj.id,
            subjectName: subj.subject_name,
            total: subj.total_marks,
            passing: subj.passing_marks,
            obtained: ''
          };
        })
      })));
    }
  }, [selectedSubjects]);

  // --- Initialize selected subjects when popup opens ---
  useEffect(() => {
    if (marksEntrySubjects.length > 0) {
      setSelectedSubjects(marksEntrySubjects.map(subj => subj.id));
    }
  }, [marksEntrySubjects]);
  // --- Side Drawer State ---
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [previousMarks, setPreviousMarks] = useState([]); // [{studentId, studentName, fatherName, roll, subjectId, subjectName, total, passing, obtained}]
  const [drawerLoading, setDrawerLoading] = useState(false);
  const [editingPreviousMarks, setEditingPreviousMarks] = useState([]); // Editable copy of previous marks
  const [updatingMarks, setUpdatingMarks] = useState(false);

  // --- Redesigned Marks Entry Table ---
  const renderMarksEntryTable = () => (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Serial No</TableCell>
          <TableCell>Student Name</TableCell>
          <TableCell>Father Name</TableCell>
          <TableCell>Roll No</TableCell>
          {marksEntrySubjects.map(subj => (
            <React.Fragment key={subj.id}>
              <TableCell>{subj.subject_name}</TableCell>
              <TableCell>Total</TableCell>
              <TableCell>Passing</TableCell>
              <TableCell>Obtain Marks</TableCell>
            </React.Fragment>
          ))}
        </TableRow>
      </TableHead>
      <TableBody>
        {marksEntryData.map((student, sIdx) => (
          <TableRow key={student.studentId}>
            <TableCell>{sIdx + 1}</TableCell>
            <TableCell>{student.studentInfo.name}</TableCell>
            <TableCell>{student.studentInfo.father_name}</TableCell>
            <TableCell>
              <TextField
                value={student.roll}
                onChange={e => handleRollChange(sIdx, e.target.value)}
                size="small"
                inputProps={{ style: { width: 60 } }}
              />
            </TableCell>
            {student.subjects.map((subj, subIdx) => (
              <React.Fragment key={subj.subjectId}>
                <TableCell>{subj.subjectName}</TableCell>
                <TableCell>{subj.total}</TableCell>
                <TableCell>{subj.passing}</TableCell>
                <TableCell>
                  <TextField
                    type="number"
                    value={subj.obtained}
                    onChange={e => handleObtainedChange(sIdx, subIdx, e.target.value)}
                    size="small"
                    inputProps={{ min: 0, max: subj.total, style: { width: 60 } }}
                    error={subj.obtained !== '' && (Number(subj.obtained) > Number(subj.total) || Number(subj.obtained) < 0)}
                    helperText={subj.obtained !== '' && Number(subj.obtained) < Number(subj.passing) ? 'Below passing' : ''}
                  />
                </TableCell>
              </React.Fragment>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  // --- Subject Selection Component ---
  const renderSubjectSelection = () => (
    <Box sx={{ mb: 2, p: 2, border: '1px solid #ddd', borderRadius: 1, bgcolor: '#f9f9f9' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
        <Typography variant="subtitle2" fontWeight="bold">Select Subjects for Marks Entry</Typography>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button size="small" variant="outlined" onClick={handleSelectAllSubjects}>Select All</Button>
          <Button size="small" variant="outlined" onClick={handleClearAllSubjects}>Clear All</Button>
        </Box>
      </Box>
      <Grid container spacing={1}>
        {marksEntrySubjects.map(subj => (
          <Grid item xs={6} sm={4} md={3} key={subj.id}>
            <FormControlLabel
              control={
                <input
                  type="checkbox"
                  checked={selectedSubjects.includes(subj.id)}
                  onChange={() => handleSubjectToggle(subj.id)}
                />
              }
              label={
                <Box>
                  <Typography variant="body2">{subj.subject_name}</Typography>
                  <Typography variant="caption" color="textSecondary">
                    Total: {subj.total_marks} | Pass: {subj.passing_marks}
                  </Typography>
                </Box>
              }
            />
          </Grid>
        ))}
      </Grid>
    </Box>
  );

  // --- Fetch Previous Marks ---
  const fetchPreviousMarks = async () => {
    if (!selectedExamTermId || !marksEntryClass) return;
    
    setDrawerLoading(true);
    try {
      const res = await axios.get(`http://localhost:5001/api/exam-results?exam_id=${selectedExamTermId}&class_id=${marksEntryClass.id}`);
      const results = Array.isArray(res.data) ? res.data : [];
      
      // Transform results to match our table structure
      const transformedMarks = results.map(result => ({
        id: result.id,
        studentId: result.student_id,
        studentName: result.student_name,
        fatherName: result.father_name,
        roll: result.roll_number || '',
        subjectId: result.subject_id,
        subjectName: result.subject_name,
        total: result.total_marks,
        passing: result.passing_marks,
        obtained: result.marks_obtained || ''
      }));
      
      setPreviousMarks(transformedMarks);
      setEditingPreviousMarks(transformedMarks); // Create editable copy
    } catch (err) {
      setError("Failed to fetch previous marks: " + err.message);
      setPreviousMarks([]);
      setEditingPreviousMarks([]);
    } finally {
      setDrawerLoading(false);
    }
  };

  // --- Update Previous Marks ---
  const handleUpdatePreviousMarks = async () => {
    setUpdatingMarks(true);
    try {
      for (const mark of editingPreviousMarks) {
        if (mark.obtained !== "" && !isNaN(mark.obtained)) {
          await axios.put(`http://localhost:5001/api/exam-results/${mark.id}`, {
            marks_obtained: Number(mark.obtained),
            remarks: ''
          });
        }
      }
      setSuccess("Previous marks updated successfully!");
      closeDrawer();
      // Refresh the data
      fetchPreviousMarks();
    } catch (err) {
      setError("Failed to update previous marks: " + err.message);
    } finally {
      setUpdatingMarks(false);
    }
  };

  // --- Handle Previous Marks Edit ---
  const handlePreviousMarksEdit = (index, field, value) => {
    setEditingPreviousMarks(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  // --- Download PDF for Previous Marks ---
  const handleDownloadPreviousPDF = () => {
    if (!marksEntryClass || !selectedExamTermId || editingPreviousMarks.length === 0) {
      alert('No previous marks to download.');
      return;
    }
    const term = examTerms.find(t => t.id === selectedExamTermId);
    const doc = new jsPDF();
    
    // Title
    doc.setFontSize(16);
    doc.text(`Previous Marks Sheet - ${marksEntryClass.class_name}`, 14, 16);
    doc.setFontSize(12);
    doc.text(`Exam/Term: ${term ? term.term_name : ''}`, 14, 24);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 24);
    
    // Table header
    const head = [
      ['Serial No', 'Student Name', 'Father Name', 'Roll No', 'Subject', 'Total', 'Passing', 'Obtain Marks']
    ];
    
    // Table body
    const body = editingPreviousMarks.map((mark, idx) => [
      idx + 1,
      mark.studentName,
      mark.fatherName,
      mark.roll,
      mark.subjectName,
      mark.total,
      mark.passing,
      mark.obtained !== '' ? mark.obtained : '-'
    ]);
    
    autoTable(doc, {
      head,
      body,
      startY: 32,
      styles: { fontSize: 9, cellPadding: 1 },
      headStyles: { fillColor: [25, 118, 210], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 245, 255] },
      margin: { left: 10, right: 10 },
      didDrawPage: (data) => {
        doc.setFontSize(10);
        doc.text('Generated by School Management System', 10, doc.internal.pageSize.height - 10);
      }
    });
    doc.save(`PreviousMarks_${marksEntryClass.class_name}_${term ? term.term_name : ''}.pdf`);
  };

  // --- Drawer: View/Edit Previous Marks ---
  const openDrawer = async () => {
    setDrawerOpen(true);
    await fetchPreviousMarks();
  };
  const closeDrawer = () => {
    setDrawerOpen(false);
    setPreviousMarks([]);
    setEditingPreviousMarks([]);
  };

  // --- Drawer Table ---
  const renderDrawerTable = () => (
    <Table size="small">
      <TableHead>
        <TableRow>
          <TableCell>Serial No</TableCell>
          <TableCell>Student Name</TableCell>
          <TableCell>Father Name</TableCell>
          <TableCell>Roll No</TableCell>
          <TableCell>Subject</TableCell>
          <TableCell>Total</TableCell>
          <TableCell>Passing</TableCell>
          <TableCell>Obtain Marks</TableCell>
        </TableRow>
      </TableHead>
      <TableBody>
        {editingPreviousMarks.map((mark, idx) => (
          <TableRow key={mark.studentId + '-' + mark.subjectId}>
            <TableCell>{idx + 1}</TableCell>
            <TableCell>{mark.studentName}</TableCell>
            <TableCell>{mark.fatherName}</TableCell>
            <TableCell>
              <TextField 
                value={mark.roll} 
                onChange={e => handlePreviousMarksEdit(idx, 'roll', e.target.value)}
                size="small" 
              />
            </TableCell>
            <TableCell>{mark.subjectName}</TableCell>
            <TableCell>{mark.total}</TableCell>
            <TableCell>{mark.passing}</TableCell>
            <TableCell>
              <TextField 
                value={mark.obtained} 
                onChange={e => handlePreviousMarksEdit(idx, 'obtained', e.target.value)}
                type="number"
                size="small"
                inputProps={{ min: 0, max: mark.total }}
                error={mark.obtained !== '' && (Number(mark.obtained) > Number(mark.total) || Number(mark.obtained) < 0)}
              />
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [termsRes, classesRes, subjectsRes] = await Promise.all([
        axios.get("http://localhost:5001/api/exam-terms"),
        axios.get("http://localhost:5001/api/classes"),
        axios.get("http://localhost:5001/api/subjects"),
      ]);
      
      setExamTerms(termsRes.data);
      setClasses(classesRes.data);
      setSubjects(subjectsRes.data);
    } catch (err) {
      setError("Failed to load data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTermSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/exam-terms/${selectedTerm.id}`, termForm);
        setSuccess("Exam term updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/exam-terms", termForm);
        setSuccess("Exam term created successfully!");
      }
      setTermDialog(false);
      resetTermForm();
      loadData();
    } catch (err) {
      setError("Failed to save exam term: " + err.message);
    }
  };

  const handleEditTerm = (term) => {
    setSelectedTerm(term);
    setTermForm({
      term_name: term.term_name,
      start_date: new Date(term.start_date),
      end_date: new Date(term.end_date),
      academic_year: term.academic_year,
      is_active: term.is_active,
    });
    setEditMode(true);
    setTermDialog(true);
  };

  const handleDeleteTerm = async (id) => {
    if (window.confirm("Are you sure you want to delete this exam term? This will also delete all related exams.")) {
      try {
        await axios.delete(`http://localhost:5001/api/exam-terms/${id}`);
        setSuccess("Exam term deleted successfully!");
        loadData();
      } catch (err) {
        setError("Failed to delete exam term: " + err.message);
      }
    }
  };

  const resetTermForm = () => {
    setTermForm({
      term_name: "",
      start_date: new Date(),
      end_date: new Date(),
      academic_year: new Date().getFullYear().toString(),
      is_active: true,
    });
    setSelectedTerm(null);
    setEditMode(false);
  };

  const getTermById = (termId) => {
    return examTerms.find(term => term.id === termId);
  };

  const getGrade = (marks, totalMarks) => {
    const percentage = (marks / totalMarks) * 100;
    if (percentage >= 90) return { grade: 'A+', color: 'success' };
    if (percentage >= 80) return { grade: 'A', color: 'success' };
    if (percentage >= 70) return { grade: 'B', color: 'primary' };
    if (percentage >= 60) return { grade: 'C', color: 'warning' };
    if (percentage >= 50) return { grade: 'D', color: 'error' };
    return { grade: 'F', color: 'error' };
  };

  const getExamStats = () => {
    const total = examTerms.length;
    const active = examTerms.filter(term => term.is_active).length;
    
    return { total, active };
  };

  const stats = getExamStats();

  // --- Redesigned Enter Marks Popup Logic ---
  const handleOpenMarksEntry = (cls) => {
    // Reset all popup-related state
    setMarksEntryData([]);
    setMarksEntrySubjects([]);
    setMarksEntryClass(null);
    setSelectedExamTermId("");
    setMarksEntryDialog(true); // Open immediately for spinner
    setLoadingPopup(true);
    // Fetch fresh data
    (async () => {
      let students = [];
      try {
        const res = await axios.get(`http://localhost:5001/api/students?class_id=${cls.id}`);
        students = Array.isArray(res.data) ? res.data : [];
      } catch (e) { students = []; }
      const classSubjects = subjects.filter(subj => subj.class_id === cls.id);
      setMarksEntrySubjects(classSubjects);
      setMarksEntryClass(cls);
      // Build data structure
      const data = students.map(student => ({
        studentId: student.id,
        studentInfo: student,
        roll: student.roll_number || '',
        subjects: classSubjects.map(subj => ({
          subjectId: subj.id,
          subjectName: subj.subject_name,
          total: subj.total_marks,
          passing: subj.passing_marks,
          obtained: ''
        }))
      }));
      setMarksEntryData(data);
      setLoadingPopup(false);
    })();
  };

  const handleObtainedChange = (studentIdx, subjectIdx, value) => {
    setMarksEntryData(prev => {
      const copy = [...prev];
      copy[studentIdx] = { ...copy[studentIdx], subjects: [...copy[studentIdx].subjects] };
      let v = value === '' ? '' : Math.max(0, Math.min(Number(value), copy[studentIdx].subjects[subjectIdx].total));
      copy[studentIdx].subjects[subjectIdx] = { ...copy[studentIdx].subjects[subjectIdx], obtained: v };
      return copy;
    });
  };

  const handleSaveAllMarks = async () => {
    if (!selectedExamTermId) {
      setError("Please select an exam/term.");
      return;
    }
    setLoading(true);
    try {
      for (const student of marksEntryData) {
        for (const subj of student.subjects) {
          if (subj.obtained !== "" && !isNaN(subj.obtained)) {
            await axios.post("http://localhost:5001/api/exam-results", {
              exam_id: Number(selectedExamTermId),
              student_id: Number(student.studentId),
              subject_id: Number(subj.subjectId),
              marks_obtained: Number(subj.obtained),
              remarks: ''
            });
          }
        }
      }
      setSuccess("Marks saved for all students!");
      setMarksEntryDialog(false);
    } catch (err) {
      setError("Failed to save marks: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCheckedChange = (studentIdx, value) => {
    setMarksEntryData(prev => {
      const copy = [...prev];
      copy[studentIdx] = { ...copy[studentIdx], checked: value };
      return copy;
    });
  };

  const handleRollChange = (studentIdx, value) => {
    setMarksEntryData(prev => {
      const copy = [...prev];
      copy[studentIdx] = { ...copy[studentIdx], roll: value };
      return copy;
    });
  };

  // PDF Download for Marksheet (Professional)
  const handleDownloadPDF = () => {
    if (!marksEntryClass || !selectedExamTermId || marksEntrySubjects.length === 0 || marksEntryData.length === 0) {
      alert('Please select a class, exam/term, and ensure there are students and subjects.');
      return;
    }
    const term = examTerms.find(t => t.id === selectedExamTermId);
    const doc = new jsPDF();
    // Title
    doc.setFontSize(16);
    doc.text(`Mark Sheet - ${marksEntryClass.class_name}`, 14, 16);
    doc.setFontSize(12);
    doc.text(`Exam/Term: ${term ? term.term_name : ''}`, 14, 24);
    doc.text(`Date: ${new Date().toLocaleDateString()}`, 150, 24);
    // Table header
    const head = [
      ['Student Name', 'Father Name', 'Roll No', ...marksEntrySubjects.map(s => `${s.subject_name} (${s.total_marks})`)]
    ];
    // Table body
    const body = marksEntryData.map(student => [
      student.studentInfo.name,
      student.studentInfo.father_name,
      student.roll,
      ...marksEntrySubjects.map(subj => {
        const subjData = student.subjects.find(s => s.subjectId === subj.id);
        return subjData ? (subjData.obtained !== '' ? subjData.obtained : '-') : '-';
      })
    ]);
    autoTable(doc, {
      head,
      body,
      startY: 32,
      styles: { fontSize: 10, cellPadding: 2 },
      headStyles: { fillColor: [25, 118, 210], textColor: 255, fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [240, 245, 255] },
      margin: { left: 10, right: 10 },
      didDrawPage: (data) => {
        doc.setFontSize(10);
        doc.text('Generated by School Management System', 10, doc.internal.pageSize.height - 10);
      }
    });
    doc.save(`MarkSheet_${marksEntryClass.class_name}_${term ? term.term_name : ''}.pdf`);
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 1 }}>
          Exam Terms Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage exam terms and their schedules
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess("")}>
          {success}
        </Alert>
      )}

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Terms
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    {stats.total}
                  </Typography>
                </Box>
                <AssignmentIcon sx={{ fontSize: 40, color: '#1976d2' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Active Terms
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                    {stats.active}
                  </Typography>
                </Box>
                <CheckCircleIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Exam Terms" />
          </Tabs>
        </Box>

        {/* Exam Terms Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Exam Terms</Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  resetTermForm();
                  setTermDialog(true);
                }}
              >
                Add Term
              </Button>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Term Name</TableCell>
                    <TableCell>Academic Year</TableCell>
                    <TableCell>Start Date</TableCell>
                    <TableCell>End Date</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {examTerms.map((term) => (
                    <TableRow key={term.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <AssignmentIcon sx={{ mr: 1, color: '#1976d2' }} />
                          {term.term_name}
                        </Box>
                      </TableCell>
                      <TableCell>{term.academic_year}</TableCell>
                      <TableCell>{new Date(term.start_date).toLocaleDateString()}</TableCell>
                      <TableCell>{new Date(term.end_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={term.is_active ? "Active" : "Inactive"}
                          color={term.is_active ? "success" : "default"}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleEditTerm(term)}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteTerm(term.id)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}
      </Card>

      {/* Render classes with Enter Marks button */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {classes.map(cls => (
          <Grid item xs={12} sm={6} md={4} key={cls.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">{cls.class_name}</Typography>
                <Button variant="contained" sx={{ mt: 2 }} onClick={() => handleOpenMarksEntry(cls)}>
                  Enter Marks
                </Button>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>
      {/* Marks Entry Modal */}
      <Dialog open={marksEntryDialog} onClose={() => setMarksEntryDialog(false)} maxWidth="xl" fullWidth>
        <DialogTitle>Enter Marks for {marksEntryClass?.class_name}</DialogTitle>
        <DialogContent>
          <FormControl sx={{ mb: 2, minWidth: 240 }}>
            <InputLabel>Select Exam/Term</InputLabel>
            <Select
              value={selectedExamTermId}
              onChange={e => setSelectedExamTermId(e.target.value)}
              label="Select Exam/Term"
            >
              <MenuItem value="">Select Exam/Term</MenuItem>
              {examTerms.map(term => (
                <MenuItem key={term.id} value={term.id}>{term.term_name}</MenuItem>
              ))}
            </Select>
          </FormControl>
          
          {loadingPopup ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 200 }}>
              <LinearProgress sx={{ width: '100%' }} />
            </Box>
          ) : (
            <Box>
              {renderMarksEntryTable()}
              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Button variant="contained" onClick={handleSaveAllMarks} disabled={!selectedExamTermId}>Save</Button>
                <Button variant="outlined" color="info" onClick={handleDownloadPDF} disabled={!selectedExamTermId || marksEntrySubjects.length === 0 || marksEntryData.length === 0}>Download PDF</Button>
                <Button variant="outlined" color="primary" onClick={openDrawer} disabled={!selectedExamTermId}>View Previous Sheets</Button>
              </Box>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMarksEntryDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleTermSubmit} disabled={!termForm.term_name || !termForm.academic_year}
          >
            {editMode ? "Update" : "Create"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Side Drawer for Previous Marks */}
      <Drawer anchor="right" open={drawerOpen} onClose={closeDrawer}>
        <Box sx={{ width: 800, p: 3 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Previous Marks Sheet</Typography>
          {drawerLoading ? (
            <LinearProgress sx={{ width: '100%', mb: 2 }} />
          ) : (
            <>
              {renderDrawerTable()}
              <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
                <Button variant="contained" color="success" onClick={handleUpdatePreviousMarks} disabled={updatingMarks}>Update</Button>
                <Button variant="outlined" color="info" onClick={handleDownloadPreviousPDF}>Download PDF</Button>
                <Button variant="outlined" color="error" onClick={closeDrawer}>Close</Button>
              </Box>
            </>
          )}
        </Box>
      </Drawer>

      {/* Speed Dial for Quick Actions */}
      <SpeedDial
        ariaLabel="Quick Actions"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
      >
        <SpeedDialAction
          icon={<AssignmentIcon />}
          tooltipTitle="Add Term"
          onClick={() => {
            resetTermForm();
            setTermDialog(true);
          }}
        />
      </SpeedDial>
    </>
  );
} 