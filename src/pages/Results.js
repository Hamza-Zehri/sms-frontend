import React, { useState, useEffect } from "react";
import {
  Typography, Box, FormControl, InputLabel, Select, MenuItem, TextField, Button, Table, TableHead, TableRow, TableCell, TableBody, CircularProgress, Snackbar, TablePagination, TableSortLabel, Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Grid, Tooltip, Skeleton, Card, CardContent
} from "@mui/material";
import DownloadIcon from '@mui/icons-material/Download';
import PrintIcon from '@mui/icons-material/Print';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import axios from 'axios';
 
export default function Results() {
  const [classes, setClasses] = useState([]);
  const [examTerms, setExamTerms] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedTermId, setSelectedTermId] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [results, setResults] = useState([]);
  const [resultsLoading, setResultsLoading] = useState(false);
  const [statistics, setStatistics] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [orderBy, setOrderBy] = useState('student_name');
  const [order, setOrder] = useState('asc');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [editMarks, setEditMarks] = useState("");
  const [editRemarks, setEditRemarks] = useState("");
  // Add Result modal state
  const [addStudentId, setAddStudentId] = useState("");
  const [addSubjectId, setAddSubjectId] = useState("");
  const [addTermId, setAddTermId] = useState("");
  const [addMarks, setAddMarks] = useState("");
  const [addRemarks, setAddRemarks] = useState("");
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [addLoading, setAddLoading] = useState(false);

  useEffect(() => {
    axios.get("http://localhost:5001/api/classes").then(res => setClasses(res.data));
    axios.get("http://localhost:5001/api/exam-terms").then(res => setExamTerms(res.data));
    axios.get("http://localhost:5001/api/students").then(res => setStudents(res.data));
    axios.get("http://localhost:5001/api/subjects").then(res => setSubjects(res.data));
  }, []);

  // Fetch statistics
  useEffect(() => {
    axios.get('http://localhost:5001/api/results/statistics/summary').then(res => setStatistics(res.data));
  }, []);

  // Fetch results when filters change
  useEffect(() => {
    const fetchResults = async () => {
      setResultsLoading(true);
      try {
        const params = {};
        if (selectedClassId) params.class_id = selectedClassId;
        if (selectedTermId) params.term_id = selectedTermId;
        if (searchTerm) params.search = searchTerm;
        const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
        const url = `http://localhost:5001/api/results${query ? '?' + query : ''}`;
        const res = await axios.get(url);
        setResults(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setResults([]);
      } finally {
        setResultsLoading(false);
      }
    };
    fetchResults();
  }, [selectedClassId, selectedTermId, searchTerm]);

  const handleSort = (property) => {
    const isAsc = orderBy === property && order === 'asc';
    setOrder(isAsc ? 'desc' : 'asc');
    setOrderBy(property);
  };
  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };
  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  function descendingComparator(a, b, orderBy) {
    if (b[orderBy] < a[orderBy]) return -1;
    if (b[orderBy] > a[orderBy]) return 1;
    return 0;
  }
  function getComparator(order, orderBy) {
    return order === 'desc'
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }
  const safeResults = Array.isArray(results) ? results : [];
  const sortedResults = safeResults.slice().sort(getComparator(order, orderBy));
  const paginatedResults = sortedResults.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  // Actions
  const handleEditClick = (result) => {
    setSelectedResult(result);
    setEditMarks(result.marks_obtained);
    setEditRemarks(result.remarks || "");
    setEditDialogOpen(true);
  };
  const handleEditSave = async () => {
    if (!selectedResult) return;
    try {
      await axios.put(`http://localhost:5001/api/results/${selectedResult.id}`, {
        marks_obtained: editMarks,
        remarks: editRemarks
      });
      setSnackbar({ open: true, message: 'Result updated!', severity: 'success' });
      setEditDialogOpen(false);
      setSelectedResult(null);
      // Refresh results
      const params = {};
      if (selectedClassId) params.class_id = selectedClassId;
      if (selectedTermId) params.term_id = selectedTermId;
      if (searchTerm) params.search = searchTerm;
      const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
      const url = `http://localhost:5001/api/results${query ? '?' + query : ''}`;
      const res = await axios.get(url);
      setResults(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to update result', severity: 'error' });
    }
  };
  const handleDeleteClick = (result) => {
    setSelectedResult(result);
    setDeleteDialogOpen(true);
  };
  const handleDeleteConfirm = async () => {
    if (!selectedResult) return;
    try {
      await axios.delete(`http://localhost:5001/api/results/${selectedResult.id}`);
      setSnackbar({ open: true, message: 'Result deleted!', severity: 'success' });
      setDeleteDialogOpen(false);
      setSelectedResult(null);
      // Refresh results
      const params = {};
      if (selectedClassId) params.class_id = selectedClassId;
      if (selectedTermId) params.term_id = selectedTermId;
      if (searchTerm) params.search = searchTerm;
      const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
      const url = `http://localhost:5001/api/results${query ? '?' + query : ''}`;
      const res = await axios.get(url);
      setResults(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to delete result', severity: 'error' });
    }
  };
  const getGrade = (percentage) => {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    return 'F';
  };
  // Print/Download
  const handlePrintClick = async (result) => {
    const doc = new jsPDF();
    autoTable(doc, {
      head: [["Student Name", "Reg No", "Class", "Subject", "Exam Term", "Marks Obtained", "Total Marks", "Percentage", "Grade", "Status"]],
      body: [[
        result.student_name,
        result.registration_no,
        result.class_name,
        result.subject_name,
        result.term_name,
        result.marks_obtained,
        result.total_marks,
        result.percentage !== null ? result.percentage + '%' : '-',
        result.grade || '-',
        result.status || '-'
      ]],
    });
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };
  const handleDownloadPDF = async () => {
    if (!paginatedResults.length) {
      alert('No results to download.');
      return;
    }
    const doc = new jsPDF();
    autoTable(doc, {
      head: [["Student Name", "Reg No", "Class", "Subject", "Exam Term", "Marks Obtained", "Total Marks", "Percentage", "Grade", "Status"]],
      body: paginatedResults.map(result => [
        result.student_name,
        result.registration_no,
        result.class_name,
        result.subject_name,
        result.term_name,
        result.marks_obtained,
        result.total_marks,
        result.percentage !== null ? result.percentage + '%' : '-',
        result.grade || '-',
        result.status || '-'
      ]),
    });
    doc.save('results.pdf');
  };
  const handlePrintAll = async () => {
    if (!paginatedResults.length) {
      alert('No results to print.');
      return;
    }
    const doc = new jsPDF();
      autoTable(doc, {
      head: [["Student Name", "Reg No", "Class", "Subject", "Exam Term", "Marks Obtained", "Total Marks", "Percentage", "Grade", "Status"]],
      body: paginatedResults.map(result => [
        result.student_name,
        result.registration_no,
        result.class_name,
        result.subject_name,
        result.term_name,
        result.marks_obtained,
        result.total_marks,
        result.percentage !== null ? result.percentage + '%' : '-',
        result.grade || '-',
        result.status || '-'
      ]),
      });
    doc.autoPrint();
    window.open(doc.output('bloburl'), '_blank');
  };
  const handleReset = () => {
    setSelectedClassId("");
    setSelectedTermId("");
    setSearchTerm("");
  };

  // Add Result Modal logic
  const handleAddResult = () => {
    setAddStudentId("");
    setAddSubjectId("");
    setAddTermId("");
    setAddMarks("");
    setAddRemarks("");
    setAddDialogOpen(true);
  };
  const handleAddResultSave = async () => {
    setAddLoading(true);
    try {
      await axios.post("http://localhost:5001/api/results", {
        exam_id: addTermId, // You may need to map this to the correct exam_id
        student_id: addStudentId,
        marks_obtained: addMarks,
        remarks: addRemarks
      });
      setSnackbar({ open: true, message: 'Result added!', severity: 'success' });
      setAddDialogOpen(false);
      // Refresh results
      const params = {};
      if (selectedClassId) params.class_id = selectedClassId;
      if (selectedTermId) params.term_id = selectedTermId;
      if (searchTerm) params.search = searchTerm;
      const query = Object.keys(params).map(k => `${k}=${encodeURIComponent(params[k])}`).join('&');
      const url = `http://localhost:5001/api/results${query ? '?' + query : ''}`;
      const res = await axios.get(url);
      setResults(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setSnackbar({ open: true, message: 'Failed to add result', severity: 'error' });
    } finally {
      setAddLoading(false);
    }
  };

  // Loading skeletons
  const renderSkeletonRows = () => Array.from({ length: rowsPerPage }).map((_, idx) => (
    <TableRow key={idx}>
      {Array.from({ length: 11 }).map((__, cidx) => (
        <TableCell key={cidx}><Skeleton /></TableCell>
      ))}
    </TableRow>
  ));

  return (
    <Box>
      <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 2 }}>
        Results
      </Typography>
      <Typography variant="subtitle1" sx={{ mb: 3, color: 'text.secondary' }}>
        View and manage student exam results
      </Typography>
      {/* Statistics Cards */}
      {statistics ? (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#e3f2fd', boxShadow: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary">Top Performer</Typography>
                <Typography variant="h6">{statistics.topPerformer?.name || 'N/A'}</Typography>
                <Typography variant="body2">{statistics.topPerformer?.class_name || ''}</Typography>
                <Typography variant="body2">Marks: {statistics.topPerformer?.total_marks || '-'}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#f1f8e9', boxShadow: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary">Average Score</Typography>
                <Typography variant="h6">{statistics.averageScore !== null ? statistics.averageScore : 'N/A'}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#fff3e0', boxShadow: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary">Pass Rate</Typography>
                <Typography variant="h6">{typeof statistics.passRate === 'number' ? `${statistics.passRate}%` : 'N/A'}</Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ bgcolor: '#fce4ec', boxShadow: 2 }}>
              <CardContent>
                <Typography variant="subtitle2" color="textSecondary">Total Results</Typography>
                <Typography variant="h6">{statistics.totalResults !== undefined ? statistics.totalResults : 'N/A'}</Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Box sx={{ mb: 3 }}><Skeleton variant="rectangular" height={80} /></Box>
      )}
      {/* Filter Bar */}
      <Grid container spacing={2} alignItems="center" sx={{ mb: 3, bgcolor: '#f5f7fa', p: 2, borderRadius: 2, boxShadow: 1 }}>
        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
            <InputLabel>Class</InputLabel>
            <Select value={selectedClassId} onChange={e => setSelectedClassId(e.target.value)} label="Class">
              <MenuItem value="">All Classes</MenuItem>
              {classes.map(cls => <MenuItem key={cls.id} value={cls.id}>{cls.class_name}</MenuItem>)}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <FormControl fullWidth size="small">
          <InputLabel>Exam Term</InputLabel>
          <Select value={selectedTermId} onChange={e => setSelectedTermId(e.target.value)} label="Exam Term">
              <MenuItem value="">All Terms</MenuItem>
            {examTerms.map(term => <MenuItem key={term.id} value={term.id}>{term.term_name}</MenuItem>)}
          </Select>
        </FormControl>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <TextField
            label="Search Student"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            variant="outlined"
            size="small"
            fullWidth
          />
        </Grid>
        <Grid item xs={12} sm={6} md={2}>
          <Button variant="outlined" onClick={handleReset} fullWidth>Reset</Button>
        </Grid>
        <Grid item xs={12} sm={6} md={1}>
          <Button variant="contained" color="success" onClick={handleDownloadPDF} startIcon={<DownloadIcon />} fullWidth>PDF</Button>
        </Grid>
        <Grid item xs={12} sm={6} md={1}>
          <Button variant="contained" color="info" onClick={handlePrintAll} startIcon={<PrintIcon />} fullWidth>Print</Button>
        </Grid>
        <Grid item xs={12} sm={6} md={1}>
          <Button variant="contained" color="primary" onClick={handleAddResult} startIcon={<AddIcon />} fullWidth>Add</Button>
        </Grid>
      </Grid>
      {/* Results Table */}
      <Box sx={{ mt: 2, bgcolor: '#fff', borderRadius: 2, boxShadow: 2, p: 2 }}>
        <Typography variant="h6" sx={{ mb: 1, fontWeight: 'bold', color: '#1976d2' }}>Results</Typography>
        {resultsLoading ? (
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                {Array.from({ length: 11 }).map((_, idx) => (
                  <TableCell key={idx}><Skeleton /></TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>{renderSkeletonRows()}</TableBody>
          </Table>
        ) : (
          <>
            <Table size="small" stickyHeader>
                <TableHead>
                <TableRow sx={{ bgcolor: '#e3f2fd' }}>
                  <TableCell sortDirection={orderBy === 'student_name' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'student_name'}
                      direction={orderBy === 'student_name' ? order : 'asc'}
                      onClick={() => handleSort('student_name')}
                    >Student Name</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'registration_no' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'registration_no'}
                      direction={orderBy === 'registration_no' ? order : 'asc'}
                      onClick={() => handleSort('registration_no')}
                    >Reg No</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'class_name' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'class_name'}
                      direction={orderBy === 'class_name' ? order : 'asc'}
                      onClick={() => handleSort('class_name')}
                    >Class</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'subject_name' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'subject_name'}
                      direction={orderBy === 'subject_name' ? order : 'asc'}
                      onClick={() => handleSort('subject_name')}
                    >Subject</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'term_name' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'term_name'}
                      direction={orderBy === 'term_name' ? order : 'asc'}
                      onClick={() => handleSort('term_name')}
                    >Exam Term</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'marks_obtained' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'marks_obtained'}
                      direction={orderBy === 'marks_obtained' ? order : 'asc'}
                      onClick={() => handleSort('marks_obtained')}
                    >Marks Obtained</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'total_marks' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'total_marks'}
                      direction={orderBy === 'total_marks' ? order : 'asc'}
                      onClick={() => handleSort('total_marks')}
                    >Total Marks</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'percentage' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'percentage'}
                      direction={orderBy === 'percentage' ? order : 'asc'}
                      onClick={() => handleSort('percentage')}
                    >Percentage</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'grade' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'grade'}
                      direction={orderBy === 'grade' ? order : 'asc'}
                      onClick={() => handleSort('grade')}
                    >Grade</TableSortLabel>
                  </TableCell>
                  <TableCell sortDirection={orderBy === 'status' ? order : false} sx={{ fontWeight: 'bold' }}>
                    <TableSortLabel
                      active={orderBy === 'status'}
                      direction={orderBy === 'status' ? order : 'asc'}
                      onClick={() => handleSort('status')}
                    >Status</TableSortLabel>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginatedResults.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={11} align="center">
                      <Typography variant="body1" color="text.secondary" sx={{ my: 3 }}>
                        No results found. Click <b>Add</b> to enter a new result.
                      </Typography>
                    </TableCell>
                  </TableRow>
                ) : paginatedResults.map((row) => (
                  <TableRow key={row.id} hover sx={{ bgcolor: row.status === 'Fail' ? '#ffebee' : 'inherit' }}>
                    <TableCell>{row.student_name}</TableCell>
                    <TableCell>{row.registration_no}</TableCell>
                    <TableCell>{row.class_name}</TableCell>
                    <TableCell>{row.subject_name}</TableCell>
                    <TableCell>{row.term_name}</TableCell>
                    <TableCell>{row.marks_obtained}</TableCell>
                    <TableCell>{row.total_marks}</TableCell>
                    <TableCell>{row.percentage !== null ? row.percentage + '%' : '-'}</TableCell>
                    <TableCell>
                      <Chip label={row.grade || '-'} color={row.grade === 'A+' || row.grade === 'A' ? 'success' : row.grade === 'B' ? 'primary' : row.grade === 'C' ? 'warning' : row.grade === 'D' ? 'error' : 'default'} size="small" />
                    </TableCell>
                    <TableCell>
                      <Chip label={row.status || '-'} color={row.status === 'Pass' ? 'success' : 'error'} size="small" />
                    </TableCell>
                      <TableCell>
                      <Tooltip title="Edit"><IconButton size="small" onClick={() => handleEditClick(row)}><EditIcon /></IconButton></Tooltip>
                      <Tooltip title="Delete"><IconButton size="small" onClick={() => handleDeleteClick(row)}><DeleteIcon /></IconButton></Tooltip>
                      <Tooltip title="Print"><IconButton size="small" onClick={() => handlePrintClick(row)}><PrintIcon /></IconButton></Tooltip>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            <TablePagination
              component="div"
              count={results.length}
              page={page}
              onPageChange={handleChangePage}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={handleChangeRowsPerPage}
              rowsPerPageOptions={[5, 10, 25, 50]}
            />
          </>
        )}
            </Box>
      {/* Add Result Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)}>
        <DialogTitle>Add Result</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mb: 2 }} size="small">
            <InputLabel>Student</InputLabel>
            <Select value={addStudentId} onChange={e => setAddStudentId(e.target.value)} label="Student">
              <MenuItem value="">Select Student</MenuItem>
              {students.map(s => <MenuItem key={s.id} value={s.id}>{s.name} ({s.registration_number})</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }} size="small">
            <InputLabel>Subject</InputLabel>
            <Select value={addSubjectId} onChange={e => setAddSubjectId(e.target.value)} label="Subject">
              <MenuItem value="">Select Subject</MenuItem>
              {subjects.map(sub => <MenuItem key={sub.id} value={sub.id}>{sub.subject_name}</MenuItem>)}
            </Select>
          </FormControl>
          <FormControl fullWidth sx={{ mb: 2 }} size="small">
            <InputLabel>Exam Term</InputLabel>
            <Select value={addTermId} onChange={e => setAddTermId(e.target.value)} label="Exam Term">
              <MenuItem value="">Select Term</MenuItem>
              {examTerms.map(term => <MenuItem key={term.id} value={term.id}>{term.term_name}</MenuItem>)}
            </Select>
          </FormControl>
          <TextField
            label="Marks Obtained"
            type="number"
            value={addMarks}
            onChange={e => setAddMarks(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
          <TextField
            label="Remarks"
            value={addRemarks}
            onChange={e => setAddRemarks(e.target.value)}
            fullWidth
            multiline
            rows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAddResultSave} disabled={addLoading || !addStudentId || !addSubjectId || !addTermId || !addMarks}>Save</Button>
        </DialogActions>
      </Dialog>
      {/* Edit Result Dialog */}
      <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)}>
        <DialogTitle>Edit Result</DialogTitle>
        <DialogContent>
          <TextField
            label="Marks Obtained"
            type="number"
            value={editMarks}
            onChange={e => setEditMarks(e.target.value)}
            fullWidth
            sx={{ mb: 2 }}
          />
        <TextField
            label="Remarks"
            value={editRemarks}
            onChange={e => setEditRemarks(e.target.value)}
            fullWidth
            multiline
            rows={2}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setEditDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleEditSave}>Save</Button>
        </DialogActions>
      </Dialog>
      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
        <DialogTitle>Delete Result</DialogTitle>
        <DialogContent>
          <Typography>Are you sure you want to delete this result?</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" color="error" onClick={handleDeleteConfirm}>Delete</Button>
        </DialogActions>
      </Dialog>
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        message={snackbar.message}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        ContentProps={{ sx: { background: snackbar.severity === 'success' ? '#43a047' : '#d32f2f' } }}
      />
    </Box>
  );
} 