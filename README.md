# Al-Farooq Residential School Management System

A comprehensive school management system built with React (frontend), Node.js/Express (backend), and PostgreSQL (database) for Al-Farooq Residential School Khuzdar.

## 🎨 Theme
- **Primary Colors**: Blue (#1976d2), Black (#000000), White (#ffffff), Gold (#FFD700)
- **Accent**: Red (#f44336) for highlights
- **Modern UI**: Material-UI components with responsive design

## ✨ Features

### 🏠 Dashboard
- Real-time statistics and analytics
- Recent activities feed
- Upcoming events calendar
- System status monitoring
- Quick action buttons
- Performance charts and visualizations

### 👥 Student Management
- **Registration**: Complete student profiles with photos
- **Information**: Name, DOB, gender, CNIC, previous school, class, section
- **Student Cards**: Generate printable student cards with QR codes
- **CSV Import/Export**: Bulk data management
- **Search & Filter**: Advanced filtering capabilities
- **Print Functionality**: Generate student lists and cards

### 👨‍💼 Employee Management
- **Complete Profiles**: Personal info, qualifications, salary details
- **Designation Management**: Teachers, staff, administrators
- **Employee Cards**: Professional ID cards with photos
- **Salary Tracking**: Basic salary, allowances, deductions
- **Contact Information**: Email, phone, address management

### 🏫 Class & Section Management
- **Class Creation**: Add new classes (6-10)
- **Section Management**: Multiple sections per class (A, B, C)
- **Capacity Control**: Set maximum students per section
- **Student Distribution**: View student counts per class/section
- **Hierarchical Organization**: Class → Section → Students

### 📚 Subject Management
- **Subject Library**: Core subjects (Math, Science, English, Urdu, etc.)
- **Class-Subject Assignment**: Link subjects to specific classes
- **Marks Configuration**: Set total marks and passing marks per subject
- **Subject Codes**: Unique identifiers for each subject
- **Flexible Curriculum**: Easy to add/modify subjects

### 📊 Attendance System
- **Daily Attendance**: Mark present, absent, late, or leave
- **Bulk Operations**: Mark attendance for entire class at once
- **Date-wise Filtering**: View attendance by date, class, section
- **Attendance Reports**: Generate attendance summaries
- **CSV Export**: Export attendance data for analysis
- **Historical Data**: Track attendance patterns over time

### 📝 Exams & Results Management
- **Exam Terms**: Create academic terms (Mid-term, Final, etc.)
- **Exam Creation**: Set up exams with dates, marks, subjects
- **Result Entry**: Enter marks for individual students
- **Grade Calculation**: Automatic grade assignment (A+, A, B, C, D, F)
- **Marksheet Generation**: Create printable marksheets
- **Performance Analytics**: Track student performance trends
- **Result Cards**: Generate comprehensive result cards

### 💰 Salary Management
- **Payment Tracking**: Record monthly salary payments
- **Multiple Payment Methods**: Cash, Bank Transfer, Check, Online
- **Salary Components**: Basic salary, allowances, deductions
- **Payment History**: Complete payment records per employee
- **Salary Reports**: Generate salary reports and analytics
- **Month-wise Filtering**: View payments by month/employee

### ⚙️ System Administration
- **Admin Profile**: Complete admin profile management
- **School Information**: Update school details, contact info
- **System Settings**: Configure system preferences
- **Logo Management**: Upload and manage school logo
- **Theme Customization**: Adjust color schemes
- **Backup & Restore**: Data backup and restoration

## 🚀 Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

### 1. Database Setup
```bash
# Create PostgreSQL database
createdb sms_db

# Update database configuration in backend/db.js
# Set your PostgreSQL credentials
```

### 2. Backend Setup
```bash
cd backend

# Install dependencies
npm install

# Set up database tables
node setup-complete-db.js

# Start the server
npm start
```

### 3. Frontend Setup
```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

### 4. Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## 📁 Project Structure

```
SMS/
├── backend/
│   ├── index.js                 # Main server file
│   ├── db.js                    # Database connection
│   ├── create_tables.sql        # Database schema
│   ├── setup-complete-db.js     # Database setup script
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.js       # Navigation sidebar
│   │   │   ├── StudentCard.js   # Student card component
│   │   │   └── EmployeeCard.js  # Employee card component
│   │   ├── pages/
│   │   │   ├── Dashboard.js     # Main dashboard
│   │   │   ├── Students.js      # Student management
│   │   │   ├── Employees.js     # Employee management
│   │   │   ├── Classes.js       # Class & section management
│   │   │   ├── Subjects.js      # Subject management
│   │   │   ├── Attendance.js    # Attendance system
│   │   │   ├── Exams.js         # Exams & results
│   │   │   ├── Salary.js        # Salary management
│   │   │   └── Profile.js       # Admin profile
│   │   ├── App.js               # Main app component
│   │   └── index.js             # App entry point
│   └── package.json
└── README.md
```

## 🔧 Configuration

### Database Configuration
Update `backend/db.js` with your PostgreSQL credentials:
```javascript
const pool = new Pool({
  user: 'your_username',
  host: 'localhost',
  database: 'sms_db',
  password: 'your_password',
  port: 5432,
});
```

### API Endpoints
The system provides RESTful APIs for all operations:
- `GET/POST/PUT/DELETE /api/students` - Student management
- `GET/POST/PUT/DELETE /api/employees` - Employee management
- `GET/POST/PUT/DELETE /api/classes` - Class management
- `GET/POST/PUT/DELETE /api/subjects` - Subject management
- `GET/POST/PUT/DELETE /api/attendance` - Attendance management
- `GET/POST/PUT/DELETE /api/exams` - Exam management
- `GET/POST/PUT/DELETE /api/salary-payments` - Salary management

## 🎯 Key Features

### Admin-Only Access
- Single admin account with full system access
- Secure authentication and authorization
- Complete control over all system operations

### Modern UI/UX
- Responsive Material-UI design
- Intuitive navigation and workflows
- Professional color scheme
- Mobile-friendly interface

### Data Management
- CSV import/export functionality
- Bulk operations for efficiency
- Advanced filtering and search
- Real-time data updates

### Reporting & Analytics
- Comprehensive dashboard with statistics
- Performance tracking and trends
- Attendance analytics
- Financial reporting

### Print & Export
- Student card generation
- Employee ID cards
- Marksheet printing
- Report generation
- CSV data export

## 🔒 Security Features
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- Secure file uploads
- Error handling and logging

## 📱 Browser Support
- Chrome (recommended)
- Firefox
- Safari
- Edge

## 🤝 Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License
This project is developed for Al-Farooq Residential School Khuzdar.

## 📞 Support
For technical support or questions, please contact the development team.

---

**Al-Farooq Residential School Khuzdar**  
*Empowering Education Through Technology* 
