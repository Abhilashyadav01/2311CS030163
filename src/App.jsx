import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Card, CardContent, Chip, 
  Tabs, Tab, TextField, MenuItem, Button, Pagination, Grid, Alert,
  Dialog, DialogTitle, DialogContent, DialogActions, Zoom
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import EventIcon from '@mui/icons-material/Event';
import AssignmentTurnedInIcon from '@mui/icons-material/AssignmentTurnedIn';
import SchoolIcon from '@mui/icons-material/School';
import VisibilityIcon from '@mui/icons-material/Visibility';

const logAction = (actionType, details) => {
  const logPayload = {
    timestamp: new Date().toISOString(),
    action: actionType,
    details: details
  };
  console.info("LOGGING_MIDDLEWARE_CAPTURE:", JSON.stringify(logPayload));
};

const MOCK_FALLBACK_DATA = [
  { id: "101", type: "Event", message: "Annual Tech Fest 'Kriti 2026' registration begins this week. Check the portal for team registration variants.", timestamp: "2026-07-01 09:30 AM" },
  { id: "102", type: "Result", message: "B.Tech Data Science Phase-1 midterm results have been updated on the evaluation dashboard.", timestamp: "2026-07-01 10:15 AM" },
  { id: "103", type: "Placement", message: "Trilogy Innovations selection drive results are out. Shortlisted profiles check your emails.", timestamp: "2026-06-30 04:00 PM" },
  { id: "104", type: "Event", message: "Guest lecture on Deep Learning architectures scheduled tomorrow at the main seminar hall.", timestamp: "2026-06-30 02:00 PM" },
  { id: "105", type: "General", message: "Campus library timings extended up to 9:00 PM for the upcoming final assessments.", timestamp: "2026-06-30 11:00 AM" },
  { id: "106", type: "Placement", message: "AWS Data Engineering certification tracking documents must be uploaded by Friday evening.", timestamp: "2026-06-29 03:20 PM" }
];

function App() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingFallback, setUsingFallback] = useState(false);
  
  const [selectedTab, setSelectedTab] = useState('All'); 
  const [limit, setLimit] = useState(6);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [activeNotification, setActiveNotification] = useState(null);

  const [viewedIds, setViewedIds] = useState(() => {
    const saved = localStorage.getItem('viewed_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  const AUTH_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJNYXBDbGFpbXMiOnsiYXVkIjoiaHR0cDovLzIwLjI0NC41Ni4xNDQvZXZhbHVhdGlvbi1zZXJ2aWNlIiwiZW1haWwiOiIyMzExY3MwMzAxNjNAbWFsbGFyZWRkeXVuaXZlcnNpdHkuYWMuaW4iLCJleHAiOjE3ODI4ODU2MjgsImlhdCI6MTc4Mjg4NDcyOCwiaXNzIjoiQWZmb3JkIE1lZGljYWwgVGVjaG5vbG9naWVzIFByaXZhdGUgTGltaXRlZCIsImp0aSI6IjU3NzE3N2FmLTg4NmYtNDg0MC05NDE5LWE3ZDFkMGQyNWE4MiIsImxvY2FsZSI6ImVuLUlOIiwibmFtZSI6ImdvZGEgYWJoaWxhc2ggeWFkYXYiLCJzdWIiOiI4NGM3MzFmZS1jODg2LTRkOGYtYjg5NS1jYjRmZjI1YTkwYzYifSwiZW1haWwiOiIyMzExY3MwMzAxNjNAbWFsbGFyZWRkeXVuaXZlcnNpdHkuYWMuaW4iLCJuYW1lIjoiZ29kYSBhYmhpbGFzaCB5YWRhdiIsInJvbGxObyI6IjIzMTFjcsAzMDE2MyIsImFjY2Vzc0NvZGUiOiJ4cFFkZGQiLCJjbGllbnRJRCI6Ijg0YzczMWZmLWN4ODYtNGQ4Zi1iODk1LWNiNGZmMjVhOTBjNiIsImNsaWVudFNlY3JldCI6IkZuZlprVVVaYUptdkpoQWYifQ.LNv_U8NcRRq0pXiRGnstNf8o7vlzbWNBOCMWUudyGHo";

  useEffect(() => {
    fetchNotifications();
  }, [selectedTab, page, limit]);

  const fetchNotifications = async () => {
    setLoading(true);
    setError(null);
    setUsingFallback(false);
    
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
      let url = `/evaluation-api/evaluation-service/notifications?page=${page}&limit=${limit}`;
      if (selectedTab !== 'All') {
        url += `&notification_type=${selectedTab}`;
      }

      logAction("FETCH_NOTIFICATIONS_START", { url });

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Authorization': `Bearer ${AUTH_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Server Response Error: ${response.status}`);
      }

      const data = await response.json();
      let fetchedList = Array.isArray(data) ? data : (data.notifications || data.data || []);
      
      setNotifications(fetchedList);
      logAction("FETCH_NOTIFICATIONS_SUCCESS", { count: fetchedList.length });
    } catch (err) {
      clearTimeout(timeoutId);
      console.warn("Using fallback stream payload alignment...", err.message);
      
      let localList = MOCK_FALLBACK_DATA;
      if (selectedTab !== 'All') {
        localList = MOCK_FALLBACK_DATA.filter(item => item.type === selectedTab);
      }
      
      setNotifications(localList);
      setUsingFallback(true);
      logAction("FETCH_NOTIFICATIONS_FALLBACK_LOADED", { reason: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleCardClick = (item, id) => {
    setActiveNotification(item);
    if (!viewedIds.includes(id)) {
      const updatedViewed = [...viewedIds, id];
      setViewedIds(updatedViewed);
      localStorage.setItem('viewed_notifications', JSON.stringify(updatedViewed));
      logAction("NOTIFICATION_MARKED_VIEWED", { id });
    }
  };

  const getTypeIcon = (type) => {
    const formattedType = typeof type === 'string' ? type.toLowerCase() : '';
    switch (formattedType) {
      case 'event': return <EventIcon sx={{ color: '#63b3ed' }} />;
      case 'result': return <AssignmentTurnedInIcon sx={{ color: '#48bb78' }} />;
      case 'placement': return <SchoolIcon sx={{ color: '#f6ad55' }} />;
      default: return <NotificationsIcon sx={{ color: '#a0aec0' }} />;
    }
  };

  const filteredNotifications = notifications.filter(item => {
    const message = item.message || item.Message || '';
    return message.toLowerCase().includes(searchQuery.toLowerCase());
  });

  // Reusable styling parameters to guarantee high-contrast readability
  const inputFieldStyles = {
    backgroundColor: '#26262b', 
    borderRadius: '8px',
    '& label': { color: '#ffffff !important', fontWeight: '500' },
    '& .MuiOutlinedInput-root': {
      color: '#ffffff',
      '& fieldset': { borderColor: '#4a5568' },
      '&:hover fieldset': { borderColor: '#63b3ed' },
      '&.Mui-focused fieldset': { borderColor: '#63b3ed' },
    },
    '& .MuiSelect-icon': { color: '#ffffff' }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#121214', pt: 3, pb: 6 }}>
      <Container maxWidth="lg">
        
        {/* Modern Crisp Top Header Banner */}
        <Box 
          display="flex" 
          alignItems="center" 
          gap={2} 
          mb={4} 
          p={3} 
          sx={{ 
            background: 'linear-gradient(135deg, #1a365d 0%, #2a4365 100%)', 
            borderRadius: '16px',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.4)',
            color: '#ffffff'
          }}
        >
          <NotificationsIcon sx={{ fontSize: 40, color: '#fbd38d' }} />
          <Box>
            <Typography variant="h4" fontWeight="800" letterSpacing="-0.5px" sx={{ color: '#ffffff' }}>
              Campus Hub Dashboard
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.75)', mt: 0.5 }}>
              Real-time notifications, event feeds, and placement updates
            </Typography>
          </Box>
        </Box>

        {/* Filters Panel - Fixed label contrast and brightened borders */}
        <Card variant="outlined" sx={{ mb: 4, p: 2.5, borderRadius: '14px', backgroundColor: '#1a1a1e', borderColor: '#3f444e' }}>
          <Grid container spacing={2.5} alignItems="center">
            <Grid item xs={12} sm={6} md={6}>
              <TextField
                fullWidth
                size="small"
                label="Search keyword or message"
                variant="outlined"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={inputFieldStyles}
              />
            </Grid>
            <Grid item xs={6} sm={3} md={3}>
              <TextField
                fullWidth
                select
                size="small"
                label="Page Stream Size"
                value={limit}
                onChange={(e) => { setLimit(e.target.value); setPage(1); }}
                sx={inputFieldStyles}
              >
                {[3, 6, 9, 12].map((option) => (
                  <MenuItem key={option} value={option}>{option} Items</MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={6} sm={3} md={3}>
              <Button 
                fullWidth 
                variant="contained" 
                onClick={fetchNotifications} 
                sx={{ 
                  height: '40px', 
                  backgroundColor: '#3182ce',
                  color: '#ffffff',
                  fontWeight: '700',
                  borderRadius: '8px',
                  textTransform: 'none',
                  '&:hover': { backgroundColor: '#2b6cb0' }
                }}
              >
                Refresh Feeds
              </Button>
            </Grid>
          </Grid>
        </Card>

        {/* Navigation Category Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'rgba(255,255,255,0.1)', mb: 4 }}>
          <Tabs 
            value={selectedTab} 
            onChange={(e, newValue) => { setSelectedTab(newValue); setPage(1); }}
            textColor="inherit"
            indicatorColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              color: 'rgba(255, 255, 255, 0.7)',
              '& .MuiTabs-indicator': { backgroundColor: '#63b3ed', height: '3px' },
              '& .Mui-selected': { color: '#63b3ed !important', fontWeight: '800' }
            }}
          >
            <Tab label="ALL STREAM" value="All" sx={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.5px', pb: 1.5 }} />
            <Tab label="CAMPUS EVENTS" value="Event" sx={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.5px', pb: 1.5 }} />
            <Tab label="EXAM RESULTS" value="Result" sx={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.5px', pb: 1.5 }} />
            <Tab label="PLACEMENTS" value="Placement" sx={{ fontSize: '14px', fontWeight: '700', letterSpacing: '0.5px', pb: 1.5 }} />
          </Tabs>
        </Box>

        {usingFallback && (
          <Alert severity="warning" sx={{ mb: 4, borderRadius: '10px', fontWeight: 600, backgroundColor: '#2c2214', color: '#fbd38d', border: '1px solid rgba(251, 211, 141, 0.2)' }}>
            Remote endpoint offline. Running simulated data stream stream safely.
          </Alert>
        )}

        {loading ? (
          <Typography variant="h6" textAlign="center" my={8} sx={{ color: '#ffffff', opacity: 0.7 }}>
            Synchronizing notification registry feeds...
          </Typography>
        ) : filteredNotifications.length === 0 ? (
          <Typography variant="h6" textAlign="center" my={8} sx={{ color: '#ffffff', opacity: 0.5 }}>
            No live notifications found matching current criteria.
          </Typography>
        ) : (
          <>
            {/* Cards Stream Grid */}
            <Grid container spacing={3}>
              {filteredNotifications.map((item) => {
                const id = item.id || item.ID || Math.random().toString();
                const type = item.type || item.Type || 'General';
                const message = item.message || item.Message || '';
                const timestamp = item.timestamp || item.Timestamp || 'Recent';
                const isViewed = viewedIds.includes(id);

                return (
                  <Grid item xs={12} sm={6} md={4} key={id}>
                    <Card 
                      variant="outlined" 
                      onClick={() => handleCardClick(item, id)}
                      sx={{ 
                        height: '100%', 
                        display: 'flex', 
                        flexDirection: 'column', 
                        justifyContent: 'space-between',
                        borderRadius: '12px',
                        cursor: 'pointer',
                        transition: 'transform 0.2s, box-shadow 0.2s, border-color 0.2s',
                        borderColor: isViewed ? '#2d2d34' : '#4299e1',
                        borderWidth: isViewed ? '1px' : '1.5px',
                        backgroundColor: isViewed ? '#161619' : '#1e1e24',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                        '&:hover': { 
                          transform: 'translateY(-4px)',
                          borderColor: '#63b3ed',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.4)'
                        }
                      }}
                    >
                      <CardContent sx={{ pb: 1, pt: 2.5 }}>
                        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                          <Box display="flex" alignItems="center" gap={1}>
                            {getTypeIcon(type)}
                            <Typography variant="subtitle2" fontWeight="800" sx={{ color: '#ffffff', textTransform: 'uppercase', fontSize: '12px', letterSpacing: '0.8px' }}>
                              {type}
                            </Typography>
                          </Box>
                          <Chip 
                            label={isViewed ? "Read" : "New Feed"} 
                            size="small" 
                            variant={isViewed ? "outlined" : "filled"}
                            sx={{ 
                              fontSize: '10px', 
                              fontWeight: '800',
                              backgroundColor: isViewed ? 'transparent' : '#e53e3e',
                              color: '#ffffff',
                              borderColor: 'rgba(255,255,255,0.2)'
                            }}
                          />
                        </Box>
                        
                        <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.9)', minHeight: '48px', mb: 2, lineHeight: 1.5, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                          {message}
                        </Typography>

                        <Box display="flex" alignItems="center" gap={0.5} mt={2.5} sx={{ color: '#63b3ed' }}>
                          <VisibilityIcon sx={{ fontSize: 15 }} />
                          <Typography variant="caption" fontWeight="700">Click to expand details</Typography>
                        </Box>
                      </CardContent>

                      <Box px={2} pb={2} pt={1.5} sx={{ borderTop: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'rgba(0,0,0,0.1)' }}>
                        <Typography variant="caption" display="block" fontWeight="600" sx={{ color: 'rgba(255,255,255,0.4)' }}>
                          Issued: {timestamp}
                        </Typography>
                      </Box>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>

            {/* Pagination Controls */}
            <Box display="flex" justifyContent="center" mt={5}>
              <Pagination 
                count={3} 
                page={page} 
                onChange={(e, value) => setPage(value)} 
                size="large"
                sx={{ 
                  '& .MuiPaginationItem-root': { color: '#ffffff', fontWeight: '700' },
                  '& .Mui-selected': { backgroundColor: '#3182ce !important', color: '#ffffff' }
                }}
              />
            </Box>
          </>
        )}

        {/* Details Dialog View Modal */}
        <Dialog
          open={Boolean(activeNotification)}
          onClose={() => setActiveNotification(null)}
          TransitionComponent={Zoom}
          maxWidth="sm"
          fullWidth
          PaperProps={{ sx: { borderRadius: '16px', p: 1, backgroundColor: '#1a1a1e', color: '#ffffff', border: '1px solid rgba(255,255,255,0.1)' } }}
        >
          {activeNotification && (
            <>
              <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, borderBottom: '1px solid rgba(255,255,255,0.08)', pb: 2 }}>
                {getTypeIcon(activeNotification.type || activeNotification.Type)}
                <Typography variant="h6" fontWeight="800" sx={{ textTransform: 'capitalize', color: '#ffffff' }}>
                  {(activeNotification.type || activeNotification.Type)} Notice
                </Typography>
              </DialogTitle>
              <DialogContent sx={{ pt: 3, pb: 3 }}>
                <Typography variant="body1" sx={{ lineHeight: 1.6, mb: 3, color: 'rgba(255,255,255,0.9)' }}>
                  {activeNotification.message || activeNotification.Message}
                </Typography>
                <Box p={2} sx={{ backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <Typography variant="caption" display="block" sx={{ color: 'rgba(255,255,255,0.5)' }}>
                    <strong>Reference ID:</strong> {activeNotification.id || activeNotification.ID}
                  </Typography>
                  <Typography variant="caption" display="block" sx={{ mt: 0.5, color: 'rgba(255,255,255,0.5)' }}>
                    <strong>Broadcast Date:</strong> {activeNotification.timestamp || activeNotification.Timestamp || 'Recent'}
                  </Typography>
                </Box>
              </DialogContent>
              <DialogActions sx={{ borderTop: '1px solid rgba(255,255,255,0.08)', pt: 1.5 }}>
                <Button onClick={() => setActiveNotification(null)} variant="contained" sx={{ fontWeight: '700', backgroundColor: '#3182ce', color: '#ffffff', textTransform: 'none', '&:hover': { backgroundColor: '#2b6cb0' } }}>
                  Dismiss Notice
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Container>
    </Box>
  );
}

export default App;