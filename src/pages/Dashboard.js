import React, { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  IconButton,
  Chip,
  Avatar,
  LinearProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Alert,
  Badge,
  Tooltip,
  Paper,
  Stack,
  useTheme,
  useMediaQuery,
} from "@mui/material";
import {
  People as PeopleIcon,
  School as SchoolIcon,
  Class as ClassIcon,
  Book as BookIcon,
  Event as EventIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  Notifications as NotificationsIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  AttachMoney as MoneyIcon,
  Assessment as AssessmentIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Schedule as ScheduleIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  MoreVert as MoreVertIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  BarChart as BarChartIcon,
  PieChart as PieChartIcon,
  Timeline as TimelineIcon,
  Dashboard as DashboardIcon,
  Group as GroupIcon,
  PersonAdd as PersonAddIcon,
  Assignment as AssignmentIcon,
  Payment as PaymentIcon,
  Report as ReportIcon,
  Speed as SpeedIcon,
  Security as SecurityIcon,
  Storage as StorageIcon,
  Email as EmailIcon,
  AccessTime as AccessTimeIcon,
  Star as StarIcon,
  EmojiEvents as TrophyIcon,
  School as EducationIcon,
} from "@mui/icons-material";
import axios from "axios";

// Custom components for better organization
const StatCard = ({ title, value, subtitle, icon, color, trend, onClick, loading = false }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <Card
      sx={{
        height: '100%',
        background: `linear-gradient(135deg, ${color}15 0%, ${color}05 100%)`,
        border: `1px solid ${color}20`,
        transition: 'all 0.3s ease',
        cursor: onClick ? 'pointer' : 'default',
        transform: isHovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: isHovered ? `0 8px 25px ${color}30` : '0 2px 10px rgba(0,0,0,0.1)',
        '&:hover': {
          boxShadow: onClick ? `0 8px 25px ${color}30` : '0 2px 10px rgba(0,0,0,0.1)',
        }
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              {title}
            </Typography>
            <Typography variant="h4" component="div" sx={{ fontWeight: 'bold', color: color }}>
              {loading ? (
                <LinearProgress sx={{ width: 60, height: 8, borderRadius: 4 }} />
              ) : (
                value
              )}
            </Typography>
            {subtitle && (
              <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                {subtitle}
              </Typography>
            )}
          </Box>
          <Avatar
            sx={{
              bgcolor: `${color}20`,
              color: color,
              width: 56,
              height: 56,
            }}
          >
            {icon}
          </Avatar>
        </Box>
        
        {trend && (
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 2 }}>
            {trend > 0 ? (
              <TrendingUpIcon sx={{ color: '#4caf50', fontSize: 16, mr: 0.5 }} />
            ) : (
              <TrendingDownIcon sx={{ color: '#f44336', fontSize: 16, mr: 0.5 }} />
            )}
            <Typography
              variant="body2"
              sx={{
                color: trend > 0 ? '#4caf50' : '#f44336',
                fontWeight: 'medium',
              }}
            >
              {Math.abs(trend)}% from last month
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
};

const QuickActionCard = ({ title, description, icon, color, onClick, disabled = false }) => {
  return (
    <Card
      sx={{
        height: '100%',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'all 0.3s ease',
        opacity: disabled ? 0.6 : 1,
        '&:hover': {
          transform: disabled ? 'none' : 'translateY(-2px)',
          boxShadow: disabled ? 'none' : '0 4px 20px rgba(0,0,0,0.15)',
        }
      }}
      onClick={disabled ? undefined : onClick}
    >
      <CardContent sx={{ p: 3, textAlign: 'center' }}>
        <Avatar
          sx={{
            bgcolor: `${color}20`,
            color: color,
            width: 48,
            height: 48,
            mx: 'auto',
            mb: 2,
          }}
        >
          {icon}
        </Avatar>
        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'medium' }}>
          {title}
        </Typography>
        <Typography variant="body2" color="textSecondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );
};

const RecentActivityItem = ({ activity }) => {
  const getActivityIcon = (type) => {
    switch (type) {
      case 'student_added': return <PersonAddIcon />;
      case 'attendance_marked': return <EventIcon />;
      case 'exam_created': return <AssignmentIcon />;
      case 'fee_paid': return <PaymentIcon />;
      case 'employee_added': return <GroupIcon />;
      default: return <InfoIcon />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'student_added': return '#4caf50';
      case 'attendance_marked': return '#2196f3';
      case 'exam_created': return '#ff9800';
      case 'fee_paid': return '#9c27b0';
      case 'employee_added': return '#607d8b';
      default: return '#757575';
    }
  };

  return (
    <ListItem sx={{ px: 0, py: 1 }}>
      <ListItemAvatar>
        <Avatar sx={{ bgcolor: `${getActivityColor(activity.type)}20`, color: getActivityColor(activity.type) }}>
          {getActivityIcon(activity.type)}
        </Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={activity.title}
        secondary={
          <Box>
            <Typography variant="body2" color="textSecondary">
              {activity.description}
            </Typography>
            <Typography variant="caption" color="textSecondary">
              {new Date(activity.timestamp).toLocaleString()}
            </Typography>
          </Box>
        }
      />
    </ListItem>
  );
};

const AttendanceChart = ({ data }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <EventIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
          <Typography variant="h6" sx={{ fontWeight: 'medium' }}>
            Attendance Overview
          </Typography>
        </Box>
        <Box sx={{ mt: 3 }}>
          {data.map((item, index) => (
            <Box key={index} sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2">{item.class}</Typography>
                <Typography variant="body2" sx={{ fontWeight: 'medium' }}>
                  {item.percentage}%
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={item.percentage}
                sx={{
                  height: 8,
                  borderRadius: 4,
                  bgcolor: `${theme.palette.primary.main}20`,
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 4,
                    background: `linear-gradient(90deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  }
                }}
              />
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

const PerformanceChart = ({ data }) => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <TrophyIcon sx={{ mr: 1, color: '#ffd700' }} />
          <Typography variant="h6" sx={{ fontWeight: 'medium' }}>
            Top Performing Students
          </Typography>
        </Box>
        <List sx={{ mt: 2 }}>
          {data.map((student, index) => (
            <ListItem key={index} sx={{ px: 0, py: 1 }}>
              <ListItemAvatar>
                <Avatar sx={{ 
                  bgcolor: index < 3 ? '#ffd700' : '#e0e0e0', 
                  color: index < 3 ? '#000' : '#666',
                  fontSize: '0.875rem',
                  fontWeight: 'bold'
                }}>
                  {index + 1}
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={student.name}
                secondary={`${student.class} - ${student.subject}`}
              />
              <Chip
                label={`${student.score}%`}
                color={student.score >= 90 ? 'success' : student.score >= 80 ? 'warning' : 'default'}
                size="small"
                icon={student.score >= 90 ? <StarIcon /> : undefined}
              />
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
};

const SystemStatusCard = () => {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <SecurityIcon sx={{ mr: 1, color: '#4caf50' }} />
          <Typography variant="h6" sx={{ fontWeight: 'medium' }}>
            System Status
          </Typography>
        </Box>
        <Stack spacing={2} sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <StorageIcon sx={{ mr: 1, fontSize: 20, color: '#2196f3' }} />
              <Typography variant="body2">Database</Typography>
            </Box>
            <Chip label="Online" color="success" size="small" />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <SpeedIcon sx={{ mr: 1, fontSize: 20, color: '#4caf50' }} />
              <Typography variant="body2">Backend API</Typography>
            </Box>
            <Chip label="Online" color="success" size="small" />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <StorageIcon sx={{ mr: 1, fontSize: 20, color: '#ff9800' }} />
              <Typography variant="body2">File Storage</Typography>
            </Box>
            <Chip label="Online" color="success" size="small" />
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <EmailIcon sx={{ mr: 1, fontSize: 20, color: '#9c27b0' }} />
              <Typography variant="body2">Email Service</Typography>
            </Box>
            <Chip label="Offline" color="error" size="small" />
          </Box>
        </Stack>
        
        <Divider sx={{ my: 2 }} />
        
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            <AccessTimeIcon sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
            <Typography variant="body2" color="textSecondary">
              Last Updated: {new Date().toLocaleString()}
            </Typography>
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

export default function Dashboard() {
  const theme = useTheme();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEmployees: 0,
    totalClasses: 0,
    totalSubjects: 0,
    attendanceRate: 0,
    feeCollectionRate: 0,
    averagePerformance: 0,
    pendingTasks: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [attendanceData, setAttendanceData] = useState([]);
  const [topStudents, setTopStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Simulate API call for demo
    setTimeout(() => {
      setStats({
        totalStudents: 520,
        totalEmployees: 45,
        totalClasses: 18,
        totalSubjects: 32,
        attendanceRate: 96,
        feeCollectionRate: 92,
        averagePerformance: 87,
        pendingTasks: 3,
      });
      setAttendanceData([
        { class: 'Class 1', percentage: 98 },
        { class: 'Class 2', percentage: 95 },
        { class: 'Class 3', percentage: 92 },
        { class: 'Class 4', percentage: 89 },
        { class: 'Class 5', percentage: 96 },
      ]);
      setTopStudents([
        { name: 'Ahmed Khan', class: 'Class 5', subject: 'Mathematics', score: 98 },
        { name: 'Fatima Ali', class: 'Class 4', subject: 'Science', score: 95 },
        { name: 'Hassan Raza', class: 'Class 3', subject: 'English', score: 92 },
        { name: 'Ayesha Malik', class: 'Class 5', subject: 'Computer', score: 90 },
        { name: 'Usman Ali', class: 'Class 4', subject: 'Urdu', score: 88 },
      ]);
      setRecentActivities([
        { type: 'student_added', title: 'New Student Registered', description: 'Ahmed Khan has been added to Class 4-B', timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString() },
        { type: 'attendance_marked', title: 'Attendance Marked', description: 'Attendance marked for Class 5-A (95% present)', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString() },
        { type: 'exam_created', title: 'New Exam Created', description: 'Mid-term exam scheduled for Mathematics', timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString() },
        { type: 'fee_paid', title: 'Fee Payment Received', description: 'Monthly fee paid by Fatima Ali', timestamp: new Date(Date.now() - 1000 * 60 * 180).toISOString() },
        { type: 'employee_added', title: 'New Employee Added', description: 'Teacher Sara Khan joined the staff', timestamp: new Date(Date.now() - 1000 * 60 * 240).toISOString() },
      ]);
      setLoading(false);
    }, 800);
  }, []);
  
  // Chart data
  // Remove the above chart data

  return (
    <Box sx={{ p: { xs: 1, md: 3 }, background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)', minHeight: '100vh' }}>
      {/* Hero Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)', color: '#fff', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6">Total Students</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.totalStudents}</Typography>
              <Typography variant="body2">Enrolled students</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #388e3c 0%, #81c784 100%)', color: '#fff', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6">Total Employees</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.totalEmployees}</Typography>
              <Typography variant="body2">Staff members</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #f57c00 0%, #ffb74d 100%)', color: '#fff', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6">Attendance Rate</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.attendanceRate}%</Typography>
              <Typography variant="body2">This month</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(135deg, #7b1fa2 0%, #ba68c8 100%)', color: '#fff', boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6">Fee Collection</Typography>
              <Typography variant="h3" sx={{ fontWeight: 'bold' }}>{stats.feeCollectionRate}%</Typography>
              <Typography variant="body2">Collection rate</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Quick Actions */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <QuickActionCard
            title="Add Student"
            description="Register a new student quickly."
            icon={<PersonAddIcon />}
            color="#1976d2"
            onClick={() => alert('Add Student clicked!')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <QuickActionCard
            title="Mark Attendance"
            description="Go to attendance marking."
            icon={<EventIcon />}
            color="#388e3c"
            onClick={() => alert('Mark Attendance clicked!')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <QuickActionCard
            title="Generate Report"
            description="Create and download reports."
            icon={<AssessmentIcon />}
            color="#f57c00"
            onClick={() => alert('Generate Report clicked!')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <QuickActionCard
            title="Settings"
            description="Manage system settings."
            icon={<SettingsIcon />}
            color="#7b1fa2"
            onClick={() => alert('Settings clicked!')}
          />
        </Grid>
      </Grid>

      {/* Charts and Top Students */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#1976d2', fontWeight: 'bold' }}>Attendance Overview</Typography>
              {/* <Bar data={barData} options={{
                responsive: true,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, max: 100 } },
              }} /> */}
            </CardContent>
          </Card>
          <Card sx={{ boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#7b1fa2', fontWeight: 'bold' }}>Attendance Distribution</Typography>
              {/* <Pie data={pieData} options={{ responsive: true, plugins: { legend: { position: 'bottom' } } }} /> */}
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} md={4}>
          <Card sx={{ mb: 3, boxShadow: 3 }}>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#388e3c', fontWeight: 'bold' }}>Top Performing Students</Typography>
              <List>
                {topStudents.map((student, idx) => (
                  <ListItem key={idx}>
                    <Avatar sx={{ bgcolor: idx < 3 ? '#ffd700' : '#e0e0e0', color: idx < 3 ? '#000' : '#666', mr: 2 }}>{idx + 1}</Avatar>
                    <ListItemText
                      primary={student.name}
                      secondary={`${student.class} - ${student.subject}`}
                    />
                    <Chip label={`${student.score}%`} color={student.score >= 90 ? 'success' : student.score >= 80 ? 'warning' : 'default'} size="small" />
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
          <Card sx={{ boxShadow: 3 }}>
                <CardContent>
              <Typography variant="h6" sx={{ mb: 2, color: '#f57c00', fontWeight: 'bold' }}>Recent Activity</Typography>
              <List>
                {recentActivities.map((activity, idx) => (
                  <ListItem key={idx}>
                    <Avatar sx={{ bgcolor: '#1976d2', color: '#fff', mr: 2 }}>{activity.title[0]}</Avatar>
                    <ListItemText
                      primary={activity.title}
                      secondary={activity.description}
                    />
                    <Typography variant="caption" color="textSecondary">
                      {new Date(activity.timestamp).toLocaleTimeString()}
                      </Typography>
                  </ListItem>
                    ))}
                  </List>
                </CardContent>
              </Card>
        </Grid>
      </Grid>
    </Box>
  );
} 