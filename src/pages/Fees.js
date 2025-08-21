import React, { useState, useEffect, useRef } from 'react';
import {
  Typography,
  Box,
  Card,
  CardContent,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Slider,
  Chip,
  Avatar,
  Divider,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
} from '@mui/material';
import {
  School as SchoolIcon,
  Payment as PaymentIcon,
  Receipt as ReceiptIcon,
  Print as PrintIcon,
  FileDownload as FileDownloadIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  AttachMoney as MoneyIcon,
  Class as ClassIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useReactToPrint } from 'react-to-print';
import axios from 'axios';
import QRCode from 'qrcode';

const SCHOOL_NAME = "Al-Farooq Residential School";
const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";
const SCHOOL_CONTACT = "0300-0000000";

const logo = localStorage.getItem('schoolLogo') || '/logo192.png';

// Mock data for demonstration
const classOptions = [
  { value: 1, label: 'Class 1' },
  { value: 2, label: 'Class 2' },
  { value: 3, label: 'Class 3' },
  { value: 4, label: 'Class 4' },
  { value: 5, label: 'Class 5' },
  { value: 6, label: 'Class 6' },
  { value: 7, label: 'Class 7' },
  { value: 8, label: 'Class 8' },
  { value: 9, label: 'Class 9' },
  { value: 10, label: 'Class 10' },
];

const generateMockStudents = (classValue) => {
  const students = [];
  const names = [
    'Ahmed Khan', 'Fatima Ali', 'Muhammad Hassan', 'Ayesha Ahmed', 'Ali Raza',
    'Sara Khan', 'Usman Ali', 'Zara Ahmed', 'Hassan Khan', 'Amina Ali',
    'Bilal Ahmed', 'Noor Khan', 'Imran Ali', 'Sadia Ahmed', 'Kamran Khan'
  ];
  
  for (let i = 0; i < 8 + Math.floor(Math.random() * 7); i++) {
    const totalFee = 5000 + Math.floor(Math.random() * 3000);
    const paidFee = Math.floor(Math.random() * totalFee);
    const dues = totalFee - paidFee;
    
    students.push({
      id: i + 1,
      registrationNo: `2024${classValue}${String(i + 1).padStart(3, '0')}`,
      name: names[i % names.length],
      class: classValue,
      section: ['A', 'B', 'C'][Math.floor(Math.random() * 3)],
      totalFee,
      paidFee,
      dues,
      lastPayment: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      paymentHistory: [
        { date: '2024-01-15', amount: 2000, type: 'Monthly Fee' },
        { date: '2024-02-15', amount: 1500, type: 'Monthly Fee' },
      ]
    });
  }
  return students;
};

export default function Fees() {
  const [selectedClass, setSelectedClass] = useState(1);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [paymentDialog, setPaymentDialog] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentType, setPaymentType] = useState('Monthly Fee');
  const [receiptDialog, setReceiptDialog] = useState(false);
  const [receiptData, setReceiptData] = useState(null);
  const receiptRef = useRef();

  useEffect(() => {
    loadStudents(selectedClass);
  }, [selectedClass]);

  const loadStudents = async (classValue) => {
    setLoading(true);
    try {
      const response = await axios.get(`http://localhost:5001/api/fees/students/${classValue}`);
      setStudents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error('Error loading students:', error);
      // Fallback to mock data if API fails
      const mockStudents = generateMockStudents(classValue);
      setStudents(mockStudents);
    } finally {
      setLoading(false);
    }
  };

  const handleClassChange = (event, newValue) => {
    setSelectedClass(newValue);
  };

  const handlePayment = (student) => {
    setSelectedStudent(student);
    setPaymentAmount(student.dues.toString());
    setPaymentDialog(true);
  };

  const processPayment = async () => {
    if (!paymentAmount || paymentAmount <= 0) return;

    try {
      const paymentData = {
        student_id: selectedStudent.id,
        payment_amount: parseFloat(paymentAmount),
        payment_type: paymentType,
        payment_method: 'Cash',
        academic_year: '2024-2025',
        remarks: `Payment for ${paymentType}`,
        collected_by: 'Admin'
      };

      const response = await axios.post('http://localhost:5001/api/fees/payment', paymentData);
      const receipt = response.data;

      // Update local state
      const updatedStudents = students.map(student => {
        if (student.id === selectedStudent.id) {
          return {
            ...student,
            paidFee: receipt.student.paidFee,
            dues: receipt.student.dues,
            lastPayment: new Date().toLocaleDateString()
          };
        }
        return student;
      });

      setStudents(updatedStudents);
      setPaymentDialog(false);

      // Generate receipt data for printing
      const receiptData = {
        student: receipt.student,
        amount: parseFloat(paymentAmount),
        type: paymentType,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        receiptNo: receipt.payment.receipt_number,
        remainingDues: receipt.student.dues
      };
      setReceiptData(receiptData);
      setReceiptDialog(true);
    } catch (error) {
      console.error('Error processing payment:', error);
      // Fallback to local processing if API fails
      const amount = parseFloat(paymentAmount);
      const updatedStudents = students.map(student => {
        if (student.id === selectedStudent.id) {
          const newPaidFee = student.paidFee + amount;
          const newDues = student.totalFee - newPaidFee;
          return {
            ...student,
            paidFee: newPaidFee,
            dues: newDues,
            lastPayment: new Date().toLocaleDateString()
          };
        }
        return student;
      });

      setStudents(updatedStudents);
      setPaymentDialog(false);

      // Generate receipt
      const receipt = {
        student: selectedStudent,
        amount: amount,
        type: paymentType,
        date: new Date().toLocaleDateString(),
        time: new Date().toLocaleTimeString(),
        receiptNo: `RCP-${Date.now()}`,
        remainingDues: selectedStudent.dues - amount
      };
      setReceiptData(receipt);
      setReceiptDialog(true);
    }
  };

  const printReceipt = useReactToPrint({
    content: () => receiptRef.current,
    documentTitle: `Receipt-${receiptData?.receiptNo}`,
    pageStyle: `
      @media print {
        @page {
          size: 80mm 200mm;
          margin: 5mm;
        }
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          line-height: 1.2;
          margin: 0;
          padding: 0;
        }
        .receipt-container {
          width: 70mm;
          max-width: 70mm;
          margin: 0 auto;
        }
        .receipt-header {
          text-align: center;
          margin-bottom: 10px;
        }
        .receipt-title {
          font-size: 14px;
          font-weight: bold;
          margin-bottom: 5px;
        }
        .receipt-details {
          font-size: 10px;
          margin-bottom: 10px;
        }
        .receipt-amount {
          font-size: 16px;
          font-weight: bold;
          text-align: center;
          margin: 15px 0;
          border: 2px solid #000;
          padding: 10px;
        }
        .receipt-footer {
          text-align: center;
          margin-top: 20px;
          font-size: 9px;
        }
        .divider {
          border-top: 1px dashed #000;
          margin: 10px 0;
        }
      }
    `,
    onBeforeGetContent: () => {
      // Ensure the receipt is properly formatted for thermal printing
      if (receiptRef.current) {
        receiptRef.current.style.width = '70mm';
        receiptRef.current.style.maxWidth = '70mm';
        receiptRef.current.style.margin = '0 auto';
        receiptRef.current.style.fontFamily = 'Courier New, monospace';
        receiptRef.current.style.fontSize = '12px';
      }
    },
    onAfterPrint: () => {
      // Reset styles after printing
      if (receiptRef.current) {
        receiptRef.current.style.width = '';
        receiptRef.current.style.maxWidth = '';
        receiptRef.current.style.margin = '';
        receiptRef.current.style.fontFamily = '';
        receiptRef.current.style.fontSize = '';
      }
    }
  });

  const generatePDF = () => {
    try {
      // Create PDF with specific dimensions to avoid canvas issues
      const doc = new jsPDF('p', 'mm', 'a4');
      
      // Set initial position
      let yPosition = 20;
      
      // Header
      doc.setFontSize(20);
      doc.setTextColor(25, 118, 210);
      doc.text(SCHOOL_NAME, 105, yPosition, { align: 'center' });
      yPosition += 10;
      
      doc.setFontSize(12);
      doc.setTextColor(100);
      doc.text(SCHOOL_ADDRESS, 105, yPosition, { align: 'center' });
      yPosition += 10;
      
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text(`Class ${selectedClass} - Fee Report`, 105, yPosition, { align: 'center' });
      yPosition += 15;
      
      // Ensure students is an array and has data
      const safeStudents = Array.isArray(students) ? students : [];
      
      if (safeStudents.length === 0) {
        doc.setFontSize(14);
        doc.setTextColor(100);
        doc.text('No students found for this class', 105, yPosition, { align: 'center' });
        doc.save(`Class-${selectedClass}-Fee-Report.pdf`);
        return;
      }
      
      // Calculate totals first
      const totalFee = safeStudents.reduce((sum, student) => sum + (student.totalFee || 0), 0);
      const totalPaid = safeStudents.reduce((sum, student) => sum + (student.paidFee || 0), 0);
      const totalDues = safeStudents.reduce((sum, student) => sum + (student.dues || 0), 0);
      
      // Create table data with proper formatting
      const tableData = safeStudents.map(student => [
        student.registrationNo || 'N/A',
        student.name || 'N/A',
        `${student.class || 'N/A'}-${student.section || 'N/A'}`,
        `Rs. ${(student.totalFee || 0).toLocaleString()}`,
        `Rs. ${(student.paidFee || 0).toLocaleString()}`,
        `Rs. ${(student.dues || 0).toLocaleString()}`,
        student.lastPayment || 'No payments'
      ]);
      
      // Add totals row
      tableData.push([
        '', '', 'TOTAL:', 
        `Rs. ${totalFee.toLocaleString()}`, 
        `Rs. ${totalPaid.toLocaleString()}`, 
        `Rs. ${totalDues.toLocaleString()}`, 
        ''
      ]);
      
      // Generate table with minimal styling to avoid canvas issues
      autoTable(doc, {
        head: [['Reg No', 'Name', 'Class', 'Total Fee', 'Paid', 'Dues', 'Last Payment']],
        body: tableData,
        startY: yPosition,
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
        footStyles: {
          fillColor: [25, 118, 210],
          textColor: 255,
          fontStyle: 'bold',
        },
        didDrawPage: function (data) {
          // Add page number
          doc.setFontSize(8);
          doc.text('Page ' + doc.internal.getNumberOfPages(), 105, doc.internal.pageSize.height - 10, { align: 'center' });
        }
      });
      
      // Summary section
      const finalY = doc.lastAutoTable.finalY || yPosition + 100;
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text(`Total Students: ${safeStudents.length}`, 20, finalY + 20);
      doc.text(`Total Fee Collected: Rs. ${totalPaid.toLocaleString()}`, 20, finalY + 30);
      doc.text(`Total Dues: Rs. ${totalDues.toLocaleString()}`, 20, finalY + 40);
      
      // Save the PDF
      doc.save(`Class-${selectedClass}-Fee-Report.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again or contact support.');
    }
  };

  const generateReceiptPDF = async () => {
    if (!receiptData) return;
    
    try {
      // Generate QR code
      const qrCodeDataURL = await generateQRCode(receiptData);
      
      const doc = new jsPDF('p', 'mm', [80, 200]); // Thermal printer size
      let yPosition = 10;
      // Add logo if available
      if (logo && logo !== '/logo192.png') {
        try {
          // If logo is already a base64 string, use it directly
          if (logo.startsWith('data:image/')) {
            doc.addImage(logo, 'PNG', 25, yPosition, 30, 18, undefined, 'FAST');
            yPosition += 20;
          }
        } catch (error) {
          console.warn('Could not add logo to PDF:', error);
          // Continue without logo if there's an error
        }
      }
      
      // Header
      doc.setFontSize(14);
      doc.setTextColor(0);
      doc.text(SCHOOL_NAME, 40, yPosition, { align: 'center' });
      yPosition += 8;
      
      doc.setFontSize(10);
      doc.setTextColor(100);
      doc.text(SCHOOL_ADDRESS, 40, yPosition, { align: 'center' });
      yPosition += 6;
      
      doc.text(`Phone: ${SCHOOL_CONTACT}`, 40, yPosition, { align: 'center' });
      yPosition += 8;
      
      // Divider
      doc.setDrawColor(0);
      doc.line(5, yPosition, 75, yPosition);
      yPosition += 5;
      
      // Receipt Title
      doc.setFontSize(12);
      doc.setTextColor(0);
      doc.text('FEE RECEIPT', 40, yPosition, { align: 'center' });
      yPosition += 8;
      
      // Receipt Details
      doc.setFontSize(9);
      doc.text(`Receipt No: ${receiptData.receiptNo}`, 5, yPosition);
      yPosition += 5;
      
      doc.text(`Date: ${receiptData.date}`, 5, yPosition);
      yPosition += 5;
      
      doc.text(`Time: ${receiptData.time}`, 5, yPosition);
      yPosition += 8;
      
      // Student Details
      doc.setFontSize(10);
      doc.text(`Student: ${receiptData.student.name}`, 5, yPosition);
      yPosition += 5;
      
      doc.text(`Class: ${receiptData.student.class}-${receiptData.student.section}`, 5, yPosition);
      yPosition += 5;
      
      doc.text(`Reg No: ${receiptData.student.registrationNo}`, 5, yPosition);
      yPosition += 5;
      
      doc.text(`Payment Type: ${receiptData.type}`, 5, yPosition);
      yPosition += 8;
      
      // Divider
      doc.line(5, yPosition, 75, yPosition);
      yPosition += 5;
      
      // Payment Amount
      doc.setFontSize(16);
      doc.setTextColor(0);
      doc.text(`Amount Paid: Rs. ${receiptData.amount.toLocaleString()}`, 40, yPosition, { align: 'center' });
      yPosition += 8;
      
      doc.setFontSize(10);
      doc.text(`Remaining Dues: Rs. ${receiptData.remainingDues.toLocaleString()}`, 40, yPosition, { align: 'center' });
      yPosition += 12;
      
      // Divider
      doc.line(5, yPosition, 75, yPosition);
      yPosition += 8;
      
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(100);
      doc.text('This is a computer generated receipt', 40, yPosition, { align: 'center' });
      yPosition += 4;
      
      doc.text('Thank you for your payment', 40, yPosition, { align: 'center' });
      yPosition += 4;
      
      doc.text(`Generated on: ${new Date().toLocaleString()}`, 40, yPosition, { align: 'center' });
      
      // Add QR code if available
      if (qrCodeDataURL) {
        yPosition += 8;
        doc.addImage(qrCodeDataURL, 'PNG', 25, yPosition, 30, 30);
        yPosition += 35;
        doc.setFontSize(6);
        doc.text('Scan to verify receipt', 40, yPosition, { align: 'center' });
      }
      
      // Save the PDF
      doc.save(`Receipt-${receiptData.receiptNo}.pdf`);
      
    } catch (error) {
      console.error('Error generating receipt PDF:', error);
      alert('Error generating PDF receipt. Please try again.');
    }
  };

  const generateQRCode = async (receiptData) => {
    try {
      const qrData = JSON.stringify({
        receiptNo: receiptData.receiptNo,
        studentId: receiptData.student.id,
        amount: receiptData.amount,
        date: receiptData.date,
        school: SCHOOL_NAME
      });
      
      const qrCodeDataURL = await QRCode.toDataURL(qrData, {
        width: 100,
        margin: 2,
        color: {
          dark: '#000000',
          light: '#FFFFFF'
        }
      });
      
      return qrCodeDataURL;
    } catch (error) {
      console.error('Error generating QR code:', error);
      return null;
    }
  };

  const printThermalReceipt = async () => {
    if (!receiptData) return;
    
    // Generate QR code
    const qrCodeDataURL = await generateQRCode(receiptData);
    
    // Create a new window for thermal printing
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    
    const thermalReceipt = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Thermal Receipt - ${receiptData.receiptNo}</title>
        <style>
          @media print {
            @page {
              size: 80mm 200mm;
              margin: 5mm;
            }
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.2;
              margin: 0;
              padding: 0;
              width: 70mm;
              max-width: 70mm;
            }
            .receipt {
              width: 70mm;
              max-width: 70mm;
              margin: 0 auto;
              text-align: center;
            }
            .header {
              margin-bottom: 10px;
            }
            .title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .details {
              font-size: 10px;
              margin-bottom: 10px;
            }
            .amount {
              font-size: 16px;
              font-weight: bold;
              margin: 15px 0;
              border: 2px solid #000;
              padding: 10px;
            }
            .footer {
              margin-top: 20px;
              font-size: 9px;
            }
            .divider {
              border-top: 1px dashed #000;
              margin: 10px 0;
            }
            .left-align {
              text-align: left;
            }
            .logo {
              display: block;
              margin: 0 auto 8px auto;
              max-height: 60px;
              max-width: 60px;
            }
          }
          body {
            font-family: 'Courier New', monospace;
            font-size: 12px;
            line-height: 1.2;
            margin: 0;
            padding: 10px;
            width: 70mm;
            max-width: 70mm;
          }
          .receipt {
            width: 70mm;
            max-width: 70mm;
            margin: 0 auto;
            text-align: center;
          }
          .header {
            margin-bottom: 10px;
          }
          .title {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          .details {
            font-size: 10px;
            margin-bottom: 10px;
          }
          .amount {
            font-size: 16px;
            font-weight: bold;
            margin: 15px 0;
            border: 2px solid #000;
            padding: 10px;
          }
          .footer {
            margin-top: 20px;
            font-size: 9px;
          }
          .divider {
            border-top: 1px dashed #000;
            margin: 10px 0;
          }
          .left-align {
            text-align: left;
          }
          .logo {
            display: block;
            margin: 0 auto 8px auto;
            max-height: 60px;
            max-width: 60px;
          }
        </style>
      </head>
      <body>
        <div class="receipt">
          <div class="header">
            <img src="${logo}" class="logo" alt="School Logo" />
            <div class="title">${SCHOOL_NAME}</div>
            <div class="details">${SCHOOL_ADDRESS}</div>
            <div class="details">Phone: ${SCHOOL_CONTACT}</div>
            <div class="divider"></div>
            <div class="title">FEE RECEIPT</div>
          </div>
          <div class="left-align">
            <div><strong>Receipt No:</strong> ${receiptData.receiptNo}</div>
            <div><strong>Date:</strong> ${receiptData.date}</div>
            <div><strong>Time:</strong> ${receiptData.time}</div>
            <br>
            <div><strong>Student:</strong> ${receiptData.student.name}</div>
            <div><strong>Class:</strong> ${receiptData.student.class}-${receiptData.student.section}</div>
            <div><strong>Reg No:</strong> ${receiptData.student.registrationNo}</div>
            <div><strong>Payment Type:</strong> ${receiptData.type}</div>
          </div>
          <div class="divider"></div>
          <div class="amount">
            Amount Paid: Rs. ${receiptData.amount.toLocaleString()}
          </div>
          <div class="left-align">
            <div><strong>Remaining Dues:</strong> Rs. ${receiptData.remainingDues.toLocaleString()}</div>
          </div>
          <div class="divider"></div>
          <div class="footer">
            <div>This is a computer generated receipt</div>
            <div>Thank you for your payment</div>
            <div>Generated on: ${new Date().toLocaleString()}</div>
            ${qrCodeDataURL ? `<div style="text-align: center; margin-top: 10px;"><img src="${qrCodeDataURL}" alt="QR Code" style="width: 60px; height: 60px;" /></div>` : ''}
          </div>
        </div>
        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 1000);
          };
        </script>
      </body>
      </html>
    `;
    
    printWindow.document.write(thermalReceipt);
    printWindow.document.close();
  };

  const generateSimplePDF = () => {
    try {
      const doc = new jsPDF();
      const safeStudents = Array.isArray(students) ? students : [];
      
      // Simple header
      doc.setFontSize(16);
      doc.text(SCHOOL_NAME, 20, 20);
      doc.setFontSize(12);
      doc.text(`Class ${selectedClass} Fee Report`, 20, 30);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 40);
      
      if (safeStudents.length === 0) {
        doc.text('No students found for this class', 20, 60);
        doc.save(`Class-${selectedClass}-Simple-Report.pdf`);
        return;
      }
      
      // Simple table without autoTable
      let yPos = 60;
      doc.setFontSize(10);
      
      // Headers
      doc.setFont(undefined, 'bold');
      doc.text('Reg No', 20, yPos);
      doc.text('Name', 50, yPos);
      doc.text('Class', 100, yPos);
      doc.text('Total Fee', 130, yPos);
      doc.text('Paid', 160, yPos);
      doc.text('Dues', 190, yPos);
      yPos += 10;
      
      // Data rows
      doc.setFont(undefined, 'normal');
      let totalFee = 0, totalPaid = 0, totalDues = 0;
      
      safeStudents.forEach(student => {
        if (yPos > 250) {
          doc.addPage();
          yPos = 20;
        }
        
        doc.text(student.registrationNo || 'N/A', 20, yPos);
        doc.text(student.name || 'N/A', 50, yPos);
        doc.text(`${student.class || 'N/A'}-${student.section || 'N/A'}`, 100, yPos);
        doc.text(`Rs. ${(student.totalFee || 0).toLocaleString()}`, 130, yPos);
        doc.text(`Rs. ${(student.paidFee || 0).toLocaleString()}`, 160, yPos);
        doc.text(`Rs. ${(student.dues || 0).toLocaleString()}`, 190, yPos);
        
        totalFee += student.totalFee || 0;
        totalPaid += student.paidFee || 0;
        totalDues += student.dues || 0;
        yPos += 8;
      });
      
      // Totals
      yPos += 5;
      doc.setFont(undefined, 'bold');
      doc.text('TOTALS:', 20, yPos);
      doc.text(`Rs. ${totalFee.toLocaleString()}`, 130, yPos);
      doc.text(`Rs. ${totalPaid.toLocaleString()}`, 160, yPos);
      doc.text(`Rs. ${totalDues.toLocaleString()}`, 190, yPos);
      
      // Summary
      yPos += 15;
      doc.setFont(undefined, 'normal');
      doc.text(`Total Students: ${safeStudents.length}`, 20, yPos);
      yPos += 8;
      doc.text(`Total Fee Collected: Rs. ${totalPaid.toLocaleString()}`, 20, yPos);
      yPos += 8;
      doc.text(`Total Dues: Rs. ${totalDues.toLocaleString()}`, 20, yPos);
      
      doc.save(`Class-${selectedClass}-Simple-Report.pdf`);
      
    } catch (error) {
      console.error('Error generating simple PDF:', error);
      alert('Error generating PDF. Please try again.');
    }
  };

  const safeStudents = Array.isArray(students) ? students : [];
  const totalDues = safeStudents.reduce((sum, student) => sum + (student.dues || 0), 0);
  const totalStudents = safeStudents.length;
  const studentsWithDues = safeStudents.filter(student => (student.dues || 0) > 0).length;

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" sx={{ mb: 3, color: "#1976d2", fontWeight: "bold", display: 'flex', alignItems: 'center' }}>
        <MoneyIcon sx={{ mr: 2, fontSize: 32 }} />
        Fee Management
      </Typography>

      {/* Class Selection */}
      <Card sx={{ mb: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, display: 'flex', alignItems: 'center' }}>
            <ClassIcon sx={{ mr: 1 }} />
            Select Class
          </Typography>
          <Box sx={{ px: 2 }}>
            <Slider
              value={selectedClass}
              onChange={handleClassChange}
              min={1}
              max={10}
              step={1}
              marks={classOptions.map(option => ({ value: option.value, label: option.label }))}
              valueLabelDisplay="auto"
              sx={{
                '& .MuiSlider-markLabel': {
                  fontSize: '0.75rem',
                },
                '& .MuiSlider-valueLabel': {
                  backgroundColor: '#1976d2',
                },
              }}
            />
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1, textAlign: 'center' }}>
            Selected: Class {selectedClass}
          </Typography>
        </CardContent>
      </Card>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ boxShadow: 2, background: 'linear-gradient(45deg, #1976d2, #42a5f5)' }}>
            <CardContent sx={{ textAlign: 'center', color: 'white' }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {totalStudents}
              </Typography>
              <Typography variant="body1">Total Students</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ boxShadow: 2, background: 'linear-gradient(45deg, #f57c00, #ff9800)' }}>
            <CardContent sx={{ textAlign: 'center', color: 'white' }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                {studentsWithDues}
              </Typography>
              <Typography variant="body1">Students with Dues</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ boxShadow: 2, background: 'linear-gradient(45deg, #d32f2f, #f44336)' }}>
            <CardContent sx={{ textAlign: 'center', color: 'white' }}>
              <Typography variant="h4" sx={{ fontWeight: 'bold' }}>
                Rs. {totalDues.toLocaleString()}
              </Typography>
              <Typography variant="body1">Total Dues</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Students Table */}
      <Card sx={{ boxShadow: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
              <PersonIcon sx={{ mr: 1 }} />
              Students List - Class {selectedClass}
            </Typography>
            <Button
              variant="contained"
              startIcon={<FileDownloadIcon />}
              onClick={generateSimplePDF}
              sx={{ background: '#1976d2' }}
            >
              Export PDF
            </Button>
          </Box>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <TableContainer component={Paper} elevation={1}>
              <Table>
                <TableHead sx={{ background: '#f5f5f5' }}>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 'bold' }}>Reg No</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Name</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Class</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Total Fee</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Paid</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Dues</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Last Payment</TableCell>
                    <TableCell sx={{ fontWeight: 'bold' }}>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {safeStudents.map((student) => (
                    <TableRow key={student.id} hover>
                      <TableCell>{student.registrationNo || 'N/A'}</TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                          <Avatar sx={{ width: 32, height: 32, mr: 1 }}>
                            {(student.name || 'N/A').charAt(0)}
                          </Avatar>
                          {student.name || 'N/A'}
                        </Box>
                      </TableCell>
                      <TableCell>{(student.class || 'N/A')}-{student.section || 'N/A'}</TableCell>
                      <TableCell>Rs. {(student.totalFee || 0).toLocaleString()}</TableCell>
                      <TableCell>Rs. {(student.paidFee || 0).toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={`Rs. ${(student.dues || 0).toLocaleString()}`}
                          color={(student.dues || 0) > 0 ? 'error' : 'success'}
                          size="small"
                          icon={(student.dues || 0) > 0 ? <WarningIcon /> : <CheckCircleIcon />}
                        />
                      </TableCell>
                      <TableCell>{student.lastPayment || 'No payments'}</TableCell>
                      <TableCell>
                        {(student.dues || 0) > 0 && (
                          <Tooltip title="Pay Fee">
                            <IconButton
                              color="primary"
                              onClick={() => handlePayment(student)}
                              size="small"
                            >
                              <PaymentIcon />
                            </IconButton>
                          </Tooltip>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={paymentDialog} onClose={() => setPaymentDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
          <PaymentIcon sx={{ mr: 1 }} />
          Process Payment
        </DialogTitle>
        <DialogContent>
          {selectedStudent && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="h6" sx={{ mb: 2 }}>
                {selectedStudent.name} - Class {selectedStudent.class}-{selectedStudent.section}
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Total Fee:</Typography>
                  <Typography variant="h6">Rs. {selectedStudent.totalFee.toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="body2" color="text.secondary">Dues:</Typography>
                  <Typography variant="h6" color="error">Rs. {selectedStudent.dues.toLocaleString()}</Typography>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth sx={{ mt: 2 }}>
                    <InputLabel>Payment Type</InputLabel>
                    <Select
                      value={paymentType}
                      onChange={(e) => setPaymentType(e.target.value)}
                      label="Payment Type"
                    >
                      <MenuItem value="Monthly Fee">Monthly Fee</MenuItem>
                      <MenuItem value="Admission Fee">Admission Fee</MenuItem>
                      <MenuItem value="Exam Fee">Exam Fee</MenuItem>
                      <MenuItem value="Transport Fee">Transport Fee</MenuItem>
                      <MenuItem value="Other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Payment Amount"
                    type="number"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    sx={{ mt: 2 }}
                    InputProps={{
                      startAdornment: <Typography sx={{ mr: 1 }}>Rs.</Typography>,
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPaymentDialog(false)}>Cancel</Button>
          <Button onClick={processPayment} variant="contained" color="primary">
            Process Payment
          </Button>
        </DialogActions>
      </Dialog>

      {/* Receipt Dialog */}
      <Dialog open={receiptDialog} onClose={() => setReceiptDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
          <ReceiptIcon sx={{ mr: 1 }} />
          Payment Receipt
        </DialogTitle>
        <DialogContent>
          <Box ref={receiptRef} sx={{ p: 2, background: '#fff' }} className="receipt-container">
            {/* Receipt Header */}
            <Box sx={{ textAlign: 'center', mb: 2 }} className="receipt-header">
              <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#1976d2' }} className="receipt-title">
                {SCHOOL_NAME}
              </Typography>
              <Typography variant="body2" color="text.secondary" className="receipt-details">
                {SCHOOL_ADDRESS}
              </Typography>
              <Typography variant="body2" color="text.secondary" className="receipt-details">
                Phone: {SCHOOL_CONTACT}
              </Typography>
              <Divider sx={{ my: 1 }} className="divider" />
              <Typography variant="h6" sx={{ fontWeight: 'bold' }} className="receipt-title">
                FEE RECEIPT
              </Typography>
            </Box>

            {receiptData && (
              <Box>
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Receipt No:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {receiptData.receiptNo}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Date:</Typography>
                    <Typography variant="body1">
                      {receiptData.date} {receiptData.time}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Student Name:</Typography>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {receiptData.student.name}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Class:</Typography>
                    <Typography variant="body1">
                      {receiptData.student.class}-{receiptData.student.section}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Reg No:</Typography>
                    <Typography variant="body1">
                      {receiptData.student.registrationNo}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="body2" color="text.secondary">Payment Type:</Typography>
                    <Typography variant="body1">
                      {receiptData.type}
                    </Typography>
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} className="divider" />

                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" sx={{ fontWeight: 'bold', mb: 1 }}>
                    Payment Details
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Amount Paid:</Typography>
                      <Typography variant="h6" color="primary" sx={{ fontWeight: 'bold' }} className="receipt-amount">
                        Rs. {receiptData.amount.toLocaleString()}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography variant="body2" color="text.secondary">Remaining Dues:</Typography>
                      <Typography variant="h6" color="error" sx={{ fontWeight: 'bold' }}>
                        Rs. {receiptData.remainingDues.toLocaleString()}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>

                <Divider sx={{ my: 2 }} className="divider" />

                <Box sx={{ textAlign: 'center', mt: 3 }} className="receipt-footer">
                  <Typography variant="body2" color="text.secondary">
                    This is a computer generated receipt
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Thank you for your payment
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Generated on: {new Date().toLocaleString()}
                  </Typography>
                </Box>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReceiptDialog(false)}>Close</Button>
          <Button onClick={generateReceiptPDF} variant="outlined" color="secondary" startIcon={<FileDownloadIcon />}>
            Download PDF
          </Button>
          <Button onClick={printThermalReceipt} variant="outlined" color="warning" startIcon={<PrintIcon />}>
            Thermal Print
          </Button>
          <Button onClick={printReceipt} variant="contained" color="primary" startIcon={<PrintIcon />}>
            Print Receipt
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
} 