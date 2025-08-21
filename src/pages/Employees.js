import React, { useState, useEffect, useRef } from "react";
import {
  Typography,
  TextField,
  Button,
  Grid,
  Paper,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Stack,
  Box,
} from "@mui/material";
import UploadFileIcon from '@mui/icons-material/UploadFile';
import PrintIcon from '@mui/icons-material/Print';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import FileUploadIcon from '@mui/icons-material/FileUpload';
import Papa from "papaparse";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import PersonIcon from '@mui/icons-material/Person';
import Badge from '@mui/icons-material/Badge';
import CalendarTodayIcon from '@mui/icons-material/CalendarToday';
import WcIcon from '@mui/icons-material/Wc';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import SchoolIcon from '@mui/icons-material/School';
import WorkIcon from '@mui/icons-material/Work';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import axios from 'axios';
import EmployeeCard from '../components/EmployeeCard';
import ReactDOM from 'react-dom/client';
import html2canvas from 'html2canvas';
import DescriptionIcon from '@mui/icons-material/Description';

const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
const API_URL = 'http://localhost:5001/api/employees';

const designationOptions = ["Teacher", "Principal", "Vice Principal", "Admin Staff", "Accountant", "Security Guard", "Cleaner", "Driver"];
const departmentOptions = ["Academic", "Administration", "Finance", "Security", "Maintenance", "Transport"];
const genderOptions = ["Male", "Female", "Other"];

// Helper to generate automatic employee ID
function generateEmployeeId(employees) {
  const date = new Date();
  const ymd = `${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}`;
  const next = (employees.length + 1).toString().padStart(4, '0');
  return `EMP-${ymd}-${next}`;
}

function formatDate(dateString) {
  if (!dateString) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
  return new Date(dateString).toISOString().slice(0, 10);
}

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    employeeId: "",
    name: "",
    fatherName: "",
    dob: "",
    gender: "",
    cnic: "",
    designation: "",
    department: "",
    email: "",
    phone: "",
    address: "",
    joiningDate: "",
    salary: "",
    photo: null,
    photoURL: "",
  });
  const [logo, setLogo] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState({ ...form });
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [cardEmployee, setCardEmployee] = useState(null);
  const [cardSide, setCardSide] = useState('front'); // Add state for card side
  const cardRef = useRef();

  const fileInputRef = useRef();
  const tableRef = useRef();
  const printRef = useRef();

  useEffect(() => {
    const storedLogo = localStorage.getItem("schoolLogo");
    if (storedLogo) setLogo(storedLogo);
  }, []);

  // Fetch employees from backend
  useEffect(() => {
    setLoading(true);
    setError(null);
    axios.get(API_URL)
      .then(res => {
        if (Array.isArray(res.data)) {
          // Map snake_case to camelCase
          const mapped = res.data.map(emp => ({
            ...emp,
            employeeId: emp.employee_id,
            joiningDate: emp.joining_date,
            // ...add other mappings if needed
          }));
          setEmployees(mapped);
        } else {
          console.error('Expected array but got:', res.data);
          setEmployees([]);
          setError('Invalid data format received from server');
        }
      })
      .catch(err => {
        console.error('Error fetching employees:', err);
        setEmployees([]);
        setError('Failed to load employees. Please check if the backend is running.');
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  // Update form state to auto-generate employeeId
  useEffect(() => {
    setForm(f => ({ ...f, employeeId: generateEmployeeId(employees) }));
  }, [employees]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "photo" && files && files[0]) {
      // Upload file to server first
      const formData = new FormData();
      formData.append('photo', files[0]);
      
      axios.post(`${API_URL}/upload-photo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then(res => {
        setForm({
          ...form,
          photo: files[0],
          photoURL: res.data.photoUrl,
          photoFilename: res.data.filename
        });
      })
      .catch(err => {
        console.error('Error uploading photo:', err);
        alert('Error uploading photo. Please try again.');
      });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Add employee (Create)
  const handleSubmit = (e) => {
    e.preventDefault();
    const employeeData = { 
      ...form, 
      dob: formatDate(form.dob),
      joiningDate: formatDate(form.joiningDate),
      photoUrl: form.photoFilename || form.photoURL // Use filename if available, otherwise use URL
    };
    axios.post(API_URL, employeeData)
      .then(res => {
        setEmployees(prev => [...prev, res.data]);
        setForm({
          employeeId: generateEmployeeId([...employees, res.data]),
          name: "",
          fatherName: "",
          dob: "",
          gender: "",
          cnic: "",
          designation: "",
          department: "",
          email: "",
          phone: "",
          address: "",
          joiningDate: "",
          salary: "",
          photo: null,
          photoURL: "",
          photoFilename: "",
        });
      })
      .catch(err => alert('Error adding employee: ' + err.message));
  };

  // CSV Export
  const handleExportCSV = () => {
    const csv = Papa.unparse(
      employees.map(({ id, photo, photoURL, ...rest }) => rest)
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "employees.csv");
    link.click();
  };

  // CSV Import
  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (file) {
    Papa.parse(file, {
      complete: (results) => {
          const importedEmployees = results.data.slice(1).filter(row => row.length > 1);
          // Process imported data and add to employees
          console.log('Imported employees:', importedEmployees);
        },
        header: true,
      });
    }
  };

  // Print PDF
  const handlePrintPDF = () => {
    try {
      const doc = new jsPDF();
      
      // Add header
      doc.setFontSize(20);
      doc.setTextColor(25, 118, 210);
      doc.text(SCHOOL_NAME, 105, 20, { align: 'center' });
      
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(SCHOOL_ADDRESS, 105, 30, { align: 'center' });
      
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text('Employee List', 105, 45, { align: 'center' });
      
      // Add table with error handling for missing data
      const tableData = employees.map(emp => [
        emp.employeeId || 'N/A',
        emp.name || 'N/A',
        emp.designation || 'N/A',
        emp.department || 'N/A',
        emp.phone || 'N/A',
        emp.email || 'N/A',
        emp.joiningDate ? formatDate(emp.joiningDate) : 'N/A'
      ]);
      
      autoTable(doc, {
        head: [['Employee ID', 'Name', 'Designation', 'Department', 'Phone', 'Email', 'Joining Date']],
        body: tableData,
        startY: 55,
        styles: {
          fontSize: 8,
          cellPadding: 2,
        },
        headStyles: {
          fillColor: [25, 118, 210],
          textColor: 255,
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245],
        },
      });
      
      doc.save('employees.pdf');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  // Edit employee
  const handleEdit = (idx) => {
    setEditForm(employees[idx]);
    setEditOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "photo" && files && files[0]) {
      // Upload file to server first
      const formData = new FormData();
      formData.append('photo', files[0]);
      
      axios.post(`${API_URL}/upload-photo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then(res => {
        setEditForm({
          ...editForm,
          photo: files[0],
          photoURL: res.data.photoUrl,
          photoFilename: res.data.filename
        });
      })
      .catch(err => {
        console.error('Error uploading photo:', err);
        alert('Error uploading photo. Please try again.');
      });
    } else {
      setEditForm({ ...editForm, [name]: value });
    }
  };

  const handleEditSave = () => {
    const updatedEmployee = { 
      ...editForm,
      photoUrl: editForm.photoFilename || editForm.photoURL // Use filename if available, otherwise use URL
    };
    axios.put(`${API_URL}/${editForm.id}`, updatedEmployee)
      .then(res => {
        setEmployees(prev => prev.map(emp => emp.id === editForm.id ? res.data : emp));
        setEditOpen(false);
        setEditForm({ ...form });
      })
      .catch(err => alert('Error updating employee: ' + err.message));
  };

  const handleEditCancel = () => {
    setEditOpen(false);
    setEditForm({ ...form });
  };

  // Delete employee
  const handleDelete = (idx) => {
    setDeleteIndex(idx);
  };

  const confirmDelete = () => {
    const employee = employees[deleteIndex];
    axios.delete(`${API_URL}/${employee.id}`)
      .then(() => {
        setEmployees(prev => prev.filter((_, idx) => idx !== deleteIndex));
        setDeleteIndex(null);
      })
      .catch(err => alert('Error deleting employee: ' + err.message));
  };

  const cancelDelete = () => {
    setDeleteIndex(null);
  };

  const handleOpenCard = (employee) => {
    setCardEmployee(employee);
    setCardSide('front'); // Reset to front side when opening
    setCardOpen(true);
  };

  const handleCloseCard = () => {
    setCardOpen(false);
    setCardEmployee(null);
    setCardSide('front'); // Reset to front side when closing
  };

  const handlePrintCard = async () => {
    if (!cardEmployee) return;

    try {
      console.log('Starting PDF generation for employee:', cardEmployee.name);
      
      // Generate PDF with both sides
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      
      // Helper to create card image using a new window
      const createCardImage = async (side) => {
        try {
          console.log(`Creating ${side} side image using new window approach`);
          
          // Create a new window
          const newWindow = window.open('', '_blank', 'width=400,height=600');
          if (!newWindow) {
            throw new Error("Could not open new window");
          }
          
          // Create the HTML content for the card
          const cardHTML = `
            <!DOCTYPE html>
            <html>
            <head>
                <title>Employee Card - ${side}</title>
                <style>
                    body { 
                        margin: 0; 
                        padding: 20px; 
                        background: white; 
                        font-family: Arial, sans-serif;
                    }
                    .card {
                        width: 320px;
                        height: 480px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
                        border-radius: 0;
                        box-shadow: 0 8px 24px rgba(0,0,0,0.15);
                        position: relative;
                        overflow: hidden;
                        color: white;
                    }
                    .header {
                        background: rgba(255,255,255,0.25);
                        padding: 10px;
                        text-align: center;
                        border-bottom: 1px solid rgba(255,255,255,0.4);
                    }
                    .school-name {
                        font-weight: bold;
                        font-size: 14px;
                        margin-bottom: 5px;
                    }
                    .school-location {
                        font-size: 12px;
                        opacity: 0.9;
                    }
                    .photo-section {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        padding: 15px;
                        background: rgba(255,255,255,0.1);
                    }
                    .photo {
                        width: 50px;
                        height: 50px;
                        background: white;
                        border: 2px solid #FFD700;
                        border-radius: 50%;
                        margin-bottom: 10px;
                    }
                    .employee-id {
                        background: linear-gradient(45deg, #FF6B6B, #4ECDC4);
                        color: white;
                        padding: 5px 10px;
                        border-radius: 10px;
                        font-size: 10px;
                        font-weight: bold;
                    }
                    .employee-name {
                        text-align: center;
                        font-weight: bold;
                        font-size: 16px;
                        margin: 15px 0;
                        background: linear-gradient(45deg, #667eea, #764ba2);
                        -webkit-background-clip: text;
                        -webkit-text-fill-color: transparent;
                        background-clip: text;
                    }
                    .details {
                        padding: 15px;
                        background: white;
                        color: #333;
                    }
                    .detail-row {
                        display: flex;
                        margin-bottom: 8px;
                        background: rgba(102,126,234,0.1);
                        padding: 5px;
                        border-radius: 5px;
                        border: 1px solid rgba(102,126,234,0.2);
                    }
                    .detail-label {
                        font-weight: bold;
                        color: #667eea;
                        width: 80px;
                        font-size: 11px;
                    }
                    .detail-value {
                        color: #333;
                        font-size: 11px;
                        flex: 1;
                    }
                    .qr-code {
                        position: absolute;
                        bottom: 20px;
                        right: 20px;
                        width: 60px;
                        height: 60px;
                        background: white;
                        border: 1px solid #000;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        font-size: 8px;
                        color: #666;
                    }
                </style>
            </head>
            <body>
                <div class="card">
                    <div class="header">
                        <div class="school-name">Al-Farooq Residential School</div>
                        <div class="school-location">Khuzdar, Balochistan</div>
                    </div>
                    <div class="photo-section">
                        <div class="photo"></div>
                        <div class="employee-id">EMPLOYEE ID</div>
                    </div>
                    <div class="employee-name">${cardEmployee.name || 'Employee Name'}</div>
                    <div class="details">
                        <div class="detail-row">
                            <span class="detail-label">ID:</span>
                            <span class="detail-value">${cardEmployee.employeeId || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Designation:</span>
                            <span class="detail-value">${cardEmployee.designation || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Department:</span>
                            <span class="detail-value">${cardEmployee.department || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Father:</span>
                            <span class="detail-value">${cardEmployee.fatherName || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">DOB:</span>
                            <span class="detail-value">${cardEmployee.dob ? new Date(cardEmployee.dob).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Gender:</span>
                            <span class="detail-value">${cardEmployee.gender || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">CNIC:</span>
                            <span class="detail-value">${cardEmployee.cnic || 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Joining:</span>
                            <span class="detail-value">${cardEmployee.joiningDate ? new Date(cardEmployee.joiningDate).toLocaleDateString() : 'N/A'}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Salary:</span>
                            <span class="detail-value">${cardEmployee.salary || 'N/A'}</span>
                        </div>
                    </div>
                    <div class="qr-code">QR</div>
                </div>
            </body>
            </html>
          `;
          
          // Write the HTML to the new window
          newWindow.document.write(cardHTML);
          newWindow.document.close();
          
          // Wait for the content to load
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          // Find the card element in the new window
          const cardElement = newWindow.document.querySelector('.card');
          if (!cardElement) {
            throw new Error("Card element not found in new window");
          }
          
          console.log(`Found card element in new window:`, cardElement);
          
          // Capture the card using html2canvas
          const canvas = await html2canvas(cardElement, {
            backgroundColor: "#ffffff",
            scale: 2,
            useCORS: true,
            allowTaint: true,
            foreignObjectRendering: true,
            removeContainer: false,
            logging: true,
            imageTimeout: 0,
          });
          
          console.log(`Successfully captured ${side} side, canvas size:`, canvas.width, 'x', canvas.height);
          
          // Close the new window
          newWindow.close();
          
          return canvas;
        } catch (error) {
          console.error(`Error creating ${side} side:`, error);
          throw error;
        }
      };

      // Show loading message
      alert('Generating PDF... Please wait.');
      
      // Generate front side
      console.log('Starting front side creation...');
      const frontCanvas = await createCardImage("front");
      const frontImgData = frontCanvas.toDataURL('image/png');
      const frontImgWidth = 80;
      const frontImgHeight = (frontCanvas.height * frontImgWidth) / frontCanvas.width;
      
      // Add front side to PDF
      pdf.addImage(frontImgData, 'PNG', (pageWidth - frontImgWidth) / 2, 20, frontImgWidth, frontImgHeight);
      
      // Add page break for back side
      pdf.addPage();
      
      // Generate back side
      console.log('Starting back side creation...');
      const backCanvas = await createCardImage("back");
      const backImgData = backCanvas.toDataURL('image/png');
      const backImgWidth = 80;
      const backImgHeight = (backCanvas.height * backImgWidth) / backCanvas.width;
      
      // Add back side to PDF
      pdf.addImage(backImgData, 'PNG', (pageWidth - backImgWidth) / 2, 20, backImgWidth, backImgHeight);
      
      // Download PDF
      pdf.save(`employee-card-${cardEmployee.employeeId || cardEmployee.id}.pdf`);
      
      alert('PDF generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Could not generate PDF. Please try again.');
    }
  };

  const handleGenerateJoiningLetter = (employee) => {
    const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
    const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
    const logoUrl = '/logo192.png';
    const today = new Date().toLocaleDateString('en-GB');
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    let y = 20;

    // Try to load logo as base64
    let logoImg = null;
    const addLogo = (cb) => {
      const img = new window.Image();
      img.src = logoUrl;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0);
        logoImg = canvas.toDataURL('image/png');
        cb();
      };
      img.onerror = () => cb();
    };

    addLogo(() => {
      // Header bar
      doc.setFillColor(25, 118, 210);
      doc.rect(0, 0, pageWidth, 30, 'F');
      if (logoImg) {
        doc.addImage(logoImg, 'PNG', 10, 5, 20, 20);
      }
      doc.setFontSize(18);
      doc.setTextColor(255, 255, 255);
      doc.setFont(undefined, 'bold');
      doc.text(SCHOOL_NAME, 35, 15);
      doc.setFontSize(10);
      doc.setTextColor(220, 220, 220);
      doc.text(SCHOOL_ADDRESS, 35, 22);
      y = 38;

      // Date
      doc.setFontSize(11);
      doc.setTextColor(80, 80, 80);
      doc.setFont(undefined, 'normal');
      doc.text(`Date: ${today}`, pageWidth - 50, y);
      y += 10;

      // Letter title
      doc.setFontSize(16);
      doc.setTextColor(25, 118, 210);
      doc.setFont(undefined, 'bold');
      doc.text('APPOINTMENT / JOINING LETTER', 10, y);
      y += 10;

      // Employee info block
      doc.setFillColor(245, 247, 250);
      doc.roundedRect(10, y, pageWidth - 20, 18, 3, 3, 'F');
      doc.setFontSize(12);
      doc.setTextColor(51, 51, 51);
      doc.setFont(undefined, 'bold');
      doc.text('To:', 14, y + 7);
      doc.setFont(undefined, 'normal');
      doc.text(employee.name, 25, y + 7);
      doc.text(`${employee.designation}, ${employee.department}`, 25, y + 14);
      y += 25;

      // Subject
      doc.setFont(undefined, 'bold');
      doc.setTextColor(25, 118, 210);
      doc.text('Subject:', 10, y);
      doc.setFont(undefined, 'normal');
      doc.setTextColor(51, 51, 51);
      doc.text('Appointment/Joining Letter', 32, y);
      y += 10;

      // Body
      doc.setFontSize(12);
      doc.setTextColor(51, 51, 51);
      const body = [
        `Dear ${employee.name},`,
        ``,
        `We are delighted to offer you the position of ` +
          `${employee.designation} in the ${employee.department} at AFSK.`,
        `Your appointment is effective from ${employee.joiningDate ? new Date(employee.joiningDate).toLocaleDateString('en-GB') : '__________'}.`,
        ``,
        `We believe your skills and experience will be a valuable asset to our institution.`,
        `Please report to the school office on your joining date to complete the necessary formalities.`,
        ``,
        `We look forward to your positive contribution and wish you a successful and rewarding career with us.`,
        ``,
        `Sincerely,`,
        `Principal`,
        `Al-Farooq Residential School Khuzdar`
      ];
      let bodyY = y;
      body.forEach(line => {
        doc.text(line, 10, bodyY);
        bodyY += 8;
      });

      // Signature block
      doc.setDrawColor(25, 118, 210);
      doc.setLineWidth(0.5);
      doc.line(pageWidth - 70, bodyY + 10, pageWidth - 20, bodyY + 10);
      doc.setFontSize(11);
      doc.setTextColor(51, 51, 51);
      doc.text('Principal', pageWidth - 55, bodyY + 16);
      doc.setFontSize(9);
      doc.setTextColor(120, 120, 120);
      doc.text('Al-Farooq Residential School Khuzdar', pageWidth - 70, bodyY + 22);

      doc.save(`joining-letter-${employee.name.replace(/ /g, '_')}.pdf`);
    });
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
        Employee Management
      </Typography>
      
      <Card sx={{ p: 0, mb: 4, maxWidth: 900, boxShadow: 4 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid xs={12}>
                <TextField
                  label="Employee ID"
                  name="employeeId"
                  value={form.employeeId}
                  InputProps={{ readOnly: true, startAdornment: <Badge sx={{ mr: 1 }} /> }}
                  fullWidth
                  sx={{ mb: 2 }}
                />
              </Grid>
              
              <Grid xs={12}>
                <Divider sx={{ mb: 2 }}>Personal Information</Divider>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="Full Name" 
                  name="name" 
                  value={form.name} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="Father's Name" 
                  name="fatherName" 
                  value={form.fatherName} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={form.dob ? formatDate(form.dob) : ""}
                  onChange={handleChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                  InputProps={{ startAdornment: <CalendarTodayIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  select 
                  label="Gender" 
                  name="gender" 
                  value={form.gender} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <WcIcon sx={{ mr: 1 }} /> }}
                >
                  {genderOptions.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="CNIC" 
                  name="cnic" 
                  value={form.cnic} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <CreditCardIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12}>
                <Divider sx={{ mb: 2, mt: 2 }}>Professional Information</Divider>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  select 
                  label="Designation" 
                  name="designation" 
                  value={form.designation} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <WorkIcon sx={{ mr: 1 }} /> }}
                >
                  {designationOptions.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  select 
                  label="Department" 
                  name="department" 
                  value={form.department} 
                  onChange={handleChange} 
                  fullWidth 
                  required 
                  InputProps={{ startAdornment: <SchoolIcon sx={{ mr: 1 }} /> }}
                >
                  {departmentOptions.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField
                  label="Joining Date"
                  name="joiningDate"
                  type="date"
                  value={form.joiningDate ? formatDate(form.joiningDate) : ""}
                  onChange={handleChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                  InputProps={{ startAdornment: <CalendarTodayIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="Salary" 
                  name="salary" 
                  value={form.salary} 
                  onChange={handleChange} 
                  fullWidth 
                  type="number"
                  InputProps={{ startAdornment: <WorkIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12}>
                <Divider sx={{ mb: 2, mt: 2 }}>Contact Information</Divider>
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="Email" 
                  name="email" 
                  value={form.email} 
                  onChange={handleChange} 
                  fullWidth 
                  type="email"
                  InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <TextField 
                  label="Phone" 
                  name="phone" 
                  value={form.phone} 
                  onChange={handleChange} 
                  fullWidth 
                  required
                  InputProps={{ startAdornment: <PhoneIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12}>
                <TextField 
                  label="Address" 
                  name="address" 
                  value={form.address} 
                  onChange={handleChange} 
                  fullWidth 
                  multiline
                  rows={2}
                  InputProps={{ startAdornment: <LocationOnIcon sx={{ mr: 1 }} /> }} 
                />
              </Grid>
              
              <Grid xs={12} sm={6}>
                <Button
                  variant="contained"
                  component="label"
                  startIcon={<UploadFileIcon />}
                  sx={{ background: "#1976d2", color: "#fff" }}
                >
                  Upload Photo
                  <input type="file" name="photo" accept="image/*" hidden onChange={handleChange} />
                </Button>
                {form.photoURL && (
                  <Avatar src={form.photoURL} alt="Employee" sx={{ ml: 2, width: 56, height: 56, display: "inline-flex" }} />
                )}
              </Grid>
              
              <Grid xs={12} sm={6}>
                <Button 
                  type="submit" 
                  variant="contained" 
                  fullWidth
                  sx={{ 
                    background: "linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)",
                    color: "#fff",
                    fontWeight: "bold",
                    height: 56
                  }}
                >
                  Add Employee
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Stack direction="row" spacing={2} sx={{ mb: 3 }}>
        <Button
          variant="outlined"
          startIcon={<FileDownloadIcon />}
          onClick={handleExportCSV}
          sx={{ borderColor: "#1976d2", color: "#1976d2" }}
        >
          Export CSV
        </Button>
        <Button
          variant="outlined"
          component="label"
          startIcon={<FileUploadIcon />}
          sx={{ borderColor: "#1976d2", color: "#1976d2" }}
        >
          Import CSV
          <input type="file" accept=".csv" hidden onChange={handleImportCSV} />
        </Button>
        <Button
          variant="outlined"
          startIcon={<PrintIcon />}
          onClick={handlePrintPDF}
          sx={{ borderColor: "#1976d2", color: "#1976d2" }}
        >
          Print PDF
        </Button>
      </Stack>

      <Box ref={tableRef} sx={{ p: 4, background: '#fff' }}>
        {loading && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="primary">Loading employees...</Typography>
          </Box>
        )}
        
        {error && (
          <Box sx={{ textAlign: 'center', py: 4 }}>
            <Typography variant="h6" color="error">{error}</Typography>
            <Button 
              variant="contained" 
              onClick={() => window.location.reload()} 
              sx={{ mt: 2 }}
            >
              Retry
            </Button>
          </Box>
        )}
        
        {!loading && !error && (
          <TableContainer component={Paper} elevation={2} sx={{ maxWidth: 1200, boxShadow: 'none' }}>
            <Table>
            <TableHead sx={{ background: "#0d1a26" }}>
              <TableRow>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Employee ID</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Photo</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Name</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Designation</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Department</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Phone</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Email</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Joining Date</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {Array.isArray(employees) && employees.map((employee, idx) => (
                <TableRow key={employee.id}>
                  <TableCell>{employee.employeeId}</TableCell>
                  <TableCell>
                    <Avatar src={employee.photo} alt={employee.name} />
                  </TableCell>
                  <TableCell>{employee.name}</TableCell>
                  <TableCell>{employee.designation}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                  <TableCell>{employee.phone}</TableCell>
                  <TableCell>{employee.email}</TableCell>
                  <TableCell>{employee.joiningDate ? formatDate(employee.joiningDate) : ''}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit">
                      <IconButton color="primary" onClick={() => handleEdit(idx)}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton color="error" onClick={() => handleDelete(idx)}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Employee Card">
                      <IconButton color="secondary" onClick={() => handleOpenCard(employee)}>
                        <Badge />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Generate Joining Letter">
                      <IconButton color="info" onClick={() => handleGenerateJoiningLetter(employee)}>
                        <DescriptionIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        )}

        {/* Edit Dialog */}
        <Dialog open={editOpen} onClose={handleEditCancel} maxWidth="md" fullWidth>
          <DialogTitle>Edit Employee</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid xs={12} sm={6}>
                <TextField label="Employee ID" name="employeeId" value={editForm.employeeId || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="Name" name="name" value={editForm.name || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="Father's Name" name="fatherName" value={editForm.fatherName || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Date of Birth"
                  name="dob"
                  type="date"
                  value={editForm.dob ? formatDate(editForm.dob) : ""}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField select label="Gender" name="gender" value={editForm.gender || ""} onChange={handleEditChange} fullWidth required>
                  {genderOptions.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="CNIC" name="cnic" value={editForm.cnic || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField select label="Designation" name="designation" value={editForm.designation || ""} onChange={handleEditChange} fullWidth required>
                  {designationOptions.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField select label="Department" name="department" value={editForm.department || ""} onChange={handleEditChange} fullWidth required>
                  {departmentOptions.map((d) => (
                    <MenuItem key={d} value={d}>{d}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField
                  label="Joining Date"
                  name="joiningDate"
                  type="date"
                  value={editForm.joiningDate ? formatDate(editForm.joiningDate) : ""}
                  onChange={handleEditChange}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  required
                />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="Salary" name="salary" value={editForm.salary || ""} onChange={handleEditChange} fullWidth type="number" />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="Email" name="email" value={editForm.email || ""} onChange={handleEditChange} fullWidth type="email" />
              </Grid>
              <Grid xs={12} sm={6}>
                <TextField label="Phone" name="phone" value={editForm.phone || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid xs={12}>
                <TextField label="Address" name="address" value={editForm.address || ""} onChange={handleEditChange} fullWidth multiline rows={2} />
              </Grid>
              <Grid xs={12} sm={6}>
                <Button
                  variant="contained"
                  component="label"
                  startIcon={<UploadFileIcon />}
                  sx={{ background: "#1976d2", color: "#fff" }}
                >
                  Upload Photo
                  <input type="file" name="photo" accept="image/*" hidden onChange={handleEditChange} />
                </Button>
                {editForm.photoURL && (
                  <Avatar src={editForm.photoURL} alt="Employee" sx={{ ml: 2, width: 56, height: 56, display: "inline-flex" }} />
                )}
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleEditCancel}>Cancel</Button>
            <Button onClick={handleEditSave} variant="contained" sx={{ background: "gold", color: "#0d1a26", fontWeight: "bold" }}>Save</Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteIndex !== null} onClose={cancelDelete}>
          <DialogTitle>Delete Employee</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to delete this employee?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={cancelDelete}>Cancel</Button>
            <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>

        {/* Employee Card Dialog */}
        <Dialog open={cardOpen} onClose={handleCloseCard} maxWidth="sm" fullWidth>
          <DialogTitle>Employee Card</DialogTitle>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: '#f5f7fa', p: 3 }}>
            {cardEmployee && (
              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <EmployeeCard employee={cardEmployee} logo={logo} side={cardSide} />
                <Box sx={{ mt: 2 }}>
                  <Button
                    variant="contained"
                    onClick={() => setCardSide(cardSide === 'front' ? 'back' : 'front')}
                    sx={{
                      background: cardSide === 'front' ? '#667eea' : '#764ba2',
                      color: '#fff',
                      fontWeight: 'bold',
                      '&:hover': {
                        background: cardSide === 'front' ? '#5a6fd8' : '#6a4190',
                      }
                    }}
                  >
                    {cardSide === 'front' ? 'Show Back' : 'Show Front'}
                  </Button>
                </Box>
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCard}>Close</Button>
            <Button onClick={handlePrintCard} variant="contained" color="primary">Print Card</Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
} 