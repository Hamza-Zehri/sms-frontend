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
import html2canvas from "html2canvas";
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
import Class from '@mui/icons-material/Class';
import Group from '@mui/icons-material/Group';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import axios from 'axios';
import StudentCard from '../components/StudentCard';


const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
const API_URL = 'http://localhost:5001/api/students';

export default function Students() {
  const [classOptions, setClassOptions] = useState([]);
  const [sectionOptions, setSectionOptions] = useState([]);

const genderOptions = ["Male", "Female", "Other"];

// Helper to generate automatic registration number
function generateRegNo(students) {
  const date = new Date();
  const ymd = `${date.getFullYear()}${(date.getMonth()+1).toString().padStart(2,'0')}${date.getDate().toString().padStart(2,'0')}`;
  const next = (students.length + 1).toString().padStart(4, '0');
  return `STU-${ymd}-${next}`;
}

function formatDate(dateString) {
  if (!dateString) return '';
  // If already in yyyy-MM-dd, return as is
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return dateString;
  // Otherwise, convert
  return new Date(dateString).toISOString().slice(0, 10);
}

  // Helper function to get class name from class ID
  function getClassName(classId) {
    if (!classId) return '';
    // If it's already a string (class name), return as is
    if (typeof classId === 'string') return classId;
    // If it's a number (class ID), find the class name
    const classObj = classOptions.find(cls => cls.id === classId);
    return classObj ? classObj.class_name : classId;
  }

  const [students, setStudents] = useState([]);
  const [form, setForm] = useState({
    registrationNo: "",
    name: "",
    fatherName: "",
    dob: "",
    gender: "",
    cnic: "",
    prevSchool: "",
    class: "",
    section: "",
    photo: null,
    photoURL: "",
  });
  const [logo, setLogo] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editIndex, setEditIndex] = useState(null);
  const [editForm, setEditForm] = useState({ ...form });
  const [deleteIndex, setDeleteIndex] = useState(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [cardStudent, setCardStudent] = useState(null);
  const cardRef = useRef();
  const [cardSide, setCardSide] = useState('front');

  // Search and filter states
  const [searchTerm, setSearchTerm] = useState("");
  const [classFilter, setClassFilter] = useState("");
  const [sectionFilter, setSectionFilter] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [registrationFormOpen, setRegistrationFormOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  const fileInputRef = useRef();
  const tableRef = useRef();

  useEffect(() => {
    const storedLogo = localStorage.getItem("schoolLogo");
    if (storedLogo) setLogo(storedLogo);
  }, []);

  // Fetch students from backend
  useEffect(() => {
    axios.get(API_URL)
      .then(res => {
        if (Array.isArray(res.data)) {
          setStudents(res.data);
        } else {
          console.error('Expected array but got:', res.data);
          setStudents([]);
        }
      })
      .catch(err => console.error(err));
  }, []);

  // Fetch classes from backend
  useEffect(() => {
    axios.get('http://localhost:5001/api/classes')
      .then(res => setClassOptions(res.data))
      .catch(err => console.error(err));
  }, []);

  // Fetch sections from backend
  useEffect(() => {
    axios.get('http://localhost:5001/api/sections')
      .then(res => setSectionOptions(res.data))
      .catch(err => console.error(err));
  }, []);

  // Filter sections by selected class
  const filteredSections = sectionOptions.filter(
    (section) => {
      return form.class && section.class_id === Number(form.class);
    }
  );

  // Filter sections for edit form by selected class
  const filteredEditSections = sectionOptions.filter(
    (section) => {
      return editForm.class && section.class_id === Number(editForm.class);
    }
  );

  // Update form state to auto-generate registrationNo
  useEffect(() => {
    setForm(f => ({ ...f, registrationNo: generateRegNo(students) }));
  }, [students]);

  // Filter students based on search and filter criteria
  const filteredStudents = students.filter(student => {
    const matchesSearch = searchTerm === "" || 
      student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.registrationNo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.fatherName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      student.cnic?.toLowerCase().includes(searchTerm.toLowerCase());
    
    // For class filtering, we need to handle both class names and IDs
    const matchesClass = classFilter === "" || 
      (typeof student.class === 'number' && student.class === Number(classFilter)) ||
      (typeof student.class === 'string' && student.class === classFilter) ||
      (classFilter && typeof student.class === 'string' && classOptions.find(cls => cls.id === Number(classFilter))?.class_name === student.class);
    const matchesSection = sectionFilter === "" || student.section === sectionFilter;
    const matchesGender = genderFilter === "" || student.gender === genderFilter;
    
    return matchesSearch && matchesClass && matchesSection && matchesGender;
  });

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
    } else if (name === "class") {
      setForm({ ...form, class: Number(value) });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  // Add student (Create)
  const handleSubmit = (e) => {
    e.preventDefault();
    const studentData = { 
      ...form, 
      dob: formatDate(form.dob),
      photoUrl: form.photoFilename || form.photoURL // Use filename if available, otherwise use URL
    };
    axios.post(API_URL, studentData)
      .then(res => {
        setStudents(prev => [...prev, res.data]);
        setForm({
          registrationNo: generateRegNo([...students, res.data]),
          name: "",
          fatherName: "",
          dob: "",
          gender: "",
          cnic: "",
          prevSchool: "",
          class: "",
          section: "",
          photo: null,
          photoURL: "",
          photoFilename: "",
        });
      })
      .catch(err => alert('Error adding student: ' + err.message));
  };

  // CSV Export
  const handleExportCSV = () => {
    const csv = Papa.unparse(
      students.map(({ id, photo, photoURL, ...rest }) => rest)
    );
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "students.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // CSV Import
  const handleImportCSV = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const imported = results.data.map((row, idx) => ({
          ...row,
          dob: formatDate(row.dob),
          id: students.length + idx + 1,
          photo: "",
        }));
        setStudents([...students, ...imported]);
      },
    });
  };

  // PDF Print
  const handlePrintPDF = () => {
    try {
      const doc = new jsPDF({ orientation: "landscape" });
      let y = 15;
      
      // Draw logo if available and valid
      if (logo && logo.startsWith('data:image/')) {
        try {
          doc.addImage(logo, "PNG", 10, 10, 30, 30);
        } catch (logoError) {
          console.warn('Logo could not be added to PDF:', logoError);
          // Continue without logo
        }
      }
      
      // School name and address
      doc.setFontSize(20);
      doc.setTextColor(25, 118, 210);
      doc.text(SCHOOL_NAME, logo && logo.startsWith('data:image/') ? 45 : 10, 20);
      doc.setFontSize(12);
      doc.setTextColor(51, 51, 51);
      doc.text(SCHOOL_ADDRESS, logo && logo.startsWith('data:image/') ? 45 : 10, 28);
      doc.setFontSize(14);
      doc.setTextColor(51, 51, 51);
      doc.text("Student List", logo && logo.startsWith('data:image/') ? 45 : 10, 36);
      y = 45;
      
      // Table headers and data
      const tableColumn = [
        "Registration No",
        "Roll #",
        "Name",
        "Father's Name",
        "Date of Birth",
        "Class",
        "CNIC",
        "Previous School",
      ];
      const tableRows = students.map((student, idx) => [
        student.registrationNo || 'N/A',
        idx + 1,
        student.name || 'N/A',
        student.fatherName || 'N/A',
        student.dob ? formatDate(student.dob) : 'N/A',
        student.class || 'N/A',
        student.cnic || 'N/A',
        student.prevSchool || 'N/A',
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
      
      doc.save("student-list.pdf");
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  // Open edit dialog
  const handleEdit = (idx) => {
    const student = students[idx];
    // If student.class is a name, find the ID
    let classId = student.class;
    if (typeof classId !== "number") {
      const found = classOptions.find(cls => cls.class_name === student.class);
      classId = found ? found.id : "";
    }
    setEditIndex(idx);
    setEditForm({
      ...student,
      class: classId,
      dob: formatDate(student.dob),
      photo: null,
      photoURL: student.photo
    });
    setEditOpen(true);
  };
  // Handle edit form change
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
    } else if (name === "class") {
      setEditForm({ ...editForm, class: Number(value) });
    } else {
      setEditForm({ ...editForm, [name]: value });
    }
  };
  // Edit student (Update)
  const handleEditSave = () => {
    const id = students[editIndex].id;
    const studentData = { 
      ...editForm, 
      dob: formatDate(editForm.dob),
      photoUrl: editForm.photoFilename || editForm.photoURL // Use filename if available, otherwise use URL
    };
    
    // Debug: Log what's being sent to backend
    console.log('=== DEBUG: Student Update Data ===');
    console.log('Student ID:', id);
    console.log('Edit Form Data:', editForm);
    console.log('Final Student Data being sent:', studentData);
    console.log('API URL:', `${API_URL}/${id}`);
    console.log('================================');
    
    axios.put(`${API_URL}/${id}`, studentData)
      .then(res => {
        console.log('✅ Update successful:', res.data);
        setStudents(prev => prev.map(student => student.id === id ? res.data : student));
        setEditOpen(false);
        setEditIndex(null);
      })
      .catch(err => {
        console.error('❌ Update failed:', err);
        console.error('Error response:', err.response?.data);
        alert('Error updating student: ' + err.message);
      });
  };
  // Cancel edit
  const handleEditCancel = () => {
    setEditOpen(false);
    setEditIndex(null);
  };
  // Delete student
  const handleDelete = (idx) => {
    setDeleteIndex(idx);
  };
  // Delete student (Delete)
  const confirmDelete = () => {
    const id = students[deleteIndex].id;
    axios.delete(`${API_URL}/${id}`)
      .then(() => {
        setStudents(prev => prev.filter(student => student.id !== id));
        setDeleteIndex(null);
      })
      .catch(err => alert('Error deleting student: ' + err.message));
  };
  // Cancel delete
  const cancelDelete = () => {
    setDeleteIndex(null);
  };

  const handleOpenCard = (student) => {
    console.log('Student data for card:', student); // Debug log
    setCardStudent(student);
    setCardSide('front');
    setCardOpen(true);
  };
  const handleCloseCard = () => {
    setCardOpen(false);
    setCardStudent(null);
  };

  // Handle viewing complete registration form
  const handleViewRegistrationForm = (student) => {
    setSelectedStudent(student);
    setRegistrationFormOpen(true);
  };

  const handleCloseRegistrationForm = () => {
    setRegistrationFormOpen(false);
    setSelectedStudent(null);
  };

  // Generate professional PDF registration form
  const handlePrintRegistrationForm = async () => {
    if (!selectedStudent) return;

    try {
      // Show loading message
      alert('Generating professional registration form PDF... Please wait.');

      // Create PDF
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const contentWidth = pageWidth - (2 * margin);
      let yPosition = margin;

      // Add school logo if available
      if (logo) {
        try {
          pdf.addImage(logo, 'PNG', margin, yPosition, 30, 30);
          yPosition += 35;
        } catch (error) {
          console.warn('Could not add logo to PDF:', error);
        }
      }

      // School header
      pdf.setFontSize(24);
      pdf.setTextColor(25, 118, 210);
      pdf.text(SCHOOL_NAME, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 10;

      pdf.setFontSize(12);
      pdf.setTextColor(100, 100, 100);
      pdf.text(SCHOOL_ADDRESS, pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 15;

      // Title
      pdf.setFontSize(18);
      pdf.setTextColor(25, 118, 210);
      pdf.text('STUDENT REGISTRATION FORM', pageWidth / 2, yPosition, { align: 'center' });
      yPosition += 20;

      // Registration number with background
      pdf.setFillColor(25, 118, 210);
      pdf.rect(margin, yPosition - 5, contentWidth, 10, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text(`Registration No: ${selectedStudent.registrationNo}`, pageWidth / 2, yPosition + 2, { align: 'center' });
      yPosition += 20;

      // Reset text color
      pdf.setTextColor(0, 0, 0);
      pdf.setFont(undefined, 'normal');

      // Student photo placeholder
      const photoX = pageWidth - margin - 40;
      const photoY = yPosition;
      pdf.setDrawColor(25, 118, 210);
      pdf.setLineWidth(2);
      pdf.rect(photoX, photoY, 40, 50);
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(8);
      pdf.text('PHOTO', photoX + 20, photoY + 25, { align: 'center' });
      pdf.text('3.5 x 4.5 cm', photoX + 20, photoY + 35, { align: 'center' });

      // Personal Information Section
      yPosition += 15;
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition, contentWidth, 8, 'F');
      pdf.setTextColor(25, 118, 210);
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('PERSONAL INFORMATION', margin + 5, yPosition + 6);
      yPosition += 15;

      // Personal details table
      const personalData = [
        ['Full Name', selectedStudent.name || 'N/A'],
        ["Father's Name", selectedStudent.fatherName || 'N/A'],
        ['Date of Birth', selectedStudent.dob ? formatDate(selectedStudent.dob) : 'N/A'],
        ['Gender', selectedStudent.gender || 'N/A'],
        ['CNIC', selectedStudent.cnic || 'N/A']
      ];

      autoTable(pdf, {
        head: [['Field', 'Details']],
        body: personalData,
        startY: yPosition,
        styles: {
          fontSize: 10,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [25, 118, 210],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [248, 249, 250],
        },
        margin: { left: margin, right: margin },
        tableWidth: contentWidth - 40, // Leave space for photo
      });

      yPosition = pdf.lastAutoTable.finalY + 15;

      // Academic Information Section
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition, contentWidth, 8, 'F');
      pdf.setTextColor(25, 118, 210);
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('ACADEMIC INFORMATION', margin + 5, yPosition + 6);
      yPosition += 15;

      // Academic details table
      const academicData = [
        ['Class', `Class ${selectedStudent.class || 'N/A'}`],
        ['Section', `Section ${selectedStudent.section || 'N/A'}`],
        ['Previous School', selectedStudent.prevSchool || 'N/A'],
        ['Registration Date', selectedStudent.created_at ? new Date(selectedStudent.created_at).toLocaleDateString() : 'N/A']
      ];

      autoTable(pdf, {
        head: [['Field', 'Details']],
        body: academicData,
        startY: yPosition,
        styles: {
          fontSize: 10,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [25, 118, 210],
          textColor: [255, 255, 255],
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [248, 249, 250],
        },
        margin: { left: margin, right: margin },
        tableWidth: contentWidth,
      });

      yPosition = pdf.lastAutoTable.finalY + 15;

      // Additional Information Section
      pdf.setFillColor(240, 240, 240);
      pdf.rect(margin, yPosition, contentWidth, 8, 'F');
      pdf.setTextColor(25, 118, 210);
      pdf.setFontSize(14);
      pdf.setFont(undefined, 'bold');
      pdf.text('ADDITIONAL INFORMATION', margin + 5, yPosition + 6);
      yPosition += 15;

      // Additional details
      pdf.setTextColor(0, 0, 0);
      pdf.setFontSize(10);
      pdf.setFont(undefined, 'normal');
      
      const additionalInfo = [
        '• This registration form is valid for the current academic year',
        '• All information provided is accurate and complete',
        '• Student agrees to follow school rules and regulations',
        '• Parent/Guardian signature required for enrollment'
      ];

      additionalInfo.forEach((info, index) => {
        pdf.text(info, margin + 5, yPosition + (index * 5));
      });

      yPosition += 30;

      // Signature section
      pdf.setDrawColor(25, 118, 210);
      pdf.setLineWidth(1);
      pdf.line(margin, yPosition, margin + 80, yPosition);
      pdf.line(pageWidth - margin - 80, yPosition, pageWidth - margin, yPosition);
      
      pdf.setTextColor(100, 100, 100);
      pdf.setFontSize(10);
      pdf.text('Parent/Guardian Signature', margin + 40, yPosition + 5, { align: 'center' });
      pdf.text('School Authority Signature', pageWidth - margin - 40, yPosition + 5, { align: 'center' });

      // Footer
      yPosition = pageHeight - 20;
      pdf.setFillColor(25, 118, 210);
      pdf.rect(0, yPosition, pageWidth, 20, 'F');
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(8);
      pdf.text('Generated on: ' + new Date().toLocaleDateString(), margin, yPosition + 8);
      pdf.text('Al-Farooq Residential School Khuzdar - Student Management System', pageWidth / 2, yPosition + 8, { align: 'center' });
      pdf.text('Page 1 of 1', pageWidth - margin, yPosition + 8, { align: 'right' });

      // Save PDF
      const fileName = `registration-form-${selectedStudent.registrationNo || selectedStudent.id}.pdf`;
      pdf.save(fileName);

      alert('Professional registration form PDF generated successfully!');

    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };
  const handleFlipCard = () => {
    setCardSide((prev) => (prev === 'front' ? 'back' : 'front'));
  };
  const handlePrintCard = async () => {
    if (!cardStudent) return;

    try {
      console.log('Starting PDF generation for student:', cardStudent.name);
      
      // Generate PDF with both sides
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      
      // Helper to capture the actual card design
      const captureCardDesign = async (side) => {
        try {
          console.log(`Capturing ${side} side design`);
          
          // First, make sure the card is showing the correct side
          if (side === "back" && cardSide !== "back") {
            setCardSide("back");
            await new Promise((resolve) => setTimeout(resolve, 500));
          } else if (side === "front" && cardSide !== "front") {
            setCardSide("front");
            await new Promise((resolve) => setTimeout(resolve, 500));
          }
          
          // Wait for React to re-render
          await new Promise((resolve) => setTimeout(resolve, 1000));
          
          // Find the actual card element in the DOM
          const cardElement = document.querySelector('[data-testid="student-card"]');
          if (!cardElement) {
            throw new Error('Student card not found in DOM');
          }
          
          console.log('Found card element:', cardElement);
          
          // Wait for any animations to complete
          await new Promise((resolve) => setTimeout(resolve, 500));
          
          // Capture the card using html2canvas with high quality
          const canvas = await html2canvas(cardElement, {
            backgroundColor: "#ffffff",
            scale: 3, // Higher scale for better quality
            useCORS: true,
            allowTaint: true,
            foreignObjectRendering: true,
            removeContainer: false,
            logging: true,
            imageTimeout: 0,
            width: cardElement.offsetWidth,
            height: cardElement.offsetHeight,
          });
          
          console.log(`Successfully captured ${side} side, canvas size:`, canvas.width, 'x', canvas.height);
          
          // Check if canvas has content
          const ctx = canvas.getContext('2d');
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const hasContent = imageData.data.some(pixel => pixel !== 0);
          
          if (!hasContent) {
            console.warn('Canvas appears to be empty');
            throw new Error('Canvas is empty');
          }
          
          return canvas;
        } catch (error) {
          console.error(`Error capturing ${side} side:`, error);
          throw error;
        }
      };

      // Show loading message
      alert('Generating PDF... Please wait.');
      
      // Capture front side
      console.log('Capturing front side...');
      const frontCanvas = await captureCardDesign("front");
      const frontImgData = frontCanvas.toDataURL('image/png', 1.0);
      
      // Calculate dimensions to fit nicely on PDF page
      const cardAspectRatio = frontCanvas.height / frontCanvas.width;
      const maxCardWidth = 100; // mm
      const maxCardHeight = 150; // mm
      
      let cardWidth = maxCardWidth;
      let cardHeight = cardWidth * cardAspectRatio;
      
      if (cardHeight > maxCardHeight) {
        cardHeight = maxCardHeight;
        cardWidth = cardHeight / cardAspectRatio;
      }
      
      const cardX = (pageWidth - cardWidth) / 2;
      const cardY = 20;
      
      // Add front side to PDF
      pdf.addImage(frontImgData, 'PNG', cardX, cardY, cardWidth, cardHeight);
      
      // Add page break for back side
      pdf.addPage();
      
      // Capture back side
      console.log('Capturing back side...');
      const backCanvas = await captureCardDesign("back");
      const backImgData = backCanvas.toDataURL('image/png', 1.0);
      
      // Add back side to PDF
      pdf.addImage(backImgData, 'PNG', cardX, cardY, cardWidth, cardHeight);
      
      // Download PDF
      pdf.save(`student-card-${cardStudent.registrationNumber || cardStudent.id}.pdf`);
      
      alert('PDF generated successfully!');
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Could not generate PDF. Please try again.');
    }
  };

  // Add helper to get full photo URL
  const getFullPhotoUrl = (url) => {
    if (!url) return '';
    if (url.startsWith('http')) return url;
    return `http://localhost:5001${url}`;
  };

  return (
    <>
      <Typography variant="h5" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
        Student Registration
      </Typography>
      <Card sx={{ p: 0, mb: 4, maxWidth: 900, boxShadow: 4 }}>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  label="Registration No"
                  name="registrationNo"
                  value={form.registrationNo}
                  InputProps={{ readOnly: true, startAdornment: <Badge sx={{ mr: 1 }} /> }}
                  fullWidth
                  sx={{ mb: 2 }}
                />
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ mb: 2 }}>Personal Information</Divider>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Name" name="name" value={form.name} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1 }} /> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Father's Name" name="fatherName" value={form.fatherName} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1 }} /> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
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
              <Grid item xs={12} sm={6}>
                <TextField select label="Gender" name="gender" value={form.gender} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <WcIcon sx={{ mr: 1 }} /> }}>
                  {genderOptions.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="CNIC" name="cnic" value={form.cnic} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <CreditCardIcon sx={{ mr: 1 }} /> }} />
              </Grid>
              <Grid item xs={12}>
                <Divider sx={{ mb: 2, mt: 2 }}>Academic Information</Divider>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Previous School" name="prevSchool" value={form.prevSchool} onChange={handleChange} fullWidth InputProps={{ startAdornment: <SchoolIcon sx={{ mr: 1 }} /> }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select label="Class" name="class" value={form.class} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <Class sx={{ mr: 1 }} /> }}>
                  {classOptions.map((cls) => (
                    <MenuItem key={cls.id} value={cls.id}>{cls.class_name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField select label="Section" name="section" value={form.section} onChange={handleChange} fullWidth required InputProps={{ startAdornment: <Group sx={{ mr: 1 }} /> }}>
                  {filteredSections.map((section) => (
                    <MenuItem key={section.id} value={section.section_name}>
                      {section.section_name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  variant="contained"
                  component="label"
                  startIcon={<UploadFileIcon />}
                  sx={{ background: "#1976d2", color: "#fff", mt: 2 }}
                  fullWidth
                >
                  Upload Photo
                  <input type="file" name="photo" accept="image/*" hidden onChange={handleChange} />
                </Button>
                {form.photoURL && (
                  <Avatar src={form.photoURL} alt="Student" sx={{ ml: 2, width: 56, height: 56, display: "inline-flex", mt: 2 }} />
                )}
              </Grid>
              <Grid item xs={12}>
                <Button type="submit" variant="contained" sx={{ background: "gold", color: "#0d1a26", fontWeight: "bold", mt: 3 }} fullWidth>
                  Register Student
                </Button>
              </Grid>
            </Grid>
          </form>
        </CardContent>
      </Card>

      <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
        <Button
          variant="outlined"
          startIcon={<FileUploadIcon />}
          sx={{ color: "#1976d2", borderColor: "#1976d2" }}
          onClick={() => fileInputRef.current.click()}
        >
          Import CSV
        </Button>
        <input
          type="file"
          accept=".csv"
          ref={fileInputRef}
          style={{ display: "none" }}
          onChange={handleImportCSV}
        />
        <Button
          variant="outlined"
          startIcon={<FileDownloadIcon />}
          sx={{ color: "#1976d2", borderColor: "#1976d2" }}
          onClick={handleExportCSV}
        >
          Export CSV
        </Button>
        <Button
          variant="contained"
          startIcon={<PrintIcon />}
          sx={{ background: "#1976d2", color: "#fff" }}
          onClick={handlePrintPDF}
        >
          Print List
        </Button>
      </Stack>

      {/* Search and Filter Section */}
      <Card sx={{ p: 3, mb: 3, background: '#f8f9fa' }}>
        <Typography variant="h6" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
          Search & Filter Students
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search by Name, Registration No, Father's Name, or CNIC"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Type to search..."
              variant="outlined"
            />
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              label="Filter by Class"
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              variant="outlined"
            >
              <MenuItem value="">All Classes</MenuItem>
              {classOptions.map((cls) => (
                <MenuItem key={cls.id} value={cls.id}>{cls.class_name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              label="Filter by Section"
              value={sectionFilter}
              onChange={(e) => setSectionFilter(e.target.value)}
              variant="outlined"
            >
              <MenuItem value="">All Sections</MenuItem>
              {sectionOptions.map((section) => (
                <MenuItem key={section.id} value={section.section_name}>{section.section_name}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <TextField
              select
              fullWidth
              label="Filter by Gender"
              value={genderFilter}
              onChange={(e) => setGenderFilter(e.target.value)}
              variant="outlined"
            >
              <MenuItem value="">All Genders</MenuItem>
              {genderOptions.map((gender) => (
                <MenuItem key={gender} value={gender}>{gender}</MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={2}>
            <Button
              variant="outlined"
              onClick={() => {
                setSearchTerm("");
                setClassFilter("");
                setSectionFilter("");
                setGenderFilter("");
              }}
              fullWidth
              sx={{ height: 56 }}
            >
              Clear Filters
            </Button>
          </Grid>
        </Grid>
        <Typography variant="body2" sx={{ mt: 2, color: "text.secondary" }}>
          Showing {filteredStudents.length} of {students.length} students
        </Typography>
      </Card>

      <Box ref={tableRef} sx={{ p: 4, background: '#fff' }}>
        <TableContainer component={Paper} elevation={2} sx={{ maxWidth: 1100, boxShadow: 'none' }}>
          <Table>
            <TableHead sx={{ background: "#0d1a26" }}>
              <TableRow>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Registration No</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Roll #</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Name</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Father's Name</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Date of Birth</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Class</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>CNIC</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Previous School</TableCell>
                <TableCell sx={{ color: "gold", fontWeight: "bold" }}>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredStudents.map((student, idx) => (
                <TableRow key={student.id}>
                  <TableCell>{student.registrationNo}</TableCell>
                  <TableCell>{idx + 1}</TableCell>
                  <TableCell>{student.name}</TableCell>
                  <TableCell>{student.fatherName}</TableCell>
                  <TableCell>{student.dob ? formatDate(student.dob) : ''}</TableCell>
                  <TableCell>{getClassName(student.class)}</TableCell>
                  <TableCell>{student.cnic}</TableCell>
                  <TableCell>{student.prevSchool}</TableCell>
                  <TableCell>
                    <Tooltip title="Edit">
                      <IconButton color="primary" onClick={() => handleEdit(students.findIndex(s => s.id === student.id))}>
                        <EditIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton color="error" onClick={() => handleDelete(students.findIndex(s => s.id === student.id))}>
                        <DeleteIcon />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Student Card">
                      <IconButton color="secondary" onClick={() => handleOpenCard(student)}>
                        <Badge />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="View Registration Form">
                      <IconButton color="success" onClick={() => handleViewRegistrationForm(student)}>
                        <PersonIcon />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        {/* Edit Dialog */}
        <Dialog open={editOpen} onClose={handleEditCancel} maxWidth="sm" fullWidth>
          <DialogTitle>Edit Student</DialogTitle>
          <DialogContent>
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12} sm={6}>
                <TextField label="Registration No" name="registrationNo" value={editForm.registrationNo || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Name" name="name" value={editForm.name || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Father's Name" name="fatherName" value={editForm.fatherName || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid item xs={12} sm={4}>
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
              <Grid item xs={12} sm={12}>
                <TextField select label="Gender" name="gender" value={editForm.gender || ""} onChange={handleEditChange} fullWidth required>
                  {genderOptions.map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="CNIC" name="cnic" value={editForm.cnic || ""} onChange={handleEditChange} fullWidth required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Previous School" name="prevSchool" value={editForm.prevSchool || ""} onChange={handleEditChange} fullWidth />
              </Grid>
              <Grid item xs={12} sm={12}>
                <TextField select label="Class" name="class" value={editForm.class || ""} onChange={handleEditChange} fullWidth required>
                  {classOptions.map((c) => (
                    <MenuItem key={c.id} value={c.id}>{c.class_name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={12}>
                <TextField select label="Section" name="section" value={editForm.section || ""} onChange={handleEditChange} fullWidth required>
                  {filteredEditSections.map((s) => (
                    <MenuItem key={s.id} value={s.section_name}>{s.section_name}</MenuItem>
                  ))}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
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
                  <Avatar src={editForm.photoURL} alt="Student" sx={{ ml: 2, width: 56, height: 56, display: "inline-flex" }} />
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
          <DialogTitle>Delete Student</DialogTitle>
          <DialogContent>
            <Typography>Are you sure you want to delete this student?</Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={cancelDelete}>Cancel</Button>
            <Button onClick={confirmDelete} color="error" variant="contained">Delete</Button>
          </DialogActions>
        </Dialog>
        {/* Student Card Dialog */}
        <Dialog open={cardOpen} onClose={handleCloseCard} maxWidth="sm" fullWidth>
          <DialogTitle>Student Card</DialogTitle>
          <DialogContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f5f7fa' }}>
            {cardStudent && (
              <Box className="student-card-container" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <StudentCard ref={cardRef} student={cardStudent} logo={logo} side={cardSide} />
              </Box>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseCard}>Close</Button>
            <Button onClick={handleFlipCard} variant="outlined" color="secondary">
              {cardSide === 'front' ? 'Show Back' : 'Show Front'}
            </Button>
            <Button onClick={handlePrintCard} variant="contained" color="primary">Print Card</Button>
          </DialogActions>
        </Dialog>

        {/* Complete Registration Form Dialog */}
        <Dialog open={registrationFormOpen} onClose={handleCloseRegistrationForm} maxWidth="md" fullWidth>
                  <DialogTitle>
          Complete Registration Form - {selectedStudent?.name}
        </DialogTitle>
          <DialogContent>
            {selectedStudent && (
              <Grid container spacing={3} sx={{ mt: 1 }}>
                {/* Header with Logo and School Info */}
                <Grid item xs={12}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 3, p: 2, background: '#f8f9fa', borderRadius: 2 }}>
                    {logo && (
                      <Avatar src={logo} sx={{ width: 60, height: 60, mr: 2 }} />
                    )}
                    <Box>
                      <Typography variant="h5" sx={{ color: "#1976d2", fontWeight: "bold" }}>
                        {SCHOOL_NAME}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {SCHOOL_ADDRESS}
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                {/* Student Photo */}
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                    <Avatar 
                      src={getFullPhotoUrl(selectedStudent.photoUrl)} 
                      sx={{ width: 150, height: 150, mb: 2, border: '3px solid #1976d2' }}
                    />
                    <Typography variant="h6" sx={{ color: "#1976d2", fontWeight: "bold" }}>
                      Student Photo
                    </Typography>
                  </Box>
                </Grid>

                {/* Personal Information */}
                <Grid item xs={12} md={8}>
                  <Typography variant="h6" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                    Personal Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Registration Number</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.registrationNo}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Full Name</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.name}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Father's Name</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.fatherName}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Date of Birth</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.dob ? formatDate(selectedStudent.dob) : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Gender</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.gender}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">CNIC</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.cnic}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>

                {/* Academic Information */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                    Academic Information
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Class</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        Class {selectedStudent.class}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Section</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        Section {selectedStudent.section}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="body2" color="text.secondary">Previous School</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.prevSchool || 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>

                {/* Registration Details */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mb: 2, color: "#1976d2", fontWeight: "bold" }}>
                    Registration Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Registration Date</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.created_at ? new Date(selectedStudent.created_at).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <Typography variant="body2" color="text.secondary">Last Updated</Typography>
                      <Typography variant="body1" sx={{ fontWeight: "bold" }}>
                        {selectedStudent.updated_at ? new Date(selectedStudent.updated_at).toLocaleDateString() : 'N/A'}
                      </Typography>
                    </Grid>
                  </Grid>
                </Grid>
              </Grid>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseRegistrationForm}>Close</Button>
            <Button 
              variant="outlined"
              startIcon={<PictureAsPdfIcon />}
              onClick={handlePrintRegistrationForm}
              sx={{ color: "#d32f2f", borderColor: "#d32f2f" }}
            >
              Print Registration Form
            </Button>
            <Button 
              variant="contained" 
              color="primary"
              onClick={() => {
                if (selectedStudent) {
                  handleOpenCard(selectedStudent);
                  handleCloseRegistrationForm();
                }
              }}
            >
              View Student Card
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </>
  );
} 