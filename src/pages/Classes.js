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
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  School as SchoolIcon,
  Class as ClassIcon,
  ExpandMore as ExpandMoreIcon,
  People as PeopleIcon,
} from "@mui/icons-material";
import axios from "axios";

export default function Classes() {
  const [classes, setClasses] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Dialog states
  const [classDialog, setClassDialog] = useState(false);
  const [sectionDialog, setSectionDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedClass, setSelectedClass] = useState(null);
  const [selectedSection, setSelectedSection] = useState(null);
  
  // Form states
  const [classForm, setClassForm] = useState({
    class_name: "",
    description: "",
  });
  
  const [sectionForm, setSectionForm] = useState({
    class_id: "",
    section_name: "",
    capacity: 40,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [classesRes, sectionsRes] = await Promise.all([
        axios.get("http://localhost:5001/api/classes"),
axios.get("http://localhost:5001/api/sections"),
      ]);
      
      setClasses(classesRes.data);
      setSections(sectionsRes.data);
    } catch (err) {
      setError("Failed to load data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClassSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/classes/${selectedClass.id}`, classForm);
        setSuccess("Class updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/classes", classForm);
        setSuccess("Class added successfully!");
      }
      setClassDialog(false);
      resetClassForm();
      loadData();
    } catch (err) {
      setError("Failed to save class: " + err.message);
    }
  };

  const handleSectionSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/sections/${selectedSection.id}`, sectionForm);
        setSuccess("Section updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/sections", sectionForm);
        setSuccess("Section added successfully!");
      }
      setSectionDialog(false);
      resetSectionForm();
      loadData();
    } catch (err) {
      setError("Failed to save section: " + err.message);
    }
  };

  const handleEditClass = (cls) => {
    setSelectedClass(cls);
    setClassForm({
      class_name: cls.class_name,
      description: cls.description || "",
    });
    setEditMode(true);
    setClassDialog(true);
  };

  const handleEditSection = (section) => {
    setSelectedSection(section);
    setSectionForm({
      class_id: section.class_id,
      section_name: section.section_name,
      capacity: section.capacity,
    });
    setEditMode(true);
    setSectionDialog(true);
  };

  const handleDeleteClass = async (id) => {
    if (window.confirm("Are you sure you want to delete this class? This will also delete all associated sections.")) {
      try {
        await axios.delete(`http://localhost:5001/api/classes/${id}`);
        setSuccess("Class deleted successfully!");
        loadData();
      } catch (err) {
        setError("Failed to delete class: " + err.message);
      }
    }
  };

  const handleDeleteSection = async (id) => {
    if (window.confirm("Are you sure you want to delete this section?")) {
      try {
        await axios.delete(`http://localhost:5001/api/sections/${id}`);
        setSuccess("Section deleted successfully!");
        loadData();
      } catch (err) {
        setError("Failed to delete section: " + err.message);
      }
    }
  };

  const resetClassForm = () => {
    setClassForm({ class_name: "", description: "" });
    setSelectedClass(null);
    setEditMode(false);
  };

  const resetSectionForm = () => {
    setSectionForm({ class_id: "", section_name: "", capacity: 40 });
    setSelectedSection(null);
    setEditMode(false);
  };

  const getSectionsForClass = (classId) => {
    return sections.filter(section => section.class_id === classId);
  };

  const getStudentCountForSection = (classId, sectionName) => {
    // This would need to be implemented with actual student data
    return Math.floor(Math.random() * 35) + 5; // Mock data for now
  };

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 1 }}>
          Classes & Sections Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage classes, sections, and their configurations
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

      {/* Classes Overview */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography color="textSecondary" gutterBottom variant="h6">
                    Total Classes
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    {classes.length}
                  </Typography>
                </Box>
                <SchoolIcon sx={{ fontSize: 40, color: '#1976d2' }} />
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
                    Total Sections
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                    {sections.length}
                  </Typography>
                </Box>
                <ClassIcon sx={{ fontSize: 40, color: '#4caf50' }} />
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
                    Average Students
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#ff9800' }}>
                    {classes.length > 0 ? Math.round(sections.length * 25 / classes.length) : 0}
                  </Typography>
                </Box>
                <PeopleIcon sx={{ fontSize: 40, color: '#ff9800' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Classes List */}
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title="Classes"
          action={
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                resetClassForm();
                setClassDialog(true);
              }}
            >
              Add Class
            </Button>
          }
        />
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Class Name</TableCell>
                  <TableCell>Description</TableCell>
                  <TableCell>Sections</TableCell>
                  <TableCell>Total Students</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {classes.map((cls) => {
                  const classSections = getSectionsForClass(cls.id);
                  const totalStudents = classSections.reduce((sum, section) => 
                    sum + getStudentCountForSection(cls.id, section.section_name), 0
                  );
                  
                  return (
                    <TableRow key={cls.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <SchoolIcon sx={{ mr: 1, color: '#1976d2' }} />
                          <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                            {cls.class_name}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>{cls.description || "No description"}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {classSections.map((section) => (
                            <Chip
                              key={section.id}
                              label={section.section_name}
                              size="small"
                              color="primary"
                              variant="outlined"
                            />
                          ))}
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" color="textSecondary">
                          {totalStudents} students
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <IconButton
                          size="small"
                          onClick={() => handleEditClass(cls)}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDeleteClass(cls.id)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Sections by Class */}
      <Card>
        <CardHeader
          title="Sections by Class"
          action={
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                resetSectionForm();
                setSectionDialog(true);
              }}
            >
              Add Section
            </Button>
          }
        />
        <CardContent>
          {classes.map((cls) => {
            const classSections = getSectionsForClass(cls.id);
            
            return (
              <Accordion key={cls.id} sx={{ mb: 1 }}>
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                    <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                      {cls.class_name}
                    </Typography>
                    <Chip 
                      label={`${classSections.length} sections`} 
                      color="primary" 
                      size="small" 
                    />
                  </Box>
                </AccordionSummary>
                <AccordionDetails>
                  {classSections.length > 0 ? (
                    <List>
                      {classSections.map((section, index) => (
                        <React.Fragment key={section.id}>
                          <ListItem>
                            <ListItemText
                              primary={
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mr: 2 }}>
                                    Section {section.section_name}
                                  </Typography>
                                  <Chip 
                                    label={`${getStudentCountForSection(cls.id, section.section_name)} students`} 
                                    size="small" 
                                    color="secondary" 
                                  />
                                </Box>
                              }
                              secondary={`Capacity: ${section.capacity} students`}
                            />
                            <ListItemSecondaryAction>
                              <IconButton
                                size="small"
                                onClick={() => handleEditSection(section)}
                                color="primary"
                              >
                                <EditIcon />
                              </IconButton>
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteSection(section.id)}
                                color="error"
                              >
                                <DeleteIcon />
                              </IconButton>
                            </ListItemSecondaryAction>
                          </ListItem>
                          {index < classSections.length - 1 && <Divider />}
                        </React.Fragment>
                      ))}
                    </List>
                  ) : (
                    <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                      No sections found for this class
                    </Typography>
                  )}
                </AccordionDetails>
              </Accordion>
            );
          })}
        </CardContent>
      </Card>

      {/* Class Dialog */}
      <Dialog open={classDialog} onClose={() => setClassDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Class" : "Add New Class"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <TextField
              fullWidth
              label="Class Name"
              value={classForm.class_name}
              onChange={(e) => setClassForm({ ...classForm, class_name: e.target.value })}
              sx={{ mb: 2 }}
              required
            />
            <TextField
              fullWidth
              label="Description"
              value={classForm.description}
              onChange={(e) => setClassForm({ ...classForm, description: e.target.value })}
              multiline
              rows={3}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setClassDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleClassSubmit}
            disabled={!classForm.class_name.trim()}
          >
            {editMode ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Section Dialog */}
      <Dialog open={sectionDialog} onClose={() => setSectionDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Section" : "Add New Section"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <FormControl fullWidth sx={{ mb: 2 }}>
              <InputLabel>Class</InputLabel>
              <Select
                value={sectionForm.class_id}
                onChange={(e) => setSectionForm({ ...sectionForm, class_id: e.target.value })}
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
            <TextField
              fullWidth
              label="Section Name"
              value={sectionForm.section_name}
              onChange={(e) => setSectionForm({ ...sectionForm, section_name: e.target.value })}
              sx={{ mb: 2 }}
              required
            />
            <TextField
              fullWidth
              label="Capacity"
              type="number"
              value={sectionForm.capacity}
              onChange={(e) => setSectionForm({ ...sectionForm, capacity: parseInt(e.target.value) })}
              inputProps={{ min: 1, max: 100 }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSectionDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handleSectionSubmit}
            disabled={!sectionForm.class_id || !sectionForm.section_name.trim()}
          >
            {editMode ? "Update" : "Add"}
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
          tooltipTitle="Add Class"
          onClick={() => {
            resetClassForm();
            setClassDialog(true);
          }}
        />
        <SpeedDialAction
          icon={<ClassIcon />}
          tooltipTitle="Add Section"
          onClick={() => {
            resetSectionForm();
            setSectionDialog(true);
          }}
        />
      </SpeedDial>
    </>
  );
} 