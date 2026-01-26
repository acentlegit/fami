import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { colors } from '../styles/colors';
import { useAuth } from '../context/AuthContext';
import { FaUser, FaBell, FaLock, FaShieldAlt, FaCamera, FaTrash, FaCloud, FaHdd } from 'react-icons/fa';
import axios from 'axios';
import { API_URL } from '../config/api';

const Settings: React.FC = () => {
  const { user, setUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  
  // Profile state
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dateOfBirth: user?.dateOfBirth || '',
    gender: user?.gender || ''
  });
  
  // Password state
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  
  // Notification state
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    pushNotifications: true,
    eventReminders: true,
    newMemories: true
  });
  
  // Privacy state
  const [privacy, setPrivacy] = useState({
    profileVisibility: 'everyone'
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        firstName: user.firstName || '',
        lastName: user.lastName || '',
        email: user.email || '',
        phone: user.phone || '',
        dateOfBirth: user.dateOfBirth || '',
        gender: user.gender || ''
      });
    }
  }, [user]);

  const showMessage = (type: string, text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/auth/update-profile`,
        profileData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setUser(response.data.user);
        showMessage('success', 'Profile updated successfully!');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showMessage('error', 'New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 6) {
      showMessage('error', 'Password must be at least 6 characters');
      return;
    }
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/auth/change-password`,
        {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        showMessage('success', 'Password changed successfully!');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('avatar', file);
    
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        `${API_URL}/auth/upload-avatar`,
        formData,
        { 
          headers: { 
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          } 
        }
      );
      
      if (response.data.success) {
        setUser(response.data.user);
        showMessage('success', 'Avatar updated successfully!');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to upload avatar');
    } finally {
      setLoading(false);
    }
  };

  const handleNotificationUpdate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/auth/update-notifications`,
        notifications,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        showMessage('success', 'Notification preferences updated!');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update notifications');
    } finally {
      setLoading(false);
    }
  };

  const handlePrivacyUpdate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.put(
        `${API_URL}/auth/update-privacy`,
        privacy,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      if (response.data.success) {
        showMessage('success', 'Privacy settings updated!');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to update privacy settings');
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: FaUser },
    { id: 'notifications', label: 'Notifications', icon: FaBell },
    { id: 'privacy', label: 'Privacy', icon: FaLock },
    { id: 'security', label: 'Security', icon: FaShieldAlt }
  ];

  const handleConnectGoogleDrive = async () => {
    if (!passcodeInput) {
      showMessage('error', 'Please enter your Google Drive passcode');
      return;
    }
    
    setLoadingStorage(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API_URL}/google-drive/auth-url`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success && response.data.authUrl) {
        // Store passcode in sessionStorage to use after OAuth callback
        sessionStorage.setItem('googleDrivePasscode', passcodeInput);
        window.location.href = response.data.authUrl;
      } else {
        showMessage('error', response.data.message || 'Failed to get authorization URL');
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to connect Google Drive');
    } finally {
      setLoadingStorage(false);
    }
  };

  const handleDisconnectGoogleDrive = async () => {
    if (!window.confirm('Are you sure you want to disconnect Google Drive? Your photos will remain in Google Drive but new uploads will use local storage.')) {
      return;
    }
    
    setLoadingStorage(true);
    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(`${API_URL}/google-drive/disconnect`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        showMessage('success', 'Google Drive disconnected successfully');
        fetchStorageStatus();
      }
    } catch (error: any) {
      showMessage('error', error.response?.data?.message || 'Failed to disconnect Google Drive');
    } finally {
      setLoadingStorage(false);
    }
  };

  return (
    <Layout>
      <div>
        <h2 style={{ fontSize: '24px', color: colors.title, margin: '0 0 24px 0' }}>
          Settings
        </h2>

        {message.text && (
          <div style={{
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '24px',
            background: message.type === 'success' ? '#d4edda' : '#f8d7da',
            color: message.type === 'success' ? '#155724' : '#721c24',
            border: `1px solid ${message.type === 'success' ? '#c3e6cb' : '#f5c6cb'}`
          }}>
            {message.text}
          </div>
        )}

        <div style={{ display: 'grid', gridTemplateColumns: '250px 1fr', gap: '24px' }}>
          {/* Sidebar Tabs */}
          <div style={{
            background: colors.cardBg,
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            padding: '16px'
          }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    padding: '14px 16px',
                    background: activeTab === tab.id ? colors.primarySoft : 'transparent',
                    color: activeTab === tab.id ? colors.primary : colors.body,
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontSize: '15px',
                    fontWeight: activeTab === tab.id ? '600' : '400',
                    textAlign: 'left',
                    marginBottom: '8px'
                  }}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Content Area */}
          <div style={{
            background: colors.cardBg,
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            padding: '32px'
          }}>
            {activeTab === 'profile' && (
              <form onSubmit={handleProfileUpdate}>
                <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 24px 0' }}>
                  Profile Settings
                </h3>
                
                {/* Avatar Upload */}
                <div style={{ marginBottom: '32px', textAlign: 'center' }}>
                  <div style={{ position: 'relative', display: 'inline-block' }}>
                    <div style={{
                      width: '120px',
                      height: '120px',
                      borderRadius: '50%',
                      background: user?.avatar ? `url(${user.avatar})` : colors.primarySoft,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '48px',
                      color: colors.primary,
                      fontWeight: '600',
                      border: `3px solid ${colors.border}`
                    }}>
                      {!user?.avatar && `${user?.firstName?.[0] || ''}${user?.lastName?.[0] || ''}`}
                    </div>
                    <label style={{
                      position: 'absolute',
                      bottom: '0',
                      right: '0',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      background: colors.primary,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      border: '3px solid white'
                    }}>
                      <FaCamera color="white" size={16} />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>
                </div>

                <div style={{ display: 'grid', gap: '20px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                        First Name
                      </label>
                      <input
                        type="text"
                        value={profileData.firstName}
                        onChange={(e) => setProfileData({ ...profileData, firstName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: `1px solid ${colors.border}`,
                          borderRadius: '8px',
                          fontSize: '15px',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={profileData.lastName}
                        onChange={(e) => setProfileData({ ...profileData, lastName: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: `1px solid ${colors.border}`,
                          borderRadius: '8px',
                          fontSize: '15px',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                      Email
                    </label>
                    <input
                      type="email"
                      value={profileData.email}
                      disabled
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none',
                        background: colors.sectionBg,
                        cursor: 'not-allowed'
                      }}
                    />
                    <p style={{ margin: '4px 0 0 0', fontSize: '13px', color: colors.muted }}>
                      Email cannot be changed
                    </p>
                  </div>
                  <div>
                    <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                      placeholder="Enter phone number"
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                    <div>
                      <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                        Date of Birth
                      </label>
                      <input
                        type="date"
                        value={profileData.dateOfBirth}
                        onChange={(e) => setProfileData({ ...profileData, dateOfBirth: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: `1px solid ${colors.border}`,
                          borderRadius: '8px',
                          fontSize: '15px',
                          outline: 'none'
                        }}
                      />
                    </div>
                    <div>
                      <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                        Gender
                      </label>
                      <select
                        value={profileData.gender}
                        onChange={(e) => setProfileData({ ...profileData, gender: e.target.value })}
                        style={{
                          width: '100%',
                          padding: '12px 16px',
                          border: `1px solid ${colors.border}`,
                          borderRadius: '8px',
                          fontSize: '15px',
                          outline: 'none'
                        }}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      padding: '12px 24px',
                      background: loading ? colors.muted : colors.primary,
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      width: 'fit-content'
                    }}
                  >
                    {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
              </form>
            )}

            {activeTab === 'notifications' && (
              <div>
                <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 24px 0' }}>
                  Notification Preferences
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {[
                    { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email updates about family activities' },
                    { key: 'pushNotifications', label: 'Push Notifications', description: 'Get push notifications on your device' },
                    { key: 'eventReminders', label: 'Event Reminders', description: 'Receive reminders for upcoming events' },
                    { key: 'newMemories', label: 'New Memories', description: 'Get notified when new memories are shared' }
                  ].map((item) => (
                    <div key={item.key} style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '16px',
                      background: colors.sectionBg,
                      borderRadius: '8px'
                    }}>
                      <div>
                        <h4 style={{ margin: '0 0 4px 0', color: colors.title, fontSize: '15px' }}>
                          {item.label}
                        </h4>
                        <p style={{ margin: 0, color: colors.muted, fontSize: '13px' }}>
                          {item.description}
                        </p>
                      </div>
                      <label style={{ position: 'relative', display: 'inline-block', width: '50px', height: '26px' }}>
                        <input
                          type="checkbox"
                          checked={notifications[item.key as keyof typeof notifications]}
                          onChange={(e) => {
                            const newNotifications = { ...notifications, [item.key]: e.target.checked };
                            setNotifications(newNotifications);
                          }}
                          style={{ opacity: 0, width: 0, height: 0 }}
                        />
                        <span style={{
                          position: 'absolute',
                          cursor: 'pointer',
                          top: 0,
                          left: 0,
                          right: 0,
                          bottom: 0,
                          background: notifications[item.key as keyof typeof notifications] ? colors.primary : colors.muted,
                          borderRadius: '26px',
                          transition: '0.4s'
                        }}>
                          <span style={{
                            position: 'absolute',
                            content: '',
                            height: '20px',
                            width: '20px',
                            left: notifications[item.key as keyof typeof notifications] ? '27px' : '3px',
                            bottom: '3px',
                            background: 'white',
                            borderRadius: '50%',
                            transition: '0.4s'
                          }} />
                        </span>
                      </label>
                    </div>
                  ))}
                </div>
                <button
                  onClick={handleNotificationUpdate}
                  disabled={loading}
                  style={{
                    marginTop: '24px',
                    padding: '12px 24px',
                    background: loading ? colors.muted : colors.primary,
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    fontSize: '15px',
                    fontWeight: '600',
                    cursor: loading ? 'not-allowed' : 'pointer'
                  }}
                >
                  {loading ? 'Saving...' : 'Save Preferences'}
                </button>
              </div>
            )}

            {activeTab === 'privacy' && (
              <div>
                <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 24px 0' }}>
                  Privacy Settings
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <div style={{
                    padding: '20px',
                    background: colors.sectionBg,
                    borderRadius: '8px'
                  }}>
                    <h4 style={{ margin: '0 0 8px 0', color: colors.title }}>
                      Profile Visibility
                    </h4>
                    <p style={{ margin: '0 0 16px 0', color: colors.muted, fontSize: '14px' }}>
                      Control who can see your profile information
                    </p>
                    <select
                      value={privacy.profileVisibility}
                      onChange={(e) => setPrivacy({ ...privacy, profileVisibility: e.target.value })}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    >
                      <option value="everyone">Everyone</option>
                      <option value="family">Family Members Only</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                  <button
                    onClick={handlePrivacyUpdate}
                    disabled={loading}
                    style={{
                      padding: '12px 24px',
                      background: loading ? colors.muted : colors.primary,
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      width: 'fit-content'
                    }}
                  >
                    {loading ? 'Saving...' : 'Save Settings'}
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <form onSubmit={handlePasswordChange}>
                <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 24px 0' }}>
                  Security Settings
                </h3>
                <div style={{ display: 'grid', gap: '20px' }}>
                  <div>
                    <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.currentPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                      required
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                      New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                      required
                      minLength={6}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', color: colors.body, fontWeight: '500', marginBottom: '8px' }}>
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                      required
                      minLength={6}
                      style={{
                        width: '100%',
                        padding: '12px 16px',
                        border: `1px solid ${colors.border}`,
                        borderRadius: '8px',
                        fontSize: '15px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    style={{
                      padding: '12px 24px',
                      background: loading ? colors.muted : colors.primary,
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: loading ? 'not-allowed' : 'pointer',
                      width: 'fit-content'
                    }}
                  >
                    {loading ? 'Updating...' : 'Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Settings;
