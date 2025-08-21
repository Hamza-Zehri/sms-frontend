import React, { useState, useEffect } from "react";
import {
  Typography,
  Grid,
  Card,
  CardContent,
  CardHeader,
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
  Accordion,
  AccordionSummary,
  AccordionDetails,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Divider,
  Checkbox,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assignment as AssignmentIcon,
  Book as BookIcon,
  School as SchoolIcon,
  ExpandMore as ExpandMoreIcon,
  Link as LinkIcon,
  LinkOff as LinkOffIcon,
} from "@mui/icons-material";
import axios from "axios";

export default function Subjects() {
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [classSubjects, setClassSubjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Dialog states
  const [subjectDialog, setSubjectDialog] = useState(false);
  const [assignmentDialog, setAssignmentDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [bulkAssignDialog, setBulkAssignDialog] = useState(false);
  const [bulkAssignClass, setBulkAssignClass] = useState(null);
  const [bulkAssignState, setBulkAssignState] = useState({}); // { subjectId: { checked, total_marks, passing_marks } }
  
  // Form states
  const [subjectForm, setSubjectForm] = useState({
    subject_name: "",
    subject_code: "",
    description: "",
  });
  
  const [assignmentForm, setAssignmentForm] = useState({
    class_id: "",
    subject_id: "",
    total_marks: 100,
    passing_marks: 33,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [subjectsRes, classesRes, classSubjectsRes] = await Promise.all([
        axios.get("http://localhost:5001/api/class-subjects"),
        axios.get("http://localhost:5001/api/classes"),
        axios.get("http://localhost:5001/api/class-subjects"),
      ]);
      
      setSubjects(subjectsRes.data);
      setClasses(classesRes.data);
      setClassSubjects(classSubjectsRes.data);
    } catch (err) {
      setError("Failed to load data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubjectSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/class-subjects/${selectedSubject.id}`, subjectForm);
        setSuccess("Subject updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/class-subjects", subjectForm);
        setSuccess("Subject added successfully!");
      }
      setSubjectDialog(false);
      resetSubjectForm();
      loadData();
    } catch (err) {
      setError("Failed to save subject: " + err.message);
    }
  };

  const handleAssignmentSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/class-subjects/${selectedAssignment.id}`, assignmentForm);
        setSuccess("Assignment updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/class-subjects", assignmentForm);
        setSuccess("Subject assigned to class successfully!");
      }
      setAssignmentDialog(false);
      resetAssignmentForm();
      loadData();
    } catch (err) {
      setError("Failed to save assignment: " + err.message);
    }
  };

  const handleEditSubject = (subject) => {
    setSelectedSubject(subject);
    setSubjectForm({
      subject_name: subject.subject_name,
      subject_code: subject.subject_code || "",
      description: subject.description || "",
    });
    setEditMode(true);
    setSubjectDialog(true);
  };

  const handleEditAssignment = (assignment) => {
    setSelectedAssignment(assignment);
    setAssignmentForm({
      class_id: assignment.class_id,
      subject_id: assignment.subject_id,
      total_marks: assignment.total_marks,
      passing_marks: assignment.passing_marks,
    });
    setEditMode(true);
    setAssignmentDialog(true);
  };

  const handleDeleteSubject = async (id) => {
    if (window.confirm("Are you sure you want to delete this subject? This will also remove all class assignments.")) {
      try {
        await axios.delete(`http://localhost:5001/api/class-subjects/${id}`);
        setSuccess("Subject deleted successfully!");
        loadData();
      } catch (err) {
        setError("Failed to delete subject: " + err.message);
      }
    }
  };

  const handleDeleteAssignment = async (id) => {
    if (window.confirm("Are you sure you want to remove this subject from the class?")) {
      try {
        await axios.delete(`http://localhost:5001/api/class-subjects/${id}`);
        setSuccess("Assignment removed successfully!");
        loadData();
      } catch (err) {
        setError("Failed to remove assignment: " + err.message);
      }
    }
  };

  const resetSubjectForm = () => {
    setSubjectForm({ subject_name: "", subject_code: "", description: "" });
    setSelectedSubject(null);
    setEditMode(false);
  };

  const resetAssignmentForm = () => {
    setAssignmentForm({ class_id: "", subject_id: "", total_marks: 100, passing_marks: 33 });
    setSelectedAssignment(null);
    setEditMode(false);
  };

  const getAssignmentsForSubject = (subjectId) => {
    return classSubjects.filter(assignment => assignment.subject_id === subjectId);
  };

  const getAssignmentsForClass = (classId) => {
    return classSubjects.filter(assignment => assignment.class_id === classId);
  };

  const getSubjectById = (subjectId) => {
    return subjects.find(subject => subject.id === subjectId);
  };

  const getClassById = (classId) => {
    return classes.find(cls => cls.id === classId);
  };

  const getUnassignedSubjects = (classId) => {
    const assignedSubjectIds = classSubjects
      .filter(assignment => assignment.class_id === classId)
      .map(assignment => assignment.subject_id);
    return subjects.filter(subject => !assignedSubjectIds.includes(subject.id));
  };

  // Open bulk assign dialog for a class
  const handleOpenBulkAssign = (cls) => {
    const assignments = getAssignmentsForClass(cls.id);
    const state = {};
    subjects.forEach(subject => {
      const found = assignments.find(a => a.subject_id === subject.id);
      state[subject.id] = found
        ? { checked: true, total_marks: found.total_marks, passing_marks: found.passing_marks, assignment_id: found.id }
        : { checked: false, total_marks: 100, passing_marks: 33 };
    });
    setBulkAssignClass(cls);
    setBulkAssignState(state);
    setBulkAssignDialog(true);
  };

  // Handle checkbox or input change
  const handleBulkAssignChange = (subjectId, field, value) => {
    setBulkAssignState(prev => ({
      ...prev,
      [subjectId]: {
        ...prev[subjectId],
        [field]: value,
      },
    }));
  };

  // Save all assignments for the class
  const handleBulkAssignSave = async () => {
    setLoading(true);
    setError("");
    try {
      // For each subject, if checked and not assigned, create; if unchecked and assigned, delete; if checked and assigned, update if marks changed
      const assignments = getAssignmentsForClass(bulkAssignClass.id);
      for (const subject of subjects) {
        const state = bulkAssignState[subject.id];
        const existing = assignments.find(a => a.subject_id === subject.id);
        if (state.checked) {
          if (!existing) {
            // Create new assignment
            await axios.post("http://localhost:5001/api/class-subjects", {
              class_id: bulkAssignClass.id,
              subject_id: subject.id,
              total_marks: state.total_marks,
              passing_marks: state.passing_marks,
            });
          } else if (
            existing.total_marks !== state.total_marks ||
            existing.passing_marks !== state.passing_marks
          ) {
            // Update marks if changed
            await axios.put(`http://localhost:5001/api/class-subjects/${existing.id}`,
              {
                class_id: bulkAssignClass.id,
                subject_id: subject.id,
                total_marks: state.total_marks,
                passing_marks: state.passing_marks,
              }
            );
          }
        } else if (existing) {
          // Remove assignment
          await axios.delete(`http://localhost:5001/api/class-subjects/${existing.id}`);
        }
      }
      setSuccess("Subjects assigned to class successfully!");
      setBulkAssignDialog(false);
      setBulkAssignClass(null);
      setBulkAssignState({});
      loadData();
    } catch (err) {
      setError("Failed to save assignments: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 1 }}>
          Subjects Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage subjects and their assignments to classes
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
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Subjects
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    {subjects.length}
                  </Typography>
                </Box>
                <BookIcon sx={{ fontSize: 40, color: '#1976d2' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Assignments
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                    {classSubjects.length}
                  </Typography>
                </Box>
                <AssignmentIcon sx={{ fontSize: 40, color: '#4caf50' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Classes with Subjects
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#ff9800' }}>
                    {new Set(classSubjects.map(assignment => assignment.class_id)).size}
                  </Typography>
                </Box>
                <SchoolIcon sx={{ fontSize: 40, color: '#ff9800' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Subjects List */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2', mb: 2 }}>
          All Subjects
        </Typography>
        <Grid container spacing={3}>
          {subjects.map((subject) => {
            const assignments = getAssignmentsForSubject(subject.id);
            return (
              <Grid item xs={12} sm={6} md={4} key={subject.id}>
                <Card sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  minHeight: 320,
                  borderRadius: 3,
                  boxShadow: 3,
                  p: 0,
                  background: '#fff',
                  position: 'relative',
                }}>
                  {/* School Header */}
                  <Box sx={{
                    background: 'linear-gradient(90deg, #1976d2 60%, #1565c0 100%)',
                    color: '#fff',
                    borderTopLeftRadius: 12,
                    borderTopRightRadius: 12,
                    p: 2,
                    textAlign: 'center',
                  }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold', letterSpacing: 1 }}>
                      Al-Farooq Residential School
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#e3e3e3' }}>
                      Khuzdar
                    </Typography>
                  </Box>
                  {/* Subject Info */}
                  <Box sx={{ flex: 1, p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                    <BookIcon sx={{ fontSize: 48, color: '#1976d2', mb: 1 }} />
                    <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1, color: '#222' }}>
                      {subject.subject_name}
                    </Typography>
                    <Chip label={subject.subject_code || 'No Code'} color="primary" variant="outlined" size="small" sx={{ mb: 1 }} />
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2, textAlign: 'center' }}>
                      {subject.description || 'No description'}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap', justifyContent: 'center', mb: 1 }}>
                      {assignments.map((assignment) => {
                        const cls = getClassById(assignment.class_id);
                        return (
                          <Chip
                            key={assignment.id}
                            label={cls ? cls.class_name : 'Unknown'}
                            size="small"
                            color="secondary"
                            variant="outlined"
                          />
                        );
                      })}
                    </Box>
                  </Box>
                  {/* Actions */}
                  <Box sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    borderTop: '1px solid #f0f0f0',
                    p: 2,
                    background: '#fafbfc',
                    borderBottomLeftRadius: 12,
                    borderBottomRightRadius: 12,
                  }}>
                    <Button
                      size="small"
                      variant="outlined"
                      color="primary"
                      startIcon={<EditIcon />}
                      onClick={() => handleEditSubject(subject)}
                    >
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      color="error"
                      startIcon={<DeleteIcon />}
                      onClick={() => handleDeleteSubject(subject.id)}
                    >
                      Delete
                    </Button>
                  </Box>
                </Card>
              </Grid>
            );
          })}
        </Grid>
        <Box sx={{ mt: 3, textAlign: 'right' }}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => {
              resetSubjectForm();
              setSubjectDialog(true);
            }}
          >
            Add Subject
          </Button>
        </Box>
      </Box>

      {/* Class-Subject Assignments */}
      <Card>
        <CardHeader
          title="Class-Subject Assignments"
          action={
            <Button
              variant="contained"
              startIcon={<LinkIcon />}
              onClick={() => {
                resetAssignmentForm();
                setAssignmentDialog(true);
              }}
            >
              Assign Subject
            </Button>
          }
        />
        <CardContent>
          {classes.map((cls) => {
            const assignments = getAssignmentsForClass(cls.id);
            const unassignedSubjects = getUnassignedSubjects(cls.id);
            
            return (
              <Accordion key={cls.id} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {cls.class_name}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Chip 
                        label={`${assignments.length} subjects`} 
                        color="primary" 
                        size="small" 
                      />
                      {unassignedSubjects.length > 0 && (
                        <Chip 
                          label={`${unassignedSubjects.length} available`} 
                          color="secondary" 
                          size="small" 
                        />
                      )}
                    </Box>
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {assignments.length > 0 ? (
                    <List>
                      {assignments.map((assignment, index) => {
                        const subject = getSubjectById(assignment.subject_id);
                        return (
                          <React.Fragment key={assignment.id}>
                            <ListItem>
                              <ListItemText
                                primary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                      {subject ? subject.subject_name : "Unknown Subject"}
                                    </Typography>
                                    <Chip 
                                      label={`${assignment.total_marks} marks`} 
                                      size="small" 
                                      color="primary" 
                                    />
                                    <Chip 
                                      label={`Pass: ${assignment.passing_marks}`} 
                                      size="small" 
                                      color={assignment.passing_marks <= 33 ? "success" : "warning"} 
                                    />
                                  </Box>
                                }
                                secondary={subject ? subject.description : ""}
                              />
                              <ListItemSecondaryAction>
                                <IconButton
                                  size="small"
                                  onClick={() => handleEditAssignment(assignment)}
                                  color="primary"
                                >
                                  <EditIcon />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  onClick={() => handleDeleteAssignment(assignment.id)}
                                  color="error"
                                >
                                  <LinkOffIcon />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                            {index < assignments.length - 1 && <Divider />}
                          </React.Fragment>
                        );
                      })}
                    </List>
                  ) : (
                    <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                      No subjects assigned to this class
                    </Typography>
                  )}
                  
                  {unassignedSubjects.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" color="textSecondary" sx={{ mb: 1 }}>
                        Available subjects to assign:
                      </Typography>
                      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                        {unassignedSubjects.map((subject) => (
                          <Chip
                            key={subject.id}
                            label={subject.subject_name}
                            size="small"
                            color="default"
                            variant="outlined"
                            onClick={() => {
                              setAssignmentForm({
                                class_id: cls.id,
                                subject_id: subject.id,
                                total_marks: 100,
                                passing_marks: 33,
                              });
                              setAssignmentDialog(true);
                            }}
                            sx={{ cursor: 'pointer' }}
                          />
                        ))}
                      </Box>
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </CardContent>
      </Card>

      {/* Classes List with Assign Subjects button */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ mb: 2 }}>Classes</Typography>
        <Grid container spacing={2}>
          {classes.map(cls => (
            <Grid item key={cls.id} xs={12} sm={6} md={4}>
              <Card>
                <CardHeader
                  avatar={<SchoolIcon color="primary" />}
                  title={cls.class_name}
                  subheader={`Section: ${cls.section || ''}`}
                  action={
                    <Button variant="contained" size="small" onClick={() => handleOpenBulkAssign(cls)}>
                      Assign Subjects
                    </Button>
                  }
                />
                <CardContent>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>Assigned Subjects:</Typography>
                  <List dense>
                    {getAssignmentsForClass(cls.id).map(a => {
                      const subj = getSubjectById(a.subject_id);
                      return subj ? (
                        <ListItem key={a.id}>
                          <ListItemText
                            primary={subj.subject_name}
                            secondary={`Total: ${a.total_marks}, Passing: ${a.passing_marks}`}
                          />
                        </ListItem>
                      ) : null;
                    })}
                  </List>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Bulk Assign Dialog */}
      <Dialog open={bulkAssignDialog} onClose={() => setBulkAssignDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Assign Subjects to {bulkAssignClass?.class_name}</DialogTitle>
        <DialogContent>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Assign</TableCell>
                <TableCell>Subject</TableCell>
                <TableCell>Total Marks</TableCell>
                <TableCell>Passing Marks</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {subjects.map(subject => (
                <TableRow key={subject.id}>
                  <TableCell>
                    <Checkbox
                      checked={bulkAssignState[subject.id]?.checked || false}
                      onChange={e => handleBulkAssignChange(subject.id, 'checked', e.target.checked)}
                    />
                  </TableCell>
                  <TableCell>{subject.subject_name}</TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={bulkAssignState[subject.id]?.total_marks || 100}
                      onChange={e => handleBulkAssignChange(subject.id, 'total_marks', Number(e.target.value))}
                      disabled={!bulkAssignState[subject.id]?.checked}
                      inputProps={{ min: 1 }}
                    />
                  </TableCell>
                  <TableCell>
                    <TextField
                      type="number"
                      size="small"
                      value={bulkAssignState[subject.id]?.passing_marks || 33}
                      onChange={e => handleBulkAssignChange(subject.id, 'passing_marks', Number(e.target.value))}
                      disabled={!bulkAssignState[subject.id]?.checked}
                      inputProps={{ min: 0, max: bulkAssignState[subject.id]?.total_marks || 100 }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBulkAssignDialog(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleBulkAssignSave}>Done</Button>
        </DialogActions>
      </Dialog>

      {/* Subject Dialog */}
      <Dialog open={subjectDialog} onClose={() => setSubjectDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Subject" : "Add New Subject"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Subject Name"
              value={subjectForm.subject_name}
              onChange={(e) => setSubjectForm({ ...subjectForm, subject_name: e.target.value })}
              sx={{ mb: 2 }}
              required
            />
            <TextField
              fullWidth
              label="Subject Code"
              value={subjectForm.subject_code}
              onChange={(e) => setSubjectForm({ ...subjectForm, subject_code: e.target.value })}
              sx={{ mb: 2 }}
              placeholder="e.g., MATH, ENG, SCI"
            />
            <TextField
              fullWidth
              label="Description"
              value={subjectForm.description}
              onChange={(e) => setSubjectForm({ ...subjectForm, description: e.target.value })}
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSubjectDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSubjectSubmit}
            disabled={!subjectForm.subject_name.trim()}
          >
            {editMode ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Assignment Dialog */}
      <Dialog open={assignmentDialog} onClose={() => setAssignmentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Assignment" : "Assign Subject to Class"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Class</InputLabel>
              <Select
                value={assignmentForm.class_id}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, class_id: e.target.value })}
                label="Class"
                required
              >
                {classes.map((cls) => (
                  <MenuItem key={cls.id} value={cls.id}>
                    {cls.class_name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Subject</InputLabel>
              <Select
                value={assignmentForm.subject_id}
                onChange={(e) => setAssignmentForm({ ...assignmentForm, subject_id: e.target.value })}
                label="Subject"
                required
              >
                {subjects.map((subject) => (
                  <MenuItem key={subject.id} value={subject.id}>
                    {subject.subject_name} ({subject.subject_code || "No Code"})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth
              label="Total Marks"
              type="number"
              value={assignmentForm.total_marks}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, total_marks: parseInt(e.target.value) })}
              sx={{ mb: 2 }}
              inputProps={{ min: 1, max: 200 }}
            />
            <TextField
              fullWidth
              label="Passing Marks"
              type="number"
              value={assignmentForm.passing_marks}
              onChange={(e) => setAssignmentForm({ ...assignmentForm, passing_marks: parseInt(e.target.value) })}
              inputProps={{ min: 1, max: assignmentForm.total_marks }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAssignmentDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleAssignmentSubmit}
            disabled={!assignmentForm.class_id || !assignmentForm.subject_id}
          >
            {editMode ? "Update" : "Assign"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Speed Dial for Quick Actions */}
      <SpeedDial
        ariaLabel="Quick Actions"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
      >
        <SpeedDialAction
          icon={<AddIcon />}
          tooltipTitle="Add Subject"
          onClick={() => {
            resetSubjectForm();
            setSubjectDialog(true);
          }}
        />
        <SpeedDialAction
          icon={<LinkIcon />}
          tooltipTitle="Assign Subject"
          onClick={() => {
            resetAssignmentForm();
            setAssignmentDialog(true);
          }}
        />
      </SpeedDial>
    </>
  );
} 