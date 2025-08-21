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
  Tabs,
  Tab,
  
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  AttachMoney as MoneyIcon,
  People as PeopleIcon,
  Payment as PaymentIcon,
  History as HistoryIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  CalendarToday as CalendarIcon,
  ExpandMore as ExpandMoreIcon,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import axios from "axios";

export default function Salary() {
  const [employees, setEmployees] = useState([]);
  const [salaryPayments, setSalaryPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Dialog states
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState(null);
  
  // Tab state
  const [activeTab, setActiveTab] = useState(0);
  
  // Form states
  const [paymentForm, setPaymentForm] = useState({
    employee_id: "",
    payment_month: "",
    basic_salary: "",
    allowances: 0,
    deductions: 0,
    net_salary: "",
    payment_date: new Date(),
    payment_method: "Cash",
    remarks: "",
  });
  
  // Filter states
  const [filters, setFilters] = useState({
    employee_id: "",
    payment_month: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Calculate net salary when basic salary, allowances, or deductions change
    const basic = parseFloat(paymentForm.basic_salary) || 0;
    const allowances = parseFloat(paymentForm.allowances) || 0;
    const deductions = parseFloat(paymentForm.deductions) || 0;
    const net = basic + allowances - deductions;
    
    setPaymentForm(prev => ({
      ...prev,
      net_salary: net.toString()
    }));
  }, [paymentForm.basic_salary, paymentForm.allowances, paymentForm.deductions]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [employeesRes, paymentsRes] = await Promise.all([
        axios.get("http://localhost:5001/api/employees"),
        axios.get("http://localhost:5001/api/salary-payments"),
      ]);
      
      setEmployees(employeesRes.data);
      setSalaryPayments(paymentsRes.data);
    } catch (err) {
      setError("Failed to load data: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const loadFilteredPayments = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.employee_id) {
        params.append('employee_id', filters.employee_id);
      }
      if (filters.payment_month) {
        params.append('payment_month', filters.payment_month);
      }
      
      const response = await axios.get(`http://localhost:5001/api/salary-payments?${params}`);
      setSalaryPayments(response.data);
    } catch (err) {
      setError("Failed to load payments: " + err.message);
    }
  };

  const handlePaymentSubmit = async () => {
    try {
      if (editMode) {
        await axios.put(`http://localhost:5001/api/salary-payments/${selectedPayment.id}`, paymentForm);
        setSuccess("Payment updated successfully!");
      } else {
        await axios.post("http://localhost:5001/api/salary-payments", paymentForm);
        setSuccess("Payment recorded successfully!");
      }
      setPaymentDialog(false);
      resetPaymentForm();
      loadData();
    } catch (err) {
      setError("Failed to save payment: " + err.message);
    }
  };

  const handleEditPayment = (payment) => {
    setSelectedPayment(payment);
    setPaymentForm({
      employee_id: payment.employee_id,
      payment_month: payment.payment_month,
      basic_salary: payment.basic_salary.toString(),
      allowances: payment.allowances.toString(),
      deductions: payment.deductions.toString(),
      net_salary: payment.net_salary.toString(),
      payment_date: new Date(payment.payment_date),
      payment_method: payment.payment_method,
      remarks: payment.remarks || "",
    });
    setEditMode(true);
    setPaymentDialog(true);
  };

  const handleDeletePayment = async (id) => {
    if (window.confirm("Are you sure you want to delete this payment record?")) {
      try {
        await axios.delete(`http://localhost:5001/api/salary-payments/${id}`);
        setSuccess("Payment deleted successfully!");
        loadData();
      } catch (err) {
        setError("Failed to delete payment: " + err.message);
      }
    }
  };

  const resetPaymentForm = () => {
    setPaymentForm({
      employee_id: "",
      payment_month: "",
      basic_salary: "",
      allowances: 0,
      deductions: 0,
      net_salary: "",
      payment_date: new Date(),
      payment_method: "Cash",
      remarks: "",
    });
    setSelectedPayment(null);
    setEditMode(false);
  };

  const getEmployeeById = (employeeId) => {
    return employees.find(emp => emp.id === employeeId);
  };

  const getPaymentsForEmployee = (employeeId) => {
    return salaryPayments.filter(payment => payment.employee_id === employeeId);
  };

  const getSalaryStats = () => {
    const total = salaryPayments.length;
    const totalPaid = salaryPayments.reduce((sum, payment) => sum + parseFloat(payment.net_salary), 0);
    const thisMonth = salaryPayments.filter(payment => 
      payment.payment_month === new Date().toISOString().slice(0, 7)
    );
    const thisMonthTotal = thisMonth.reduce((sum, payment) => sum + parseFloat(payment.net_salary), 0);
    
    return { total, totalPaid, thisMonth: thisMonth.length, thisMonthTotal };
  };

  const exportSalaryReport = () => {
    const csvContent = [
      ['Employee', 'Payment Month', 'Basic Salary', 'Allowances', 'Deductions', 'Net Salary', 'Payment Date', 'Method'],
      ...salaryPayments.map(payment => {
        const employee = getEmployeeById(payment.employee_id);
        return [
          employee ? employee.name : 'Unknown',
          payment.payment_month,
          payment.basic_salary,
          payment.allowances,
          payment.deductions,
          payment.net_salary,
          new Date(payment.payment_date).toLocaleDateString(),
          payment.payment_method
        ];
      })
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary_report_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  const getCurrentMonth = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  };

  const stats = getSalaryStats();

  return (
    <>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ color: "#1976d2", fontWeight: "bold", mb: 1 }}>
          Salary Management
        </Typography>
        <Typography variant="body1" color="textSecondary">
          Manage employee salaries and payment records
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
                    Total Payments
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#1976d2' }}>
                    {stats.total}
                  </Typography>
                </Box>
                <PaymentIcon sx={{ fontSize: 40, color: '#1976d2' }} />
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
                    Total Paid
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                    Rs. {stats.totalPaid.toLocaleString()}
                  </Typography>
                </Box>
                <MoneyIcon sx={{ fontSize: 40, color: '#4caf50' }} />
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
                    This Month
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#ff9800' }}>
                    {stats.thisMonth}
                  </Typography>
                </Box>
                <CalendarIcon sx={{ fontSize: 40, color: '#ff9800' }} />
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
                    Month Total
                  </Typography>
                  <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: '#e91e63' }}>
                    Rs. {stats.thisMonthTotal.toLocaleString()}
                  </Typography>
                </Box>
                <TrendingUpIcon sx={{ fontSize: 40, color: '#e91e63' }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3 }}>
        <CardHeader title="Filters" />
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <FormControl fullWidth>
                <InputLabel>Employee</InputLabel>
                <Select
                  value={filters.employee_id}
                  onChange={(e) => setFilters({ ...filters, employee_id: e.target.value })}
                  label="Employee"
                >
                  <MenuItem value="">All Employees</MenuItem>
                  {employees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.name} ({emp.employee_id})
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                fullWidth
                label="Payment Month"
                type="month"
                value={filters.payment_month}
                onChange={(e) => setFilters({ ...filters, payment_month: e.target.value })}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  onClick={loadFilteredPayments}
                >
                  Apply Filters
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    setFilters({ employee_id: "", payment_month: "" });
                    loadData();
                  }}
                >
                  Clear
                </Button>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Salary Payments" />
            <Tab label="Employee Salaries" />
          </Tabs>
        </Box>

        {/* Salary Payments Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Salary Payments</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => {
                    resetPaymentForm();
                    setPaymentForm(prev => ({ ...prev, payment_month: getCurrentMonth() }));
                    setPaymentDialog(true);
                  }}
                >
                  Record Payment
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<DownloadIcon />}
                  onClick={exportSalaryReport}
                >
                  Export Report
                </Button>
              </Box>
            </Box>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Employee</TableCell>
                    <TableCell>Payment Month</TableCell>
                    <TableCell>Basic Salary</TableCell>
                    <TableCell>Allowances</TableCell>
                    <TableCell>Deductions</TableCell>
                    <TableCell>Net Salary</TableCell>
                    <TableCell>Payment Date</TableCell>
                    <TableCell>Method</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {salaryPayments.map((payment) => {
                    const employee = getEmployeeById(payment.employee_id);
                    return (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <PeopleIcon sx={{ mr: 1, color: '#1976d2' }} />
                            {employee ? employee.name : "Unknown"}
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={payment.payment_month} 
                            color="primary" 
                            size="small" 
                          />
                        </TableCell>
                        <TableCell>Rs. {parseFloat(payment.basic_salary).toLocaleString()}</TableCell>
                        <TableCell>Rs. {parseFloat(payment.allowances).toLocaleString()}</TableCell>
                        <TableCell>Rs. {parseFloat(payment.deductions).toLocaleString()}</TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: '#4caf50' }}>
                            Rs. {parseFloat(payment.net_salary).toLocaleString()}
                          </Typography>
                        </TableCell>
                        <TableCell>{new Date(payment.payment_date).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Chip 
                            label={payment.payment_method} 
                            size="small" 
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleEditPayment(payment)}
                            color="primary"
                          >
                            <EditIcon />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDeletePayment(payment.id)}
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
        )}

        {/* Employee Salaries Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2 }}>Employee Salary Overview</Typography>
            {employees.map((employee) => {
              const employeePayments = getPaymentsForEmployee(employee.id);
              const totalPaid = employeePayments.reduce((sum, payment) => sum + parseFloat(payment.net_salary), 0);
              
              return (
                <Accordion key={employee.id} sx={{ mb: 1 }}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <PeopleIcon sx={{ mr: 1, color: '#1976d2' }} />
                        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                          {employee.name}
                        </Typography>
                        <Chip 
                          label={employee.designation} 
                          size="small" 
                          color="secondary" 
                          sx={{ ml: 2 }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', gap: 2 }}>
                        <Typography variant="body2" color="textSecondary">
                          Current: Rs. {employee.salary?.toLocaleString() || '0'}
                        </Typography>
                        <Typography variant="body2" color="textSecondary">
                          Total Paid: Rs. {totalPaid.toLocaleString()}
                        </Typography>
                        <Chip 
                          label={`${employeePayments.length} payments`} 
                          size="small" 
                          color="primary" 
                        />
                      </Box>
                    </Box>
                  </AccordionSummary>
                  <AccordionDetails>
                    {employeePayments.length > 0 ? (
                      <List>
                        {employeePayments.map((payment, index) => (
                          <React.Fragment key={payment.id}>
                            <ListItem>
                              <ListItemText
                                primary={
                                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                                      {payment.payment_month}
                                    </Typography>
                                    <Chip 
                                      label={`Rs. ${parseFloat(payment.net_salary).toLocaleString()}`} 
                                      size="small" 
                                      color="success" 
                                    />
                                    <Chip 
                                      label={payment.payment_method} 
                                      size="small" 
                                      variant="outlined"
                                    />
                                  </Box>
                                }
                                secondary={`Basic: Rs. ${parseFloat(payment.basic_salary).toLocaleString()} | Allowances: Rs. ${parseFloat(payment.allowances).toLocaleString()} | Deductions: Rs. ${parseFloat(payment.deductions).toLocaleString()}`}
                              />
                              <ListItemSecondaryAction>
                                <IconButton
                                  size="small"
                                  onClick={() => handleEditPayment(payment)}
                                  color="primary"
                                >
                                  <EditIcon />
                                </IconButton>
                              </ListItemSecondaryAction>
                            </ListItem>
                            {index < employeePayments.length - 1 && <Divider />}
                          </React.Fragment>
                        ))}
                      </List>
                    ) : (
                      <Typography color="textSecondary" sx={{ textAlign: 'center', py: 2 }}>
                        No payment records found for this employee
                      </Typography>
                    )}
                  </AccordionDetails>
                </Accordion>
              );
            })}
          </CardContent>
        )}
      </Card>

      {/* Payment Dialog */}
      <Dialog open={paymentDialog} onClose={() => setPaymentDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          {editMode ? "Edit Payment" : "Record Salary Payment"}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Employee</InputLabel>
                  <Select
                    value={paymentForm.employee_id}
                    onChange={(e) => {
                      const employee = getEmployeeById(e.target.value);
                      setPaymentForm({
                        ...paymentForm,
                        employee_id: e.target.value,
                        basic_salary: employee ? employee.salary.toString() : ""
                      });
                    }}
                    label="Employee"
                    required
                  >
                    {employees.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        {emp.name} ({emp.employee_id}) - Rs. {emp.salary?.toLocaleString()}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Payment Month"
                  type="month"
                  value={paymentForm.payment_month}
                  onChange={(e) => setPaymentForm({ ...paymentForm, payment_month: e.target.value })}
                  required
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Basic Salary"
                  type="number"
                  value={paymentForm.basic_salary}
                  onChange={(e) => setPaymentForm({ ...paymentForm, basic_salary: e.target.value })}
                  required
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Allowances"
                  type="number"
                  value={paymentForm.allowances}
                  onChange={(e) => setPaymentForm({ ...paymentForm, allowances: e.target.value })}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Deductions"
                  type="number"
                  value={paymentForm.deductions}
                  onChange={(e) => setPaymentForm({ ...paymentForm, deductions: e.target.value })}
                  inputProps={{ min: 0, step: 0.01 }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Net Salary"
                  type="number"
                  value={paymentForm.net_salary}
                  InputProps={{ readOnly: true }}
                  sx={{ bgcolor: 'grey.50' }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <LocalizationProvider dateAdapter={AdapterDateFns}>
                  <DatePicker
                    label="Payment Date"
                    value={paymentForm.payment_date}
                    onChange={(newValue) => setPaymentForm({ ...paymentForm, payment_date: newValue })}
                    slotProps={{ textField: { fullWidth: true } }}
                  />
                </LocalizationProvider>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Payment Method</InputLabel>
                  <Select
                    value={paymentForm.payment_method}
                    onChange={(e) => setPaymentForm({ ...paymentForm, payment_method: e.target.value })}
                    label="Payment Method"
                  >
                    <MenuItem value="Cash">Cash</MenuItem>
                    <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
                    <MenuItem value="Check">Check</MenuItem>
                    <MenuItem value="Online">Online</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Remarks"
                  value={paymentForm.remarks}
                  onChange={(e) => setPaymentForm({ ...paymentForm, remarks: e.target.value })}
                  multiline
                  rows={2}
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialog(false)}>Cancel</Button>
          <Button 
            variant="contained" 
            onClick={handlePaymentSubmit}
            disabled={!paymentForm.employee_id || !paymentForm.payment_month || !paymentForm.basic_salary}
          >
            {editMode ? "Update" : "Record Payment"}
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
          tooltipTitle="Record Payment"
          onClick={() => {
            resetPaymentForm();
            setPaymentForm(prev => ({ ...prev, payment_month: getCurrentMonth() }));
            setPaymentDialog(true);
          }}
        />
        <SpeedDialAction
          icon={<DownloadIcon />}
          tooltipTitle="Export Report"
          onClick={exportSalaryReport}
        />
      </SpeedDial>
    </>
  );
} 