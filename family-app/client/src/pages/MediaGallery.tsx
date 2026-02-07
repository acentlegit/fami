import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { colors } from '../styles/colors';
import api, { getApiUrl } from '../config/api';
import { FaPlus, FaDownload, FaTrash, FaImages, FaVideo, FaTimes, FaUpload } from 'react-icons/fa';
import { FaGoogleDrive } from 'react-icons/fa6';

const MediaGallery: React.FC = () => {
  const [media, setMedia] = useState<any[]>([]);
  const [families, setFamilies] = useState<any[]>([]);
  const [selectedFamilyId, setSelectedFamilyId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'image' | 'video'>('all');
  const [useGoogleDrive] = useState(true); // Always use Google Drive
  const [googleDriveConnected, setGoogleDriveConnected] = useState(false);
  const [googleDriveConfigured, setGoogleDriveConfigured] = useState(false);
  const [uploadingToDrive, setUploadingToDrive] = useState(false);
  const [showDriveUploadModal, setShowDriveUploadModal] = useState(false);
  const [selectedDriveFiles, setSelectedDriveFiles] = useState<File[]>([]);
  const [showMediaViewer, setShowMediaViewer] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<any>(null);

  useEffect(() => {
    fetchFamilies();
    checkGoogleDriveStatus();
    
    // Check for OAuth callback messages
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('googleDriveConnected') === 'true') {
      setGoogleDriveConnected(true);
      alert('Google Drive connected successfully!');
      window.history.replaceState({}, '', window.location.pathname);
    }
    if (urlParams.get('googleDriveError') === 'true') {
      const errorMessage = urlParams.get('message') || 'Failed to connect Google Drive. Please try again.';
      alert(`Google Drive Connection Failed: ${decodeURIComponent(errorMessage)}`);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const checkGoogleDriveStatus = async () => {
    try {
      const response = await api.get('/google-drive/status');
      setGoogleDriveConnected(response.data.isConnected || false);
      setGoogleDriveConfigured(response.data.isConfigured || false);
      console.log('✅ Google Drive Status Check:', {
        isConnected: response.data.isConnected,
        isConfigured: response.data.isConfigured,
        fullResponse: response.data
      });
    } catch (error: any) {
      console.error('❌ Error checking Google Drive status:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      // Set defaults if status check fails
      setGoogleDriveConnected(false);
      // If it's a 400 error, it's not configured. Otherwise, assume it might be (will check on click)
      if (error.response?.status === 400) {
        setGoogleDriveConfigured(false);
        console.warn('⚠️ Google Drive not configured (400 error)');
      } else {
        // For network errors or other errors, still show button (will check on click)
        // Assume configured so button is visible
        setGoogleDriveConfigured(true);
        console.warn('⚠️ Could not verify Google Drive status, but showing button anyway');
      }
    }
  };


  const handleConnectGoogleDrive = async () => {
    try {
      const response = await api.get('/google-drive/auth-url');
      window.location.href = response.data.authUrl;
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to connect Google Drive');
    }
  };

  const handleDisconnectGoogleDrive = async () => {
    if (!window.confirm('Are you sure you want to disconnect Google Drive?')) return;
    
    try {
      await api.post('/google-drive/disconnect');
      setGoogleDriveConnected(false);
      alert('Google Drive disconnected successfully');
    } catch (error: any) {
      alert(error.response?.data?.message || 'Failed to disconnect Google Drive');
    }
  };

  const handleDriveFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedDriveFiles(files);
  };

  const handleUploadToGoogleDrive = async () => {
    if (!googleDriveConnected) {
      alert('Please connect Google Drive first');
      return;
    }

    if (selectedDriveFiles.length === 0) {
      alert('Please select files to upload');
      return;
    }

    setUploadingToDrive(true);
    try {
      const uploadPromises = selectedDriveFiles.map(async (file) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post('/google-drive/upload', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });

        return response.data;
      });

      const results = await Promise.all(uploadPromises);
      alert(`Successfully uploaded ${results.length} file(s) to Google Drive!`);
      setShowDriveUploadModal(false);
      setSelectedDriveFiles([]);
      fetchMedia(); // Refresh media gallery
    } catch (error: any) {
      console.error('Error uploading to Google Drive:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Error uploading to Google Drive';
      alert(`Upload failed: ${errorMessage}`);
    } finally {
      setUploadingToDrive(false);
    }
  };

  useEffect(() => {
    if (selectedFamilyId) {
      fetchMedia();
    }
  }, [selectedFamilyId]);

  const fetchFamilies = async () => {
    try {
      const response = await api.get('/families');
      setFamilies(response.data.data);
      if (response.data.data.length > 0) {
        setSelectedFamilyId(response.data.data[0]._id);
      }
    } catch (error) {
      console.error('Error fetching families:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMedia = async () => {
    if (!selectedFamilyId) return;
    
    setLoading(true);
    try {
      const response = await api.get(`/media/${selectedFamilyId}${filter !== 'all' ? `?type=${filter}` : ''}`);
      const mediaData = response.data.data || [];
      
      // Fix URLs for local storage files
      const fixedMedia = mediaData.map((item: any) => {
        if (item.url) {
          const originalUrl = item.url;
          
          // If URL is relative, make it absolute
          if (item.url.startsWith('/uploads/')) {
            const apiUrl = getApiUrl();
            const baseUrl = apiUrl.replace('/api', '');
            item.url = `${baseUrl}${item.url}`;
            console.log(`Fixed URL: ${originalUrl} -> ${item.url}`);
          } else if (item.url.startsWith('uploads/')) {
            const apiUrl = getApiUrl();
            const baseUrl = apiUrl.replace('/api', '');
            item.url = `${baseUrl}/${item.url}`;
            console.log(`Fixed URL: ${originalUrl} -> ${item.url}`);
          } else if (item.filename && !item.url.startsWith('http://') && !item.url.startsWith('https://') && !item.url.startsWith('data:') && !item.url.includes('drive.google.com')) {
            // If it's just a filename, construct full URL
            const apiUrl = getApiUrl();
            const baseUrl = apiUrl.replace('/api', '');
            item.url = `${baseUrl}/uploads/${item.filename}`;
            console.log(`Fixed URL from filename: ${item.filename} -> ${item.url}`);
          }
          
          // Fix thumbnail URL too
          if (item.thumbnail) {
            if (item.thumbnail.startsWith('/uploads/')) {
              const apiUrl = getApiUrl();
              const baseUrl = apiUrl.replace('/api', '');
              item.thumbnail = `${baseUrl}${item.thumbnail}`;
            } else if (item.thumbnail.startsWith('uploads/')) {
              const apiUrl = getApiUrl();
              const baseUrl = apiUrl.replace('/api', '');
              item.thumbnail = `${baseUrl}/${item.thumbnail}`;
            } else if (item.filename && !item.thumbnail.startsWith('http')) {
              const apiUrl = getApiUrl();
              const baseUrl = apiUrl.replace('/api', '');
              item.thumbnail = `${baseUrl}/uploads/${item.filename}`;
            }
          } else if (item.filename) {
            // Use same URL as main image for thumbnail
            item.thumbnail = item.url;
          }
        } else if (item.filename) {
          // If no URL but has filename, construct URL
          const apiUrl = getApiUrl();
          const baseUrl = apiUrl.replace('/api', '');
          item.url = `${baseUrl}/uploads/${item.filename}`;
          item.thumbnail = item.url;
          console.log(`Constructed URL from filename: ${item.filename} -> ${item.url}`);
        }
        
        return item;
      });
      
      console.log('Media fetched:', fixedMedia.length, 'items');
      setMedia(fixedMedia);
    } catch (error) {
      console.error('Error fetching media:', error);
      setMedia([]);
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(files);
  };

  const handleUpload = async () => {
    if (!selectedFamilyId) {
      alert('Please select a family first');
      return;
    }
    
    if (selectedFiles.length === 0) {
      alert('Please select at least one file to upload');
      return;
    }

    setUploading(true);
    try {
      console.log('Starting upload...', selectedFiles.length, 'files');
      const formData = new FormData();
      
      // Append files
      selectedFiles.forEach((file) => {
        formData.append('media', file);
      });
      
      // Append Google Drive preference
      formData.append('useGoogleDrive', useGoogleDrive ? 'true' : 'false');

      console.log('Sending request to:', `/media/${selectedFamilyId}`);
      const response = await api.post(`/media/${selectedFamilyId}`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        console.log('Upload successful:', response.data);
        alert(`Successfully uploaded ${selectedFiles.length} file(s)!`);
        setShowUploadModal(false);
        setSelectedFiles([]);
        fetchMedia();
      } else {
        throw new Error(response.data.message || 'Upload failed');
      }
    } catch (error: any) {
      console.error('Error uploading media:', error);
      console.error('Error response:', error.response?.data);
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error || 
                          error.message || 
                          'Error uploading media. Please try again.';
      alert(`Upload failed: ${errorMessage}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (mediaId: string) => {
    if (!window.confirm('Are you sure you want to delete this media?')) return;

    try {
      await api.delete(`/media/${mediaId}`);
      fetchMedia();
    } catch (error) {
      console.error('Error deleting media:', error);
      alert('Error deleting media. Please try again.');
    }
  };

  const filteredMedia = media.filter(item => {
    if (filter === 'all') return true;
    return item.type === filter;
  });

  if (loading && !selectedFamilyId) {
    return (
      <Layout>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
          <div className="spinner" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout selectedFamily={families.find(f => f._id === selectedFamilyId)}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '24px', color: colors.title, margin: '0 0 8px 0' }}>Media Gallery</h2>
            <p style={{ color: colors.muted, margin: 0 }}>Browse and manage your family photos and videos</p>
          </div>
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {/* Always show Google Drive button - check configuration on click */}
            <button
              onClick={async () => {
                if (!googleDriveConfigured) {
                  // Try to check status again
                  await checkGoogleDriveStatus();
                  if (!googleDriveConfigured) {
                    alert('Google Drive is not configured. Please check server .env file has GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.');
                    return;
                  }
                }
                if (googleDriveConnected) {
                  handleDisconnectGoogleDrive();
                } else {
                  handleConnectGoogleDrive();
                }
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: googleDriveConnected ? colors.accentGold : '#4285F4',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                opacity: googleDriveConfigured ? 1 : 0.7
              }}
              title={!googleDriveConfigured ? 'Google Drive not configured. Check server .env file.' : ''}
            >
              <FaGoogleDrive />
              {googleDriveConnected ? 'Disconnect Drive' : 'Connect Drive'}
            </button>
            {googleDriveConnected && googleDriveConfigured && (
              <button
                onClick={() => setShowDriveUploadModal(true)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '12px 24px',
                  background: '#4285F4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                <FaGoogleDrive /> Upload to Google Drive
              </button>
            )}
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '12px 24px',
                background: colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              <FaPlus /> Upload Media
            </button>
          </div>
        </div>

        {/* Family Selector */}
        <div style={{
          background: colors.cardBg,
          padding: '16px',
          borderRadius: '12px',
          border: `1px solid ${colors.border}`,
          marginBottom: '24px'
        }}>
          <label style={{ display: 'block', color: colors.body, fontWeight: '600', marginBottom: '8px' }}>
            Select Family
          </label>
          <select
            value={selectedFamilyId}
            onChange={(e) => setSelectedFamilyId(e.target.value)}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: `1px solid ${colors.border}`,
              borderRadius: '8px',
              fontSize: '15px',
              outline: 'none',
              background: colors.cardBg,
              color: colors.body
            }}
          >
            {families.map((family) => (
              <option key={family._id} value={family._id}>
                {family.name}
              </option>
            ))}
          </select>
        </div>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex',
          gap: '12px',
          marginBottom: '24px',
          borderBottom: `1px solid ${colors.border}`,
          paddingBottom: '12px'
        }}>
          <button
            onClick={() => setFilter('all')}
            style={{
              padding: '8px 20px',
              background: filter === 'all' ? colors.primarySoft : 'transparent',
              color: filter === 'all' ? colors.primary : colors.body,
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            All Media
          </button>
          <button
            onClick={() => setFilter('image')}
            style={{
              padding: '8px 20px',
              background: filter === 'image' ? colors.primarySoft : 'transparent',
              color: filter === 'image' ? colors.primary : colors.body,
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <FaImages /> Photos
          </button>
          <button
            onClick={() => setFilter('video')}
            style={{
              padding: '8px 20px',
              background: filter === 'video' ? colors.primarySoft : 'transparent',
              color: filter === 'video' ? colors.primary : colors.body,
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <FaVideo /> Videos
          </button>
        </div>

        {/* Media Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '60px 0' }}>
            <div className="spinner" />
          </div>
        ) : filteredMedia.length > 0 ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            {filteredMedia.map((item) => (
              <div
                key={item._id}
                style={{
                  background: colors.cardBg,
                  borderRadius: '12px',
                  border: `1px solid ${colors.border}`,
                  overflow: 'hidden',
                  position: 'relative'
                }}
              >
                {item.type === 'image' ? (
                  <div style={{
                    height: '200px',
                    width: '100%',
                    backgroundColor: colors.sectionBg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    cursor: 'pointer'
                  }}
                  onClick={() => {
                    if (item.url) {
                      setSelectedMedia(item);
                      setShowMediaViewer(true);
                    }
                  }}
                  >
                    {item.url ? (
                      <img
                        src={item.url}
                        alt={item.memoryTitle || 'Photo'}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block'
                        }}
                        onError={(e) => {
                          console.error('Image load error for URL:', item.url);
                          // Try to fix the URL and reload
                          const currentUrl = item.url;
                          if (currentUrl && !currentUrl.startsWith('http://') && !currentUrl.startsWith('https://')) {
                            // Try with API base URL
                            const apiUrl = getApiUrl();
                            const baseUrl = apiUrl.replace('/api', '');
                            const fixedUrl = `${baseUrl}/uploads/${currentUrl}`;
                            console.log('Trying fixed URL:', fixedUrl);
                            e.currentTarget.src = fixedUrl;
                            return;
                          }
                          // If still fails, show error
                          e.currentTarget.style.display = 'none';
                          const parent = e.currentTarget.parentElement;
                          if (parent) {
                            const errorDiv = document.createElement('div');
                            errorDiv.style.cssText = 'color: #999; padding: 20px; text-align: center; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center;';
                            errorDiv.textContent = 'Image not available';
                            parent.appendChild(errorDiv);
                          }
                        }}
                        onLoad={() => {
                          console.log('Image loaded successfully:', item.url);
                        }}
                      />
                    ) : (
                      <span style={{ color: colors.muted, fontSize: '14px' }}>No image</span>
                    )}
                  </div>
                ) : (
                  <video
                    src={item.url}
                    style={{
                      width: '100%',
                      height: '200px',
                      objectFit: 'cover'
                    }}
                    controls
                  />
                )}

                <div style={{ padding: '12px' }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}>
                    <div style={{ flex: 1 }}>
                      <p style={{
                        fontSize: '13px',
                        color: colors.body,
                        margin: '0 0 4px 0',
                        fontWeight: '500'
                      }}>
                        {item.memoryTitle || 'Untitled'}
                      </p>
                      <p style={{
                        fontSize: '11px',
                        color: colors.muted,
                        margin: 0
                      }}>
                        {new Date(item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (item.url) {
                            const link = document.createElement('a');
                            link.href = item.url;
                            link.download = item.filename || 'photo';
                            link.target = '_blank';
                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }
                        }}
                        style={{
                          padding: '6px',
                          background: colors.primarySoft,
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <FaDownload size={12} color={colors.primary} />
                      </button>
                      <button
                        onClick={() => handleDelete(item._id)}
                        style={{
                          padding: '6px',
                          background: '#FEE2E2',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer'
                        }}
                      >
                        <FaTrash size={12} color="#DC2626" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Type Badge */}
                <div style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  background: 'rgba(0,0,0,0.7)',
                  color: 'white',
                  padding: '4px 10px',
                  borderRadius: '12px',
                  fontSize: '11px',
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px'
                }}>
                  {item.type === 'image' ? <FaImages size={10} /> : <FaVideo size={10} />}
                  {item.type === 'image' ? 'Photo' : 'Video'}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            background: colors.cardBg,
            padding: '60px',
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            textAlign: 'center'
          }}>
            <div style={{ fontSize: '64px', marginBottom: '16px' }}>📷</div>
            <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 8px 0' }}>
              No media yet
            </h3>
            <p style={{ color: colors.muted, margin: '0 0 24px 0' }}>
              Upload photos and videos to start building your family gallery
            </p>
            <button
              onClick={() => setShowUploadModal(true)}
              style={{
                padding: '12px 24px',
                background: colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer'
              }}
            >
              Upload First Media
            </button>
          </div>
        )}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          overflow: 'auto',
          padding: '20px'
        }}>
          <div style={{
            background: colors.cardBg,
            padding: '32px',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', color: colors.title, margin: 0 }}>
                Upload Media
              </h2>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFiles([]);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                <FaTimes size={20} color={colors.muted} />
              </button>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '60px 40px',
                border: `2px dashed ${colors.border}`,
                borderRadius: '12px',
                cursor: 'pointer',
                background: colors.sectionBg,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = colors.primary;
                e.currentTarget.style.background = colors.primarySoft;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.background = colors.sectionBg;
              }}
              >
                <FaUpload size={48} color={colors.primary} style={{ marginBottom: '16px' }} />
                <span style={{ color: colors.title, fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
                  Click to upload or drag and drop
                </span>
                <span style={{ color: colors.muted, fontSize: '14px' }}>
                  Photos (JPG, PNG) or Videos (MP4, MOV)
                </span>
                <span style={{ color: colors.muted, fontSize: '12px', marginTop: '4px' }}>
                  Maximum 10 files at once
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {googleDriveConfigured && (
              <div style={{ marginBottom: '24px', padding: '16px', background: colors.sectionBg, borderRadius: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                    <FaGoogleDrive size={20} color={googleDriveConnected ? '#4285F4' : colors.muted} />
                    <span style={{ color: colors.body, fontSize: '14px', fontWeight: '600' }}>
                      Google Drive Storage {googleDriveConnected ? '(Connected)' : '(Not Connected)'}
                    </span>
                  </div>
                </div>
                <p style={{ color: colors.muted, fontSize: '12px', margin: '8px 0 0 28px' }}>
                  {googleDriveConnected 
                    ? 'All media will be stored in your Google Drive' 
                    : 'Media will be stored locally. Connect Google Drive for cloud storage.'}
                </p>
              </div>
            )}

            {selectedFiles.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <p style={{ color: colors.body, fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>
                  {selectedFiles.length} file(s) selected:
                </p>
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  background: colors.sectionBg,
                  padding: '12px',
                  borderRadius: '8px'
                }}>
                  {selectedFiles.map((file, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px',
                        background: colors.cardBg,
                        borderRadius: '6px',
                        marginBottom: index < selectedFiles.length - 1 ? '8px' : 0
                      }}
                    >
                      {file.type.startsWith('video') ? (
                        <FaVideo size={16} color={colors.primary} />
                      ) : (
                        <FaImages size={16} color={colors.primary} />
                      )}
                      <span style={{ flex: 1, fontSize: '13px', color: colors.body }}>
                        {file.name}
                      </span>
                      <span style={{ fontSize: '12px', color: colors.muted }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowUploadModal(false);
                  setSelectedFiles([]);
                }}
                style={{
                  padding: '12px 24px',
                  background: colors.sectionBg,
                  color: colors.body,
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUpload}
                disabled={uploading || selectedFiles.length === 0}
                style={{
                  padding: '12px 24px',
                  background: uploading || selectedFiles.length === 0 ? colors.muted : colors.primary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: uploading || selectedFiles.length === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                {uploading ? 'Uploading...' : `Upload ${selectedFiles.length} File(s)`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Google Drive Upload Modal */}
      {showDriveUploadModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          overflow: 'auto',
          padding: '20px'
        }}>
          <div style={{
            background: colors.cardBg,
            padding: '32px',
            borderRadius: '12px',
            width: '100%',
            maxWidth: '600px',
            maxHeight: '90vh',
            overflow: 'auto'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '24px', color: colors.title, margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FaGoogleDrive color="#4285F4" /> Upload to Google Drive
              </h2>
              <button
                onClick={() => {
                  setShowDriveUploadModal(false);
                  setSelectedDriveFiles([]);
                }}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px'
                }}
              >
                <FaTimes size={20} color={colors.muted} />
              </button>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '60px 40px',
                border: `2px dashed ${colors.border}`,
                borderRadius: '12px',
                cursor: 'pointer',
                background: colors.sectionBg,
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#4285F4';
                e.currentTarget.style.background = '#E8F0FE';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = colors.border;
                e.currentTarget.style.background = colors.sectionBg;
              }}
              >
                <FaGoogleDrive size={48} color="#4285F4" style={{ marginBottom: '16px' }} />
                <span style={{ color: colors.title, fontSize: '16px', fontWeight: '600', marginBottom: '8px' }}>
                  Click to select files for Google Drive
                </span>
                <span style={{ color: colors.muted, fontSize: '14px' }}>
                  Photos (JPG, PNG) or Videos (MP4, MOV)
                </span>
                <span style={{ color: colors.muted, fontSize: '12px', marginTop: '4px' }}>
                  Maximum 10 files at once
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/*,video/*"
                  onChange={handleDriveFileSelect}
                  style={{ display: 'none' }}
                />
              </label>
            </div>

            {selectedDriveFiles.length > 0 && (
              <div style={{ marginBottom: '24px' }}>
                <p style={{ color: colors.body, fontSize: '14px', fontWeight: '600', marginBottom: '12px' }}>
                  {selectedDriveFiles.length} file(s) selected:
                </p>
                <div style={{
                  maxHeight: '200px',
                  overflowY: 'auto',
                  background: colors.sectionBg,
                  padding: '12px',
                  borderRadius: '8px'
                }}>
                  {selectedDriveFiles.map((file, index) => (
                    <div
                      key={index}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '8px',
                        background: colors.cardBg,
                        borderRadius: '6px',
                        marginBottom: index < selectedDriveFiles.length - 1 ? '8px' : 0
                      }}
                    >
                      {file.type.startsWith('video') ? (
                        <FaVideo size={16} color="#4285F4" />
                      ) : (
                        <FaImages size={16} color="#4285F4" />
                      )}
                      <span style={{ flex: 1, fontSize: '13px', color: colors.body }}>
                        {file.name}
                      </span>
                      <span style={{ fontSize: '12px', color: colors.muted }}>
                        {(file.size / 1024 / 1024).toFixed(2)} MB
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => {
                  setShowDriveUploadModal(false);
                  setSelectedDriveFiles([]);
                }}
                style={{
                  padding: '12px 24px',
                  background: colors.sectionBg,
                  color: colors.body,
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleUploadToGoogleDrive}
                disabled={uploadingToDrive || selectedDriveFiles.length === 0}
                style={{
                  padding: '12px 24px',
                  background: uploadingToDrive || selectedDriveFiles.length === 0 ? colors.muted : '#4285F4',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: uploadingToDrive || selectedDriveFiles.length === 0 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {uploadingToDrive ? 'Uploading...' : (
                  <>
                    <FaGoogleDrive /> Upload {selectedDriveFiles.length} File(s) to Drive
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Photo Viewer Modal */}
      {showMediaViewer && selectedMedia && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.95)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '20px'
          }}
          onClick={() => {
            setShowMediaViewer(false);
            setSelectedMedia(null);
          }}
        >
          <div
            style={{
              position: 'relative',
              maxWidth: '90vw',
              maxHeight: '90vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => {
                setShowMediaViewer(false);
                setSelectedMedia(null);
              }}
              style={{
                position: 'absolute',
                top: '-40px',
                right: '0',
                background: 'rgba(255,255,255,0.2)',
                border: 'none',
                borderRadius: '50%',
                width: '40px',
                height: '40px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                color: 'white',
                fontSize: '24px'
              }}
            >
              <FaTimes />
            </button>
            {selectedMedia.type === 'image' ? (
              <img
                src={selectedMedia.url}
                alt={selectedMedia.memoryTitle || 'Photo'}
                style={{
                  maxWidth: '100%',
                  maxHeight: '85vh',
                  objectFit: 'contain',
                  borderRadius: '8px'
                }}
                onError={(e) => {
                  console.error('Image load error in viewer:', selectedMedia.url);
                  e.currentTarget.src = '';
                  e.currentTarget.alt = 'Image not available';
                }}
              />
            ) : (
              <video
                src={selectedMedia.url}
                controls
                style={{
                  maxWidth: '100%',
                  maxHeight: '85vh',
                  borderRadius: '8px'
                }}
              />
            )}
            <div style={{ marginTop: '16px', color: 'white', textAlign: 'center' }}>
              <p style={{ margin: '0 0 8px 0', fontSize: '18px', fontWeight: '600' }}>
                {selectedMedia.memoryTitle || 'Untitled'}
              </p>
              <p style={{ margin: 0, fontSize: '14px', opacity: 0.8 }}>
                {new Date(selectedMedia.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default MediaGallery;
