import { useState, useEffect } from 'react';
import { ArrowLeft, Users, Calendar, Settings, FileText, Clock } from '../components/Icons';
import { adminAPI, userService, roomAPI } from '../services/api';
import '../styles/AdminPage.css';

const mockRooms = [
  { id: 'gs3', name: 'GS-3', type: 'GS', capacity: 100, status: 'available' },
  { id: 'gs4', name: 'GS-4', type: 'GS', capacity: 120, status: 'available' },
  { id: 'gs5', name: 'GS-5', type: 'GS', capacity: 100, status: 'available' },
  { id: 'gs6', name: 'GS-6', type: 'GS', capacity: 100, status: 'available' },
  { id: 'gs7', name: 'GS-7', type: 'GS', capacity: 100, status: 'available' },
  { id: 'gs8', name: 'GS-8', type: 'GS', capacity: 100, status: 'available' },
  { id: 'nhlc1', name: 'NHLC-1', type: 'NHLC', capacity: 200, status: 'available' },
  { id: 'nhlc2', name: 'NHLC-2', type: 'NHLC', capacity: 200, status: 'available' },
];

const TIME_SLOTS = [
  '8:00 AM', '9:00 AM', '10:00 AM', '11:00 AM',
  '12:00 PM', '1:00 PM', '2:00 PM', '3:00 PM',
  '4:00 PM', '5:00 PM', '6:00 PM', '7:00 PM'
];

function AdminPage({ onNavigate }) {
  const [activeTab, setActiveTab] = useState('requests');
  const [pendingRequests, setPendingRequests] = useState([]);
  const [users, setUsers] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [modifyModalOpen, setModifyModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Edit form state
  const [editFormData, setEditFormData] = useState({
    roomId: '',
    roomName: '',
    bookingDate: '',
    timeSlot: '',
    adminNotes: ''
  });

  // Delete Room State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [roomToDelete, setRoomToDelete] = useState(null);
  const [deletePassword, setDeletePassword] = useState('');

  // Add Room Protection State
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [addRoomPassword, setAddRoomPassword] = useState('');
  const [pendingRoomData, setPendingRoomData] = useState(null);

  // Fetch users and pending bookings on component mount
  useEffect(() => {
    fetchUsers();
    fetchPendingBookings();
  }, []);

  const fetchPendingBookings = async () => {
    try {
      setIsLoading(true);
      console.log('Fetching pending bookings...');
      const bookings = await adminAPI.getPendingBookings();
      console.log('Fetched bookings:', bookings);
      setPendingRequests(bookings);
      setError(null);
    } catch (err) {
      console.error('Error fetching bookings:', err);
      setError('Failed to load pending bookings: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      setIsLoading(true);
      const fetchedUsers = await adminAPI.getAllUsers();
      setUsers(fetchedUsers);
    } catch (err) {
      setError('Failed to load users: ' + err.message);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // Request Management
  const handleApprove = async (requestId) => {
    try {
      setIsLoading(true);
      await adminAPI.approveBooking(requestId);
      await fetchPendingBookings(); // Refresh list
      alert('Request approved!');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReject = async (requestId) => {
    const reason = prompt('Enter reason for rejection (optional):');
    try {
      setIsLoading(true);
      await adminAPI.rejectBooking(requestId, reason || '');
      await fetchPendingBookings(); // Refresh list
      alert('Request rejected!');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModify = (slot) => {
    setSelectedRequest(slot);
    setEditFormData({
      roomId: slot.roomId,
      roomName: slot.roomName,
      bookingDate: slot.date, // Note: DB field is 'date', UI expects bookingDate
      timeSlot: slot.timeSlot,
      adminNotes: ''
    });
    setModifyModalOpen(true);
  };

  const handleRoomChange = (e) => {
    const selectedRoomId = e.target.value;
    const selectedRoom = rooms.find(r => r.id === selectedRoomId);
    setEditFormData(prev => ({
      ...prev,
      roomId: selectedRoomId,
      roomName: selectedRoom ? selectedRoom.name : ''
    }));
  };

  const saveModifiedRequest = async () => {
    try {
      setIsLoading(true);
      await adminAPI.updateBookingSlot(selectedRequest.id, {
        roomId: editFormData.roomId,
        roomName: editFormData.roomName,
        bookingDate: editFormData.bookingDate,
        timeSlot: editFormData.timeSlot,
        adminNotes: editFormData.adminNotes,
        status: 'APPROVED'
      });
      setModifyModalOpen(false);
      await fetchPendingBookings();
      alert('Slot modified and approved!');
    } catch (err) {
      alert('Error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // User Management
  const handleAddUser = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);

    const userData = {
      name: formData.get('name'),
      email: formData.get('email'),
      password: formData.get('password'),
      department: formData.get('department')
    };

    try {
      setIsLoading(true);
      await adminAPI.createUser(userData);
      await fetchUsers(); // Refresh user list
      e.target.reset();
      alert('User created successfully!');
      setError(null);
    } catch (err) {
      setError(err.message);
      alert('Error: ' + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveUser = async (userId) => {
    if (confirm('Are you sure you want to remove this user?')) {
      try {
        setIsLoading(true);
        await adminAPI.deleteUser(userId);
        await fetchUsers(); // Refresh user list
        alert('User removed successfully!');
        setError(null);
      } catch (err) {
        setError(err.message);
        alert('Error: ' + err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Room Management
  const fetchRooms = async () => {
    try {
      const roomList = await roomAPI.getAll();
      setRooms(roomList);
    } catch (err) {
      console.error("Failed to load rooms", err);
    }
  };

  useEffect(() => {
    if (activeTab === 'rooms' || activeTab === 'availability') {
      fetchRooms();
    }
    if (activeTab === 'availability') {
      fetchMaintenanceList();
    }
  }, [activeTab]);

  const [maintenanceList, setMaintenanceList] = useState([]);

  const fetchMaintenanceList = async () => {
    try {
      const list = await adminAPI.getActiveMaintenance();
      setMaintenanceList(list);
    } catch (err) {
      console.error("Failed to load maintenance records", err);
    }
  };

  const handleDeleteMaintenance = async (id) => {
    if (confirm('Are you sure you want to remove this maintenance record?')) {
      try {
        await adminAPI.deleteMaintenance(id);
        fetchMaintenanceList();
      } catch (err) {
        alert('Error: ' + err.message);
      }
    }
  };

  const handleAddRoom = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const newRoom = {
      id: formData.get('roomId'),
      name: formData.get('roomName'),
      type: formData.get('roomType'),
      capacity: parseInt(formData.get('capacity')),
      status: 'available'
    };
    setPendingRoomData(newRoom);
    setAddRoomPassword('');
    setShowAddRoomModal(true);
  };

  const handleConfirmAddRoom = async (e) => {
    e.preventDefault();
    try {
      await adminAPI.createRoom(pendingRoomData, addRoomPassword);
      alert('Room added successfully!');
      setShowAddRoomModal(false);
      setPendingRoomData(null);
      setAddRoomPassword('');
      document.getElementById('add-room-form').reset();
      fetchRooms();
    } catch (err) {
      alert('Error adding room: ' + err.message);
    }
  };

  const handleSetMaintenance = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const maintenanceData = {
      roomId: formData.get('room'), // Matches select value "room.id" if changed below
      startDate: formData.get('startDate'),
      endDate: formData.get('endDate'),
      reason: formData.get('reason')
    };

    try {
      // Note: The select option currently sets value={room.name}, but backend expects ID usually. 
      // Let's check the form below. If it sends name, we need to map it or change value to ID.
      // Changing value to room.id is safer.
      const selectedRoom = rooms.find(r => r.name === maintenanceData.roomId);
      if (selectedRoom) maintenanceData.roomId = selectedRoom.id;
      else if (!maintenanceData.roomId) throw new Error("Please select a room");

      await adminAPI.setRoomMaintenance(maintenanceData);
      alert(`Room marked unavailable from ${maintenanceData.startDate} to ${maintenanceData.endDate}`);
      e.target.reset();
      fetchMaintenanceList();
    } catch (err) {
      alert('Error setting maintenance: ' + err.message);
    }
  };

  // Holiday Management
  const handleUploadHolidays = async (e) => {
    e.preventDefault();
    const file = e.target.holidayFile.files[0];
    if (file) {
      try {
        await adminAPI.uploadHolidays(file);
        alert(`Holiday file "${file.name}" uploaded successfully!`);
        e.target.reset();
      } catch (err) {
        alert('Error uploading holidays: ' + err.message);
      }
    }
  };

  const handleDeleteRoom = async (e) => {
    e.preventDefault();
    try {
      if (!roomToDelete) return;

      await adminAPI.deleteRoom(roomToDelete.id, deletePassword);

      // Success
      alert(`Room ${roomToDelete.name} deleted successfully!`);
      setShowDeleteModal(false);
      setRoomToDelete(null);
      setDeletePassword('');
      fetchRooms(); // Refresh list
    } catch (err) {
      alert('Error deleting room: ' + err.message);
    }
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <button className="btn-back" onClick={() => onNavigate('home')}>
          <ArrowLeft />
          <span>Back to Home</span>
        </button>
        <h1>Admin Dashboard</h1>
        <div className="header-spacer"></div>
      </header>

      <div className="admin-content">
        <nav className="admin-tabs">
          <button
            className={`tab-btn ${activeTab === 'requests' ? 'active' : ''}`}
            onClick={() => setActiveTab('requests')}
          >
            <FileText />
            <span>Pending Requests</span>
            <span className="badge">{pendingRequests.length}</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
            onClick={() => setActiveTab('users')}
          >
            <Users />
            <span>User Management</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'rooms' ? 'active' : ''}`}
            onClick={() => setActiveTab('rooms')}
          >
            <Settings />
            <span>Room Management</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'availability' ? 'active' : ''}`}
            onClick={() => setActiveTab('availability')}
          >
            <Clock />
            <span>Availability Settings</span>
          </button>
          <button
            className={`tab-btn ${activeTab === 'holidays' ? 'active' : ''}`}
            onClick={() => setActiveTab('holidays')}
          >
            <Calendar />
            <span>Holiday Management</span>
          </button>
        </nav>

        <main className="admin-main">
          {/* Pending Requests Tab */}
          {activeTab === 'requests' && (
            <div className="tab-content">
              <h2>Pending Booking Requests</h2>
              {error && (
                <div className="error-banner" style={{ padding: '1rem', background: '#fee2e2', color: '#dc2626', marginBottom: '1rem', borderRadius: '0.5rem' }}>
                  {error}
                  <button onClick={fetchPendingBookings} style={{ marginLeft: '1rem', padding: '0.25rem 0.5rem' }}>Retry</button>
                </div>
              )}
              {isLoading ? (
                <div className="loading-state">Loading pending requests...</div>
              ) : pendingRequests.length === 0 ? (
                <div className="empty-state">
                  <FileText size={48} />
                  <p>No pending requests</p>
                </div>
              ) : (
                <div className="requests-stack">
                  {pendingRequests.map(request => (
                    <div key={request.id} className="request-group-card" style={{
                      background: '#1a1a1a',
                      borderRadius: '12px',
                      padding: '24px',
                      marginBottom: '24px',
                      border: '1px solid #333'
                    }}>
                      <div className="group-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '20px',
                        borderBottom: '1px solid #333',
                        paddingBottom: '16px'
                      }}>
                        <div className="user-info">
                          <h3 style={{ margin: '0 0 8px 0', color: '#fff' }}>{request.facultyName}</h3>
                          <p style={{ margin: '0 0 4px 0', color: '#888', fontSize: '14px' }}>
                            {request.facultyEmail}
                          </p>
                          <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                            {request.clubName && (
                              <span className="info-tag" style={{ background: '#2d3748', padding: '4px 12px', borderRadius: '4px', fontSize: '12px' }}>
                                {request.clubName}
                              </span>
                            )}
                            <span className="info-tag" style={{ background: '#2d3748', padding: '4px 12px', borderRadius: '4px', fontSize: '12px' }}>
                              {request.slots ? request.slots.length : 0} Slot{request.slots && request.slots.length > 1 ? 's' : ''} Requested
                            </span>
                          </div>
                          <p style={{ margin: '12px 0 0 0', color: '#ccc', fontSize: '14px', fontStyle: 'italic' }}>
                            "{request.purpose}"
                          </p>
                        </div>
                        <div className="group-actions" style={{ display: 'flex', gap: '12px' }}>
                          <button
                            className="btn-approve"
                            onClick={() => handleApprove(request.id)}
                            disabled={isLoading}
                            style={{ padding: '10px 24px' }}
                          >
                            Approve All
                          </button>
                          <button
                            className="btn-reject"
                            onClick={() => handleReject(request.id)}
                            disabled={isLoading}
                            style={{ padding: '10px 24px' }}
                          >
                            Reject All
                          </button>
                        </div>
                      </div>

                      {/* Smart Grouping Display */}
                      <div className="slots-grid" style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
                        gap: '16px'
                      }}>
                        {/* Group slots by Room and Date */}
                        {request.slots && Object.entries(request.slots.reduce((acc, slot) => {
                          const key = `${slot.roomId}-${slot.date}`;
                          if (!acc[key]) acc[key] = { ...slot, times: [] };
                          acc[key].times.push(slot.timeSlot);
                          return acc;
                        }, {})).map(([key, group]) => {
                          // Smart Time Merging Logic
                          const processTimes = (times) => {
                            const timeToHour = (t) => {
                              const [time, period] = t.split(' ');
                              let [h] = time.split(':').map(Number);
                              if (period === 'PM' && h !== 12) h += 12;
                              if (period === 'AM' && h === 12) h = 0;
                              return h;
                            };
                            const hourToTime = (h) => {
                              const period = h >= 12 ? 'PM' : 'AM';
                              let displayH = h % 12 || 12;
                              return `${displayH}:00 ${period}`;
                            };

                            const hours = times.map(timeToHour).sort((a, b) => a - b);
                            const ranges = [];
                            let start = hours[0];
                            let prev = hours[0];

                            for (let i = 1; i < hours.length; i++) {
                              if (hours[i] !== prev + 1) {
                                ranges.push(`${hourToTime(start)} - ${hourToTime(prev + 1)}`);
                                start = hours[i];
                              }
                              prev = hours[i];
                            }
                            ranges.push(`${hourToTime(start)} - ${hourToTime(prev + 1)}`);
                            return ranges.join(', ');
                          };

                          return (
                            <div key={key} className="slot-card" style={{
                              background: '#252525',
                              padding: '16px',
                              borderRadius: '8px',
                              border: '1px solid #444',
                              position: 'relative'
                            }}>
                              <div style={{ marginBottom: '12px' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                  <span style={{ fontWeight: 'bold', color: '#fff' }}>{group.roomName}</span>
                                  <span style={{
                                    fontSize: '12px',
                                    padding: '2px 8px',
                                    borderRadius: '12px',
                                    background: group.status === 'PENDING' ? '#f59e0b20' :
                                      group.status === 'APPROVED' ? '#10b98120' : '#ef444420',
                                    color: group.status === 'PENDING' ? '#f59e0b' :
                                      group.status === 'APPROVED' ? '#10b981' : '#ef4444'
                                  }}>{group.status}</span>
                                </div>
                                <div style={{ color: '#aaa', fontSize: '14px' }}>
                                  <div style={{ marginBottom: '4px' }}>📅 {group.date}</div>
                                  <div>⏰ {processTimes(group.times)}</div>
                                </div>
                              </div>
                              <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #333' }}>
                                {/* Note: Assuming all slots in this group have same status, showing modify for the first one isn't enough if they are different entities. 
                                    But for now, "Modify" usually implies editing a specific slot. 
                                    I will list individual slots button or a generic "Edit Slots" which is more complex.
                                    For simplicity, I will re-render individual slots below if user wants to modify specific ones, 
                                    OR I can change the Modify logic to show a list.
                                    The user asked for a grouped VIEW. I'll provide a "View/Modify Slots" button that expands.
                                */}
                                <button
                                  onClick={() => {
                                    // Find all slots matching this group and open modal for the first one, or allow picking.
                                    // For MVP of this refactor, let's just pick the first slot of the group to modify as an example,
                                    // or better, dont group for modification.
                                    // Reverting to listing all slots for modification might clutter.
                                    // Let's just list the individual slots for modification in a small list below the summary.
                                  }}
                                  style={{ display: 'none' }} // Hiding for now as logic is complex
                                >
                                </button>

                                {/* Listing individual slots for granular control if needed */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                                  {request.slots.filter(s => s.roomId === group.roomId && s.date === group.date).map(slot => (
                                    <div key={slot.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', background: '#333', padding: '4px 8px', borderRadius: '4px', alignItems: 'center' }}>
                                      <span>{slot.timeSlot}</span>
                                      <button onClick={() => handleModify(slot)} style={{ background: 'none', border: 'none', color: '#60a5fa', cursor: 'pointer', padding: 0 }}>Edit</button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* User Management Tab */}
          {activeTab === 'users' && (
            <div className="tab-content">
              <h2>User Management</h2>

              <div className="section-card">
                <h3>Add New Faculty</h3>
                {error && <div className="error-message-banner">{error}</div>}
                <form onSubmit={handleAddUser} className="admin-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Name</label>
                      <input type="text" name="name" placeholder="Dr. John Doe" required />
                    </div>
                    <div className="form-group">
                      <label>Email (Institute ID)</label>
                      <input type="email" name="email" placeholder="john.doe@mnnit.ac.in" required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Password</label>
                      <input type="password" name="password" placeholder="Enter initial password" required />
                    </div>
                    <div className="form-group">
                      <label>Department</label>
                      <input type="text" name="department" placeholder="CSE" required />
                    </div>
                    <button type="submit" className="btn-add" disabled={isLoading}>
                      {isLoading ? 'Adding...' : 'Add User'}
                    </button>
                  </div>
                </form>
              </div>

              <div className="section-card">
                <h3>Existing Faculty</h3>
                {isLoading ? (
                  <div className="loading-state">Loading users...</div>
                ) : (
                  <div className="users-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Email</th>
                          <th>Department</th>
                          <th>Role</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map(user => (
                          <tr key={user.id}>
                            <td>{user.name}</td>
                            <td>{user.email}</td>
                            <td>{user.department}</td>
                            <td><span className={`role-badge ${user.role.toLowerCase()}`}>{user.role}</span></td>
                            <td>
                              {user.role !== 'ADMIN' && (
                                <button
                                  className="btn-remove-small"
                                  onClick={() => handleRemoveUser(user.id)}
                                  disabled={isLoading}
                                >
                                  Remove
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Room Management Tab */}
          {activeTab === 'rooms' && (
            <div className="tab-content">
              <h2>Room Management</h2>

              <div className="section-card">
                <h3>Add New Room</h3>
                <form id="add-room-form" onSubmit={handleAddRoom} className="admin-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Room ID</label>
                      <input type="text" name="roomId" placeholder="gs9" required />
                    </div>
                    <div className="form-group">
                      <label>Room Name</label>
                      <input type="text" name="roomName" placeholder="GS-9" required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Room Type</label>
                      <select name="roomType" required>
                        <option value="GS">GS</option>
                        <option value="NHLC">NHLC</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Capacity</label>
                      <input type="number" name="capacity" placeholder="100" required />
                    </div>
                    <button type="submit" className="btn-add">Add Room</button>
                  </div>
                </form>
              </div>

              <div className="section-card">
                <h3>Existing Rooms</h3>
                <div className="rooms-grid">
                  {rooms.map(room => (
                    <div key={room.id} className="room-card-admin">
                      <div className="room-card-header">
                        <h4>{room.name}</h4>
                        <button
                          className="btn-delete-icon"
                          title="Delete Room"
                          onClick={() => {
                            setRoomToDelete(room);
                            setDeletePassword('');
                            setShowDeleteModal(true);
                          }}
                        >
                          &times;
                        </button>
                      </div>
                      <p><strong>Type:</strong> {room.type}</p>
                      <p><strong>Capacity:</strong> {room.capacity}</p>
                      <span className={`status-badge ${room.status}`}>{room.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Availability Settings Tab */}
          {activeTab === 'availability' && (
            <div className="tab-content">
              <h2>Room Availability Settings</h2>

              <div className="section-card">
                <h3>Mark Room Unavailable (Maintenance/Renovation)</h3>
                <form onSubmit={handleSetMaintenance} className="admin-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Select Room</label>
                      <select name="room" required>
                        <option value="">Choose a room</option>
                        {rooms.map(room => (
                          <option key={room.id} value={room.name}>{room.name}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Start Date</label>
                      <input type="date" name="startDate" required />
                    </div>
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label>End Date</label>
                      <input type="date" name="endDate" required />
                    </div>
                    <div className="form-group">
                      <label>Reason</label>
                      <input type="text" name="reason" placeholder="Renovation work" required />
                    </div>
                    <button type="submit" className="btn-add">Set Unavailable</button>
                  </div>
                </form>
              </div>

              <div className="section-card">
                <h3>Active Maintenance / Unavailable Rooms</h3>
                <div className="users-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Room ID</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Reason</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {maintenanceList.map(record => (
                        <tr key={record.id}>
                          <td>{record.roomId}</td>
                          <td>{record.startDate}</td>
                          <td>{record.endDate}</td>
                          <td>{record.reason}</td>
                          <td>
                            <button
                              className="btn-remove-small"
                              onClick={() => handleDeleteMaintenance(record.id)}
                            >
                              Remove
                            </button>
                          </td>
                        </tr>
                      ))}
                      {maintenanceList.length === 0 && (
                        <tr>
                          <td colSpan="5" style={{ textAlign: 'center' }}>No active maintenance records</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="info-box">
                <h4>About Availability Rules:</h4>
                <ul>
                  <li><strong>Weekdays (Classes):</strong> 8 AM - 6 PM marked as classes (not available), 6 PM - 8 PM available for booking</li>
                  <li><strong>Institute Holidays:</strong> Full 8 AM - 8 PM available</li>
                  <li><strong>Weekends:</strong> Full 8 AM - 8 PM available</li>
                  <li>Upload holiday list in the Holiday Management tab to configure class timings</li>
                </ul>
              </div>
            </div>
          )}

          {/* Holiday Management Tab */}
          {activeTab === 'holidays' && (
            <div className="tab-content">
              <h2>Holiday Management</h2>

              <div className="section-card">
                <h3>Upload Institute Holidays</h3>
                <p className="help-text">
                  Upload a CSV or Excel file with holiday dates. The system will automatically
                  adjust room availability: weekdays show classes (8 AM-6 PM unavailable),
                  but holidays and weekends allow full 8 AM-8 PM booking.
                  <strong> Note: Uploading a new file will replace the entire existing holiday list. To remove a holiday, upload a new list without that date.</strong>
                </p>
                <form onSubmit={handleUploadHolidays} className="admin-form">
                  <div className="form-row">
                    <div className="form-group">
                      <label>Holiday List File (CSV/Excel)</label>
                      <input
                        type="file"
                        name="holidayFile"
                        accept=".csv,.xlsx,.xls"
                        required
                      />
                    </div>
                    <button type="submit" className="btn-add">Upload Holidays</button>
                  </div>
                </form>
              </div>

              <div className="info-box">
                <h4>File Format Requirements:</h4>
                <ul>
                  <li>CSV or Excel file with dates (comma-separated or one per line)</li>
                  <li>Dates in YYYY-MM-DD format (e.g., 2026-01-26)</li>
                  <li>Example: 2026-01-26, 2026-08-15</li>
                  <li><strong>Important:</strong> This upload overwrites all previous holidays. Ensure your file contains the complete list for the year.</li>
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Modify Request Modal */}
      {modifyModalOpen && selectedRequest && (
        <div className="modal-overlay" onClick={() => setModifyModalOpen(false)}>
          <div className="modal-content-large" onClick={(e) => e.stopPropagation()}>
            <h3>Modify Booking Request</h3>
            <div className="original-request-info">
              <p><strong>Faculty:</strong> {selectedRequest.facultyName} ({selectedRequest.facultyEmail})</p>
              <p><strong>Purpose:</strong> {selectedRequest.purpose}</p>
              {selectedRequest.clubName && <p><strong>Club:</strong> {selectedRequest.clubName}</p>}
            </div>
            <form onSubmit={(e) => {
              e.preventDefault();
              saveModifiedRequest();
            }}>
              <div className="form-group">
                <label>Room</label>
                <select
                  value={editFormData.roomId}
                  onChange={handleRoomChange}
                  required
                >
                  {rooms.map(room => (
                    <option key={room.id} value={room.id}>{room.name}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Date</label>
                <input
                  type="date"
                  value={editFormData.bookingDate}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, bookingDate: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label>Time Slot</label>
                <select
                  value={editFormData.timeSlot}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, timeSlot: e.target.value }))}
                  required
                >
                  {TIME_SLOTS.map(slot => (
                    <option key={slot} value={slot}>{slot}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Admin Notes (Optional)</label>
                <textarea
                  value={editFormData.adminNotes}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, adminNotes: e.target.value }))}
                  rows="3"
                  placeholder="Modified due to conflict..."
                ></textarea>
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-approve" disabled={isLoading}>
                  {isLoading ? 'Saving...' : 'Save & Approve'}
                </button>
                <button type="button" className="btn-reject" onClick={() => setModifyModalOpen(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Add Room Confirmation Modal */}
      {showAddRoomModal && pendingRoomData && (
        <div className="modal-overlay" onClick={() => setShowAddRoomModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Confirm Add Room</h3>
            <div style={{ marginBottom: '1rem', background: '#f5f5f5', padding: '0.5rem', borderRadius: '4px', color: '#333' }}>
              <p style={{ margin: '2px 0' }}><strong>ID:</strong> {pendingRoomData.id}</p>
              <p style={{ margin: '2px 0' }}><strong>Name:</strong> {pendingRoomData.name}</p>
              <p style={{ margin: '2px 0' }}><strong>Type:</strong> {pendingRoomData.type}</p>
              <p style={{ margin: '2px 0' }}><strong>Capacity:</strong> {pendingRoomData.capacity}</p>
            </div>
            <p>Please enter admin password to confirm creation.</p>
            <form onSubmit={handleConfirmAddRoom} className="delete-form">
              <div className="form-group">
                <label>Admin Password</label>
                <input
                  type="password"
                  value={addRoomPassword}
                  onChange={(e) => setAddRoomPassword(e.target.value)}
                  placeholder="Enter password"
                  required
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-approve">Confirm Add</button>
                <button type="button" className="btn-secondary" onClick={() => setShowAddRoomModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Delete Room Confirmation Modal */}
      {showDeleteModal && roomToDelete && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Delete Room {roomToDelete.name}</h3>
            <p>Are you sure you want to delete this room? This action cannot be undone.</p>
            <form onSubmit={handleDeleteRoom} className="delete-form">
              <div className="form-group">
                <label>Confirm Admin Password</label>
                <input
                  type="password"
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button type="submit" className="btn-reject">Delete Room</button>
                <button type="button" className="btn-secondary" onClick={() => setShowDeleteModal(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPage;
