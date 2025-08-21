import React, { useState, forwardRef } from 'react';
import { Box, Typography, Avatar, Divider, Chip } from '@mui/material';
import QRCode from 'react-qr-code';
import SchoolIcon from '@mui/icons-material/School';
import PersonIcon from '@mui/icons-material/Person';
import BadgeIcon from '@mui/icons-material/Badge';
import PhoneIcon from '@mui/icons-material/Phone';
import StarIcon from '@mui/icons-material/Star';

const SCHOOL_NAME = "Al-Farooq Residential School";
const SCHOOL_LOCATION = "Khuzdar, Balochistan";
const SCHOOL_CONTACT = "0300-0000000";

const cardStyle = {
  width: 320,
  height: 480,
  borderRadius: 0, // Remove rounded corners - make it square
  boxShadow: '0 12px 40px rgba(0,0,0,0.2)',
  background: '#fff',
  color: '#2c3e50',
  display: 'flex',
  flexDirection: 'column',
  overflow: 'hidden',
  position: 'relative',
  border: 'none',
  fontFamily: 'Roboto, Arial, sans-serif',
};

const frontStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  height: '100%',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
};

const backStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: 1,
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
  height: '100%',
};

const StudentCard = forwardRef(({ student, logo, side = 'front' }, ref) => {
  if (!student) return null;
  
  const qrValue = JSON.stringify({
    id: student.registrationNo,
    name: student.name,
    class: student.class,
    section: student.section,
  });

  return (
    <Box ref={ref} sx={cardStyle} data-testid="student-card">
      {side === 'front' ? (
    <Box sx={frontStyle}>
          {/* Modern Header with Gradient */}
          <Box sx={{
            background: 'linear-gradient(90deg, rgba(255,255,255,0.25) 0%, rgba(255,255,255,0.15) 100%)',
            p: 1,
            textAlign: 'center',
            borderBottom: '1px solid rgba(255,255,255,0.4)',
            backdropFilter: 'blur(10px)',
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 0.5 }}>
              <StarIcon sx={{ color: '#FFD700', fontSize: 14, mr: 0.5, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
              <Typography variant="body2" sx={{ 
                fontWeight: 'bold', 
                color: '#fff', 
                letterSpacing: 0.5,
                textShadow: '0 1px 3px rgba(0,0,0,0.5)',
                fontSize: '0.8rem'
              }}>
                {SCHOOL_NAME}
              </Typography>
              <StarIcon sx={{ color: '#FFD700', fontSize: 14, ml: 0.5, filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }} />
            </Box>
            <Typography variant="caption" sx={{ 
              color: 'rgba(255,255,255,0.9)', 
              fontWeight: 500,
              letterSpacing: 0.3,
              fontSize: '0.65rem',
              textShadow: '0 1px 2px rgba(0,0,0,0.3)'
            }}>
              {SCHOOL_LOCATION}
            </Typography>
          </Box>

          {/* Student Photo Section with Modern Design */}
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 1.5,
            background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
            position: 'relative',
          }}>
            <Box sx={{
              position: 'relative',
              mb: 1,
            }}>
              <Avatar 
                src={student.photo} 
                alt={student.name} 
                sx={{ 
                  width: 50, 
                  height: 50, 
                  border: '2px solid #fff',
                  boxShadow: '0 3px 8px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,215,0,0.3)',
                  filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.2))'
                }} 
              />
              <Box sx={{
                position: 'absolute',
                top: -2,
                right: -2,
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)',
                borderRadius: '50%',
                width: 18,
                height: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #fff',
                boxShadow: '0 1px 3px rgba(0,0,0,0.2)'
              }}>
                <SchoolIcon sx={{ fontSize: 10, color: '#fff' }} />
              </Box>
            </Box>
            <Chip 
              label="STUDENT ID" 
              color="primary" 
              variant="filled"
              size="small"
              sx={{ 
                background: 'linear-gradient(45deg, #FF6B6B, #4ECDC4)', 
                color: '#fff',
                fontWeight: 'bold',
                letterSpacing: 0.3,
                fontSize: '0.6rem',
                height: 20,
                boxShadow: '0 1px 4px rgba(0,0,0,0.15)',
                '&:hover': {
                  background: 'linear-gradient(45deg, #FF5252, #26A69A)',
                }
              }} 
            />
          </Box>

          {/* Student Details with Modern Cards */}
          <Box sx={{ flex: 1, p: 1.5, background: '#fff' }}>
            <Box sx={{ mb: 1 }}>
              <Typography variant="body1" sx={{ 
                fontWeight: 'bold', 
                background: 'linear-gradient(45deg, #667eea, #764ba2)',
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                mb: 0.5,
                textAlign: 'center',
                fontSize: '0.9rem'
              }}>
                {student.name}
              </Typography>
              <Divider sx={{ 
                mb: 1,
                background: 'linear-gradient(90deg, transparent, #667eea, transparent)',
                height: 1
              }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: 'linear-gradient(90deg, rgba(102,126,234,0.1) 0%, transparent 100%)',
                p: 0.5,
                borderRadius: 0.5,
                border: '1px solid rgba(102,126,234,0.2)'
              }}>
                <BadgeIcon sx={{ color: '#667eea', mr: 0.5, fontSize: 12 }} />
                <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.65rem' }}>
                  ID: <span style={{ color: '#667eea', fontWeight: 'bold' }}>{student.registrationNo}</span>
                </Typography>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: 'linear-gradient(90deg, rgba(118,75,162,0.1) 0%, transparent 100%)',
                p: 0.5,
                borderRadius: 0.5,
                border: '1px solid rgba(118,75,162,0.2)'
              }}>
                <SchoolIcon sx={{ color: '#764ba2', mr: 0.5, fontSize: 12 }} />
                <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.65rem' }}>
                  Class: <span style={{ color: '#764ba2', fontWeight: 'bold' }}>{student.class} - {student.section}</span>
                </Typography>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: 'linear-gradient(90deg, rgba(255,107,107,0.1) 0%, transparent 100%)',
                p: 0.5,
                borderRadius: 0.5,
                border: '1px solid rgba(255,107,107,0.2)'
              }}>
                <PersonIcon sx={{ color: '#FF6B6B', mr: 0.5, fontSize: 12 }} />
                <Typography variant="caption" sx={{ 
                  fontWeight: 500, 
                  fontSize: '0.65rem',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  Father: <span style={{ color: '#FF6B6B', fontWeight: 'bold' }}>{student.fatherName}</span>
                </Typography>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: 'linear-gradient(90deg, rgba(78,205,196,0.1) 0%, transparent 100%)',
                p: 0.5,
                borderRadius: 0.5,
                border: '1px solid rgba(78,205,196,0.2)'
              }}>
                <PhoneIcon sx={{ color: '#4ECDC4', mr: 0.5, fontSize: 12 }} />
                <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.65rem' }}>
                  DOB: <span style={{ color: '#4ECDC4', fontWeight: 'bold' }}>{student.dob ? new Date(student.dob).toLocaleDateString() : 'N/A'}</span>
                </Typography>
              </Box>
              
              <Box sx={{ 
                display: 'flex', 
                alignItems: 'center',
                background: 'linear-gradient(90deg, rgba(255,193,7,0.1) 0%, transparent 100%)',
                p: 0.5,
                borderRadius: 0.5,
                border: '1px solid rgba(255,193,7,0.2)'
              }}>
                <BadgeIcon sx={{ color: '#FFC107', mr: 0.5, fontSize: 12 }} />
                <Typography variant="caption" sx={{ fontWeight: 500, fontSize: '0.65rem' }}>
                  CNIC: <span style={{ color: '#FFC107', fontWeight: 'bold' }}>{student.cnic}</span>
                </Typography>
      </Box>
      </Box>
    </Box>

          {/* Modern QR Code Section */}
      <Box sx={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            p: 1,
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
            borderTop: '1px solid rgba(255,255,255,0.3)',
          }}>
            <Box sx={{ textAlign: 'center' }}>
              <Box sx={{
                background: '#fff',
                borderRadius: 1,
                p: 0.5,
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
                display: 'inline-block'
              }}>
                <QRCode 
                  value={qrValue} 
                  size={35} 
                  style={{ 
                    background: '#fff', 
                    padding: 2, 
                    borderRadius: 2,
                  }} 
                />
              </Box>
              <Typography variant="caption" sx={{ 
                display: 'block', 
                mt: 0.5, 
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.55rem',
                textShadow: '0 1px 2px rgba(0,0,0,0.3)'
              }}>
                Scan for details
              </Typography>
            </Box>
          </Box>
        </Box>
      ) : (
        <Box sx={backStyle}>
          {/* Clean Back Side Layout */}
          <Box sx={{ width: '100%', textAlign: 'center', p: 1 }}>
            {/* School Header */}
            <Box sx={{ 
              background: 'rgba(255,255,255,0.15)',
              backdropFilter: 'blur(10px)',
              color: '#fff',
              p: 1.5,
              borderRadius: 2,
              mb: 2,
              border: '1px solid rgba(255,255,255,0.3)',
              boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
            }}>
              <SchoolIcon sx={{ fontSize: 24, mb: 1, filter: 'drop-shadow(0 1px 3px rgba(0,0,0,0.3))' }} />
              <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 0.5, fontSize: '0.8rem', display: 'block' }}>
                {SCHOOL_NAME}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.9, fontSize: '0.65rem' }}>
                {SCHOOL_LOCATION}
              </Typography>
            </Box>
            
            {/* Contact Information */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" sx={{ color: '#fff', fontWeight: 'bold', mb: 1, fontSize: '0.75rem', textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}>
                Contact Information
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', mb: 0.5, fontSize: '0.65rem', display: 'block' }}>
                Phone: {SCHOOL_CONTACT}
              </Typography>
              <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.65rem' }}>
                Email: info@alfarooq.edu.pk
              </Typography>
            </Box>
          </Box>

          <Divider sx={{ width: '100%', mb: 2, borderColor: 'rgba(255,255,255,0.3)' }} />

          {/* Important Notice */}
          <Box sx={{ 
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: 2,
            p: 1.5,
            mb: 2,
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <Typography variant="caption" sx={{ 
              color: '#fff',
              fontSize: '0.6rem',
              lineHeight: 1.4,
              display: 'block',
              textAlign: 'center',
              textShadow: '0 1px 2px rgba(0,0,0,0.3)'
            }}>
              <strong>IMPORTANT:</strong> This card is the property of the school and must be returned if requested.
            </Typography>
          </Box>

          {/* QR Code */}
          <Box sx={{ 
            background: 'rgba(255,255,255,0.15)',
            backdropFilter: 'blur(10px)',
            border: '1px solid rgba(255,255,255,0.3)',
            borderRadius: 2,
            p: 1.5,
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <Box sx={{
              background: '#fff',
              borderRadius: 1.5,
              p: 1,
              boxShadow: '0 3px 8px rgba(0,0,0,0.1)',
              display: 'inline-block'
            }}>
              <QRCode 
                value={qrValue} 
                size={45} 
                style={{ 
                  background: '#fff', 
                  padding: 4, 
                  borderRadius: 4,
                }} 
              />
            </Box>
            <Typography variant="caption" sx={{ 
              display: 'block', 
              mt: 1, 
              color: '#fff',
              fontWeight: 600,
              fontSize: '0.6rem',
              textShadow: '0 1px 2px rgba(0,0,0,0.3)'
            }}>
              Scan for details
        </Typography>
      </Box>
        </Box>
      )}
    </Box>
  );
});

export default StudentCard; 

export function StudentCardWithToggle({ student, logo }) {
  const [side, setSide] = useState('front');
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <StudentCard student={student} logo={logo} side={side} />
      <Box sx={{ mt: 1 }}>
        <button
          style={{
            padding: '6px 16px',
            borderRadius: 6,
            border: 'none',
            background: side === 'front' ? '#667eea' : '#764ba2',
            color: '#fff',
            fontWeight: 'bold',
            cursor: 'pointer',
            boxShadow: '0 2px 8px rgba(102,126,234,0.2)',
            marginRight: 8,
            fontSize: 14
          }}
          onClick={() => setSide(side === 'front' ? 'back' : 'front')}
        >
          {side === 'front' ? 'Show Back' : 'Show Front'}
        </button>
      </Box>
    </Box>
  );
} 