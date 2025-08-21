import React, { useState, useEffect } from "react";
import axios from "axios";
import {
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Avatar,
  Box,
  Switch,
  FormControlLabel,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Alert,
  Snackbar,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Tabs,
  Tab,
  
} from "@mui/material";
import {
  School as SchoolIcon,
  Person as PersonIcon,
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Backup as BackupIcon,
  Upload as UploadIcon,
  Save as SaveIcon,
  Edit as EditIcon,
  Visibility as VisibilityIcon,
  VisibilityOff as VisibilityOffIcon,
  ExpandMore as ExpandMoreIcon,
  CheckCircle as CheckCircleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  LocationOn as LocationOnIcon,
  Web as WebIcon,
  Facebook as FacebookIcon,
  Twitter as TwitterIcon,
  Instagram as InstagramIcon,
  LinkedIn as LinkedInIcon,
  YouTube as YouTubeIcon,
  WhatsApp as WhatsAppIcon,
  Telegram as TelegramIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Language as LanguageIcon,
  Palette as PaletteIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
  Refresh as RefreshIcon,
  Download as DownloadIcon,
  UploadFile as UploadFileIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from "@mui/icons-material";

const SCHOOL_NAME = "Al-Farooq Residential School Khuzdar";
const SCHOOL_ADDRESS = "Khuzdar, Balochistan, Pakistan";

export default function Profile() {
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", severity: "success" });
  const [logoDialog, setLogoDialog] = useState(false);
  const [passwordDialog, setPasswordDialog] = useState(false);
  const [backupDialog, setBackupDialog] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // School Information
  const [schoolInfo, setSchoolInfo] = useState({
    name: SCHOOL_NAME,
    address: SCHOOL_ADDRESS,
    phone: "0300-0000000",
    email: "info@alfarooqschool.edu.pk",
    website: "www.alfarooqschool.edu.pk",
    established: "2010",
    principal: "Dr. Muhammad Ali",
    vicePrincipal: "Mrs. Fatima Khan",
    totalStudents: "500",
    totalTeachers: "25",
    totalClasses: "10",
    schoolType: "Residential",
    board: "Balochistan Board",
    medium: "English",
    facilities: ["Library", "Computer Lab", "Science Lab", "Sports Ground", "Cafeteria", "Transport"],
  });

  // Social Media Links
  const [socialMedia, setSocialMedia] = useState({
    facebook: "https://facebook.com/alfarooqschool",
    twitter: "https://twitter.com/alfarooqschool",
    instagram: "https://instagram.com/alfarooqschool",
    linkedin: "https://linkedin.com/company/alfarooqschool",
    youtube: "https://youtube.com/alfarooqschool",
    whatsapp: "0300-0000000",
    telegram: "@alfarooqschool",
  });

  // Admin Profile
  const [adminProfile, setAdminProfile] = useState({
    name: "Admin User",
    email: "admin@alfarooqschool.edu.pk",
    phone: "0300-0000000",
    role: "System Administrator",
    department: "IT",
    joiningDate: "2020-01-01",
    lastLogin: "2025-07-11 21:45:30",
    avatar: "",
  });

  // System Settings
  const [systemSettings, setSystemSettings] = useState({
    theme: "light",
    language: "en",
    timezone: "Asia/Karachi",
    dateFormat: "DD/MM/YYYY",
    timeFormat: "12",
    autoBackup: true,
    emailNotifications: true,
    smsNotifications: false,
    maintenanceMode: false,
    sessionTimeout: 30,
    maxLoginAttempts: 5,
    passwordPolicy: {
      minLength: 8,
      requireUppercase: true,
      requireLowercase: true,
      requireNumbers: true,
      requireSpecialChars: true,
    },
  });

  // Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: false,
    loginNotifications: true,
    passwordExpiry: 90,
    sessionManagement: true,
    ipWhitelist: [],
    allowedDevices: 3,
  });

  // Notification Settings
  const [notificationSettings, setNotificationSettings] = useState({
    email: {
      newStudent: true,
      newEmployee: true,
      attendance: true,
      examResults: true,
      fees: true,
      announcements: true,
    },
    sms: {
      newStudent: false,
      newEmployee: false,
      attendance: false,
      examResults: false,
      fees: true,
      announcements: true,
    },
    push: {
      newStudent: true,
      newEmployee: true,
      attendance: true,
      examResults: true,
      fees: true,
      announcements: true,
    },
  });

  // Form States
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [logo, setLogo] = useState(localStorage.getItem("schoolLogo") || "");

  useEffect(() => {
    // Load saved settings from localStorage
    const savedSettings = localStorage.getItem("systemSettings");
    if (savedSettings) {
      setSystemSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSaveSchoolInfo = () => {
    setSnackbar({ open: true, message: "School information saved successfully!", severity: "success" });
  };

  const handleSaveSocialMedia = () => {
    setSnackbar({ open: true, message: "Social media links updated!", severity: "success" });
  };

  const handleSaveAdminProfile = () => {
    setSnackbar({ open: true, message: "Admin profile updated successfully!", severity: "success" });
  };

  const handleSaveSystemSettings = () => {
    localStorage.setItem("systemSettings", JSON.stringify(systemSettings));
    setSnackbar({ open: true, message: "System settings saved!", severity: "success" });
  };

  const handleSaveSecuritySettings = () => {
    setSnackbar({ open: true, message: "Security settings updated!", severity: "success" });
  };

  const handleSaveNotificationSettings = () => {
    setSnackbar({ open: true, message: "Notification settings saved!", severity: "success" });
  };

  const handleLogoUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Upload file to server first
      const formData = new FormData();
      formData.append('logo', file);
      
      axios.post('http://localhost:5001/api/admin-settings/upload-logo', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })
      .then(res => {
        const logoUrl = res.data.logoUrl;
        setLogo(logoUrl);
        localStorage.setItem("schoolLogo", logoUrl);
        setSnackbar({ open: true, message: "School logo uploaded successfully!", severity: "success" });
        setLogoDialog(false);
      })
      .catch(err => {
        console.error('Error uploading logo:', err);
        setSnackbar({ open: true, message: "Error uploading logo. Please try again.", severity: "error" });
      });
    }
  };

  const handlePasswordChange = () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setSnackbar({ open: true, message: "New passwords do not match!", severity: "error" });
      return;
    }
    if (passwordForm.newPassword.length < systemSettings.passwordPolicy.minLength) {
      setSnackbar({ open: true, message: `Password must be at least ${systemSettings.passwordPolicy.minLength} characters!`, severity: "error" });
      return;
    }
    setSnackbar({ open: true, message: "Password changed successfully!", severity: "success" });
    setPasswordDialog(false);
    setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
  };

  const handleBackup = () => {
    setSnackbar({ open: true, message: "Database backup created successfully!", severity: "success" });
    setBackupDialog(false);
  };

  const handleRestore = () => {
    setSnackbar({ open: true, message: "Database restored successfully!", severity: "success" });
    setBackupDialog(false);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const renderSchoolInfo = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Basic Information"
            avatar={<SchoolIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveSchoolInfo}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="School Name"
                  value={schoolInfo.name}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Address"
                  multiline
                  rows={3}
                  value={schoolInfo.address}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, address: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={schoolInfo.phone}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, phone: e.target.value })}
                  InputProps={{ startAdornment: <PhoneIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={schoolInfo.email}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, email: e.target.value })}
                  InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Website"
                  value={schoolInfo.website}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, website: e.target.value })}
                  InputProps={{ startAdornment: <WebIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Established Year"
                  value={schoolInfo.established}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, established: e.target.value })}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Academic Information"
            avatar={<SchoolIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Principal"
                  value={schoolInfo.principal}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, principal: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Vice Principal"
                  value={schoolInfo.vicePrincipal}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, vicePrincipal: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Total Students"
                  value={schoolInfo.totalStudents}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, totalStudents: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Total Teachers"
                  value={schoolInfo.totalTeachers}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, totalTeachers: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Total Classes"
                  value={schoolInfo.totalClasses}
                  onChange={(e) => setSchoolInfo({ ...schoolInfo, totalClasses: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>School Type</InputLabel>
                  <Select
                    value={schoolInfo.schoolType}
                    onChange={(e) => setSchoolInfo({ ...schoolInfo, schoolType: e.target.value })}
                  >
                    <MenuItem value="Residential">Residential</MenuItem>
                    <MenuItem value="Day">Day</MenuItem>
                    <MenuItem value="Both">Both</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Board</InputLabel>
                  <Select
                    value={schoolInfo.board}
                    onChange={(e) => setSchoolInfo({ ...schoolInfo, board: e.target.value })}
                  >
                    <MenuItem value="Balochistan Board">Balochistan Board</MenuItem>
                    <MenuItem value="Federal Board">Federal Board</MenuItem>
                    <MenuItem value="Cambridge">Cambridge</MenuItem>
                    <MenuItem value="IB">IB</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Medium</InputLabel>
                  <Select
                    value={schoolInfo.medium}
                    onChange={(e) => setSchoolInfo({ ...schoolInfo, medium: e.target.value })}
                  >
                    <MenuItem value="English">English</MenuItem>
                    <MenuItem value="Urdu">Urdu</MenuItem>
                    <MenuItem value="Both">Both</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="School Logo"
            avatar={<UploadIcon color="primary" />}
          />
          <CardContent>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              {logo && (
                <Avatar
                  src={logo}
                  alt="School Logo"
                  sx={{ width: 100, height: 100, border: '2px solid #1976d2' }}
                />
              )}
              <Button
                variant="contained"
                startIcon={<UploadIcon />}
                onClick={() => setLogoDialog(true)}
              >
                {logo ? "Change Logo" : "Upload Logo"}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSocialMedia = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Social Media Links"
            avatar={<WebIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveSocialMedia}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Facebook"
                  value={socialMedia.facebook}
                  onChange={(e) => setSocialMedia({ ...socialMedia, facebook: e.target.value })}
                  InputProps={{ startAdornment: <FacebookIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Twitter"
                  value={socialMedia.twitter}
                  onChange={(e) => setSocialMedia({ ...socialMedia, twitter: e.target.value })}
                  InputProps={{ startAdornment: <TwitterIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Instagram"
                  value={socialMedia.instagram}
                  onChange={(e) => setSocialMedia({ ...socialMedia, instagram: e.target.value })}
                  InputProps={{ startAdornment: <InstagramIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="LinkedIn"
                  value={socialMedia.linkedin}
                  onChange={(e) => setSocialMedia({ ...socialMedia, linkedin: e.target.value })}
                  InputProps={{ startAdornment: <LinkedInIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Additional Platforms"
            avatar={<WebIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="YouTube"
                  value={socialMedia.youtube}
                  onChange={(e) => setSocialMedia({ ...socialMedia, youtube: e.target.value })}
                  InputProps={{ startAdornment: <YouTubeIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="WhatsApp"
                  value={socialMedia.whatsapp}
                  onChange={(e) => setSocialMedia({ ...socialMedia, whatsapp: e.target.value })}
                  InputProps={{ startAdornment: <WhatsAppIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Telegram"
                  value={socialMedia.telegram}
                  onChange={(e) => setSocialMedia({ ...socialMedia, telegram: e.target.value })}
                  InputProps={{ startAdornment: <TelegramIcon sx={{ mr: 1 }} /> }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderAdminProfile = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader
            title="Profile Picture"
            avatar={<PersonIcon color="primary" />}
          />
          <CardContent>
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
              <Avatar
                src={adminProfile.avatar}
                alt={adminProfile.name}
                sx={{ width: 120, height: 120, border: '3px solid #1976d2' }}
              />
              <Button variant="outlined" startIcon={<UploadIcon />}>
                Change Photo
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={8}>
        <Card>
          <CardHeader
            title="Personal Information"
            avatar={<PersonIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveAdminProfile}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Full Name"
                  value={adminProfile.name}
                  onChange={(e) => setAdminProfile({ ...adminProfile, name: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Email"
                  type="email"
                  value={adminProfile.email}
                  onChange={(e) => setAdminProfile({ ...adminProfile, email: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Phone"
                  value={adminProfile.phone}
                  onChange={(e) => setAdminProfile({ ...adminProfile, phone: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Role"
                  value={adminProfile.role}
                  onChange={(e) => setAdminProfile({ ...adminProfile, role: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Department"
                  value={adminProfile.department}
                  onChange={(e) => setAdminProfile({ ...adminProfile, department: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Joining Date"
                  type="date"
                  value={adminProfile.joiningDate}
                  onChange={(e) => setAdminProfile({ ...adminProfile, joiningDate: e.target.value })}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Last Login"
                  value={adminProfile.lastLogin}
                  InputProps={{ readOnly: true }}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="Security"
            avatar={<SecurityIcon color="primary" />}
          />
          <CardContent>
            <Button
              variant="contained"
              color="primary"
              onClick={() => setPasswordDialog(true)}
              startIcon={<SecurityIcon />}
            >
              Change Password
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSystemSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="General Settings"
            avatar={<SettingsIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveSystemSettings}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Theme</InputLabel>
                  <Select
                    value={systemSettings.theme}
                    onChange={(e) => setSystemSettings({ ...systemSettings, theme: e.target.value })}
                  >
                    <MenuItem value="light">Light</MenuItem>
                    <MenuItem value="dark">Dark</MenuItem>
                    <MenuItem value="auto">Auto</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Language</InputLabel>
                  <Select
                    value={systemSettings.language}
                    onChange={(e) => setSystemSettings({ ...systemSettings, language: e.target.value })}
                  >
                    <MenuItem value="en">English</MenuItem>
                    <MenuItem value="ur">Urdu</MenuItem>
                    <MenuItem value="ar">Arabic</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Select
                    value={systemSettings.timezone}
                    onChange={(e) => setSystemSettings({ ...systemSettings, timezone: e.target.value })}
                  >
                    <MenuItem value="Asia/Karachi">Asia/Karachi</MenuItem>
                    <MenuItem value="UTC">UTC</MenuItem>
                    <MenuItem value="America/New_York">America/New_York</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Date Format</InputLabel>
                  <Select
                    value={systemSettings.dateFormat}
                    onChange={(e) => setSystemSettings({ ...systemSettings, dateFormat: e.target.value })}
                  >
                    <MenuItem value="DD/MM/YYYY">DD/MM/YYYY</MenuItem>
                    <MenuItem value="MM/DD/YYYY">MM/DD/YYYY</MenuItem>
                    <MenuItem value="YYYY-MM-DD">YYYY-MM-DD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Time Format</InputLabel>
                  <Select
                    value={systemSettings.timeFormat}
                    onChange={(e) => setSystemSettings({ ...systemSettings, timeFormat: e.target.value })}
                  >
                    <MenuItem value="12">12 Hour</MenuItem>
                    <MenuItem value="24">24 Hour</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Session Timeout (minutes)"
                  type="number"
                  value={systemSettings.sessionTimeout}
                  onChange={(e) => setSystemSettings({ ...systemSettings, sessionTimeout: e.target.value })}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Features & Options"
            avatar={<SettingsIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.autoBackup}
                      onChange={(e) => setSystemSettings({ ...systemSettings, autoBackup: e.target.checked })}
                    />
                  }
                  label="Auto Backup"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.emailNotifications}
                      onChange={(e) => setSystemSettings({ ...systemSettings, emailNotifications: e.target.checked })}
                    />
                  }
                  label="Email Notifications"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.smsNotifications}
                      onChange={(e) => setSystemSettings({ ...systemSettings, smsNotifications: e.target.checked })}
                    />
                  }
                  label="SMS Notifications"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.maintenanceMode}
                      onChange={(e) => setSystemSettings({ ...systemSettings, maintenanceMode: e.target.checked })}
                    />
                  }
                  label="Maintenance Mode"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="Password Policy"
            avatar={<SecurityIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Minimum Length"
                  type="number"
                  value={systemSettings.passwordPolicy.minLength}
                  onChange={(e) => setSystemSettings({
                    ...systemSettings,
                    passwordPolicy: { ...systemSettings.passwordPolicy, minLength: e.target.value }
                  })}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.passwordPolicy.requireUppercase}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        passwordPolicy: { ...systemSettings.passwordPolicy, requireUppercase: e.target.checked }
                      })}
                    />
                  }
                  label="Require Uppercase"
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.passwordPolicy.requireLowercase}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        passwordPolicy: { ...systemSettings.passwordPolicy, requireLowercase: e.target.checked }
                      })}
                    />
                  }
                  label="Require Lowercase"
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={systemSettings.passwordPolicy.requireNumbers}
                      onChange={(e) => setSystemSettings({
                        ...systemSettings,
                        passwordPolicy: { ...systemSettings.passwordPolicy, requireNumbers: e.target.checked }
                      })}
                    />
                  }
                  label="Require Numbers"
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderSecuritySettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Security Features"
            avatar={<SecurityIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveSecuritySettings}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={securitySettings.twoFactorAuth}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, twoFactorAuth: e.target.checked })}
                    />
                  }
                  label="Two-Factor Authentication"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={securitySettings.loginNotifications}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, loginNotifications: e.target.checked })}
                    />
                  }
                  label="Login Notifications"
                />
              </Grid>
              <Grid item xs={12}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={securitySettings.sessionManagement}
                      onChange={(e) => setSecuritySettings({ ...securitySettings, sessionManagement: e.target.checked })}
                    />
                  }
                  label="Session Management"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Password Expiry (days)"
                  type="number"
                  value={securitySettings.passwordExpiry}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, passwordExpiry: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Max Login Attempts"
                  type="number"
                  value={securitySettings.maxLoginAttempts}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, maxLoginAttempts: e.target.value })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Allowed Devices"
                  type="number"
                  value={securitySettings.allowedDevices}
                  onChange={(e) => setSecuritySettings({ ...securitySettings, allowedDevices: e.target.value })}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="IP Whitelist"
            avatar={<SecurityIcon color="primary" />}
          />
          <CardContent>
            <Box sx={{ mb: 2 }}>
              <TextField
                fullWidth
                label="Add IP Address"
                placeholder="192.168.1.1"
                size="small"
              />
            </Box>
            <List>
              {securitySettings.ipWhitelist.map((ip, index) => (
                <ListItem key={index}>
                  <ListItemText primary={ip} />
                  <ListItemSecondaryAction>
                    <IconButton edge="end" aria-label="delete">
                      <DeleteIcon />
                    </IconButton>
                  </ListItemSecondaryAction>
                </ListItem>
              ))}
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderNotificationSettings = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader
            title="Email Notifications"
            avatar={<EmailIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={1}>
              {Object.entries(notificationSettings.email).map(([key, value]) => (
                <Grid item xs={12} key={key}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={value}
                        onChange={(e) => setNotificationSettings({
                          ...notificationSettings,
                          email: { ...notificationSettings.email, [key]: e.target.checked }
                        })}
                      />
                    }
                    label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader
            title="SMS Notifications"
            avatar={<PhoneIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={1}>
              {Object.entries(notificationSettings.sms).map(([key, value]) => (
                <Grid item xs={12} key={key}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={value}
                        onChange={(e) => setNotificationSettings({
                          ...notificationSettings,
                          sms: { ...notificationSettings.sms, [key]: e.target.checked }
                        })}
                      />
                    }
                    label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardHeader
            title="Push Notifications"
            avatar={<NotificationsIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={1}>
              {Object.entries(notificationSettings.push).map(([key, value]) => (
                <Grid item xs={12} key={key}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={value}
                        onChange={(e) => setNotificationSettings({
                          ...notificationSettings,
                          push: { ...notificationSettings.push, [key]: e.target.checked }
                        })}
                      />
                    }
                    label={key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12}>
        <Card>
          <CardHeader
            title="Actions"
            avatar={<NotificationsIcon color="primary" />}
            action={
              <IconButton onClick={handleSaveNotificationSettings}>
                <SaveIcon />
              </IconButton>
            }
          />
          <CardContent>
            <Button variant="contained" color="primary" sx={{ mr: 2 }}>
              Test Email Notifications
            </Button>
            <Button variant="contained" color="secondary" sx={{ mr: 2 }}>
              Test SMS Notifications
            </Button>
            <Button variant="outlined">
              Clear All Notifications
            </Button>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderBackupRestore = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="Database Backup"
            avatar={<BackupIcon color="primary" />}
          />
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Button
                  variant="contained"
                  color="primary"
                  fullWidth
                  startIcon={<DownloadIcon />}
                  onClick={() => setBackupDialog(true)}
                >
                  Create Backup
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<UploadFileIcon />}
                  onClick={() => setBackupDialog(true)}
                >
                  Restore from Backup
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={6}>
        <Card>
          <CardHeader
            title="System Information"
            avatar={<InfoIcon color="primary" />}
          />
          <CardContent>
            <List>
              <ListItem>
                <ListItemText
                  primary="Database Version"
                  secondary="PostgreSQL 14.0"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Last Backup"
                  secondary="2025-07-11 21:30:00"
                />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="System Status"
                  secondary="Healthy"
                />
                <Chip label="Healthy" color="success" size="small" />
              </ListItem>
              <ListItem>
                <ListItemText
                  primary="Storage Used"
                  secondary="2.5 GB / 10 GB"
                />
              </ListItem>
            </List>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  return (
    <>
      <Typography variant="h4" sx={{ mb: 3, color: "#1976d2", fontWeight: "bold" }}>
        System Profile & Settings
      </Typography>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="profile tabs">
          <Tab label="School Info" icon={<SchoolIcon />} iconPosition="start" />
          <Tab label="Social Media" icon={<WebIcon />} iconPosition="start" />
          <Tab label="Admin Profile" icon={<PersonIcon />} iconPosition="start" />
          <Tab label="System Settings" icon={<SettingsIcon />} iconPosition="start" />
          <Tab label="Security" icon={<SecurityIcon />} iconPosition="start" />
          <Tab label="Notifications" icon={<NotificationsIcon />} iconPosition="start" />
          <Tab label="Backup & Restore" icon={<BackupIcon />} iconPosition="start" />
        </Tabs>
      </Box>

      {activeTab === 0 && renderSchoolInfo()}
      {activeTab === 1 && renderSocialMedia()}
      {activeTab === 2 && renderAdminProfile()}
      {activeTab === 3 && renderSystemSettings()}
      {activeTab === 4 && renderSecuritySettings()}
      {activeTab === 5 && renderNotificationSettings()}
      {activeTab === 6 && renderBackupRestore()}

      {/* Logo Upload Dialog */}
      <Dialog 
        open={logoDialog} 
        onClose={() => setLogoDialog(false)} 
        maxWidth="sm" 
        fullWidth
        aria-labelledby="logo-upload-dialog-title"
        aria-describedby="logo-upload-dialog-description"
      >
        <DialogTitle id="logo-upload-dialog-title">Upload School Logo</DialogTitle>
        <DialogContent id="logo-upload-dialog-description">
          <Box sx={{ p: 2, textAlign: 'center' }}>
            <input
              accept="image/*"
              style={{ display: 'none' }}
              id="logo-upload-input"
              type="file"
              onChange={handleLogoUpload}
              aria-label="Choose logo file"
            />
            <Button 
              variant="contained" 
              component="label" 
              htmlFor="logo-upload-input"
              startIcon={<UploadIcon />}
              sx={{ mb: 2 }}
            >
              Choose Logo File
            </Button>
            <Typography variant="body2" color="text.secondary">
              Supported formats: JPG, PNG, GIF, WebP (Max size: 5MB)
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setLogoDialog(false)}>Cancel</Button>
        </DialogActions>
      </Dialog>

      {/* Password Change Dialog */}
      <Dialog 
        open={passwordDialog} 
        onClose={() => setPasswordDialog(false)} 
        maxWidth="sm" 
        fullWidth
        aria-labelledby="password-dialog-title"
        aria-describedby="password-dialog-description"
      >
        <DialogTitle id="password-dialog-title">Change Password</DialogTitle>
        <DialogContent id="password-dialog-description">
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Current Password"
                type={showPassword ? "text" : "password"}
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => setShowPassword(!showPassword)}>
                      {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="New Password"
                type={showNewPassword ? "text" : "password"}
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => setShowNewPassword(!showNewPassword)}>
                      {showNewPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  ),
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Confirm New Password"
                type={showConfirmPassword ? "text" : "password"}
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                InputProps={{
                  endAdornment: (
                    <IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                    </IconButton>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPasswordDialog(false)}>Cancel</Button>
          <Button onClick={handlePasswordChange} variant="contained">Change Password</Button>
        </DialogActions>
      </Dialog>

      {/* Backup/Restore Dialog */}
      <Dialog 
        open={backupDialog} 
        onClose={() => setBackupDialog(false)} 
        maxWidth="sm" 
        fullWidth
        aria-labelledby="backup-dialog-title"
        aria-describedby="backup-dialog-description"
      >
        <DialogTitle id="backup-dialog-title">Database Backup & Restore</DialogTitle>
        <DialogContent id="backup-dialog-description">
          <Grid container spacing={2} sx={{ mt: 1 }}>
            <Grid item xs={12}>
              <Button
                variant="contained"
                color="primary"
                fullWidth
                startIcon={<DownloadIcon />}
                onClick={handleBackup}
              >
                Create Backup
              </Button>
            </Grid>
            <Grid item xs={12}>
              <Button
                variant="outlined"
                fullWidth
                startIcon={<UploadFileIcon />}
                onClick={handleRestore}
              >
                Restore from Backup
              </Button>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setBackupDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
} 