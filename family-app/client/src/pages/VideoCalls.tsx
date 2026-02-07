import React, { useState, useEffect, useRef } from 'react';
import Layout from '../components/Layout';
import { colors } from '../styles/colors';
import { useAuth } from '../context/AuthContext';
import { FaVideo, FaPhone, FaMicrophone, FaDesktop, FaUsers, FaTimes } from 'react-icons/fa';
import { FiCopy, FiLogIn, FiVideoOff, FiMicOff } from 'react-icons/fi';
import axios from 'axios';
import { API_URL } from '../config/api';

const VideoCalls: React.FC = () => {
  const { user } = useAuth();
  const [roomName, setRoomName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [inCall, setInCall] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [currentRoomCode, setCurrentRoomCode] = useState('');
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    // Update video element when stream changes
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
      videoRef.current.play().catch(err => {
        console.error('Error playing video:', err);
      });
      
      // Ensure stream tracks stay active
      stream.getTracks().forEach(track => {
        if (track.readyState === 'ended') {
          console.warn('Track ended, attempting to restart');
        }
        track.onended = () => {
          console.warn('Track ended unexpectedly');
        };
      });
    }
    
    return () => {
      // Don't stop tracks on unmount if still in call
      if (!inCall && stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream, inCall]);

  const generateRoomCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const startMediaStream = async () => {
    try {
      console.log('Requesting camera and microphone access...');
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: true
      });
      console.log('Media stream obtained successfully');
      setStream(mediaStream);
      return true;
    } catch (err: any) {
      console.error('Error accessing media devices:', err);
      let errorMessage = 'Could not access camera/microphone. ';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMessage += 'Please grant camera and microphone permissions in your browser settings.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMessage += 'No camera or microphone found. Please connect a device.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        errorMessage += 'Camera or microphone is already in use by another application.';
      } else {
        errorMessage += 'Please check your device settings and try again.';
      }
      
      setError(errorMessage);
      return false;
    }
  };

  const createRoom = async () => {
    if (!roomName.trim()) {
      setError('Please enter a room name');
      return;
    }

    setLoading(true);
    setError('');

    const mediaStarted = await startMediaStream();
    if (!mediaStarted) {
      setLoading(false);
      return;
    }

    const code = generateRoomCode();
    setCurrentRoomCode(code);
    setInCall(true);
    setLoading(false);
  };

  const joinRoom = async () => {
    if (!joinCode.trim()) {
      setError('Please enter a room code');
      return;
    }

    setLoading(true);
    setError('');

    const mediaStarted = await startMediaStream();
    if (!mediaStarted) {
      setLoading(false);
      return;
    }

    setCurrentRoomCode(joinCode.trim().toUpperCase());
    setInCall(true);
    setLoading(false);
  };

  const leaveCall = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setInCall(false);
    setRoomName('');
    setJoinCode('');
    setCurrentRoomCode('');
    setVideoEnabled(true);
    setAudioEnabled(true);
  };

  const toggleVideo = () => {
    if (stream) {
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setVideoEnabled(videoTrack.enabled);
      }
    }
  };

  const toggleAudio = () => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setAudioEnabled(audioTrack.enabled);
      }
    }
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(currentRoomCode);
    alert('Room code copied to clipboard!');
  };

  return (
    <Layout>
      <div>
        <h2 style={{ fontSize: '24px', color: colors.title, margin: '0 0 24px 0' }}>
          Video Calls
        </h2>

        {error && (
          <div style={{
            padding: '16px',
            background: '#fee',
            border: '1px solid #fcc',
            borderRadius: '8px',
            color: '#c33',
            marginBottom: '24px'
          }}>
            {error}
          </div>
        )}

        {!inCall ? (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))',
            gap: '24px'
          }}>
            {/* Create New Room */}
            <div style={{
              background: colors.cardBg,
              padding: '32px',
              borderRadius: '12px',
              border: `1px solid ${colors.border}`
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: colors.primarySoft,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <FaVideo size={28} color={colors.primary} />
              </div>
              <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 8px 0' }}>
                Create Video Room
              </h3>
              <p style={{ color: colors.muted, fontSize: '14px', margin: '0 0 20px 0' }}>
                Start a new video call and share the room code with family
              </p>
              <input
                type="text"
                placeholder="Enter room name (e.g., Family Meeting)"
                value={roomName}
                onChange={(e) => setRoomName(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && createRoom()}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  fontSize: '15px',
                  outline: 'none',
                  marginBottom: '12px'
                }}
              />
              <button
                onClick={createRoom}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: loading ? colors.muted : colors.primary,
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <FaVideo size={16} />
                {loading ? 'Creating Room...' : 'Create Room'}
              </button>
            </div>

            {/* Join Existing Room */}
            <div style={{
              background: colors.cardBg,
              padding: '32px',
              borderRadius: '12px',
              border: `1px solid ${colors.border}`
            }}>
              <div style={{
                width: '60px',
                height: '60px',
                background: colors.accentSoft,
                borderRadius: '12px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px'
              }}>
                <FaUsers size={28} color={colors.accentGold} />
              </div>
              <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 8px 0' }}>
                Join with Code
              </h3>
              <p style={{ color: colors.muted, fontSize: '14px', margin: '0 0 20px 0' }}>
                Enter the 6-digit room code to join an existing call
              </p>
              <input
                type="text"
                placeholder="Enter 6-digit room code"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyPress={(e) => e.key === 'Enter' && joinRoom()}
                maxLength={6}
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `1px solid ${colors.border}`,
                  borderRadius: '8px',
                  fontSize: '18px',
                  outline: 'none',
                  marginBottom: '12px',
                  textAlign: 'center',
                  letterSpacing: '4px',
                  fontFamily: 'monospace',
                  fontWeight: '600'
                }}
              />
              <button
                onClick={joinRoom}
                disabled={loading}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: loading ? colors.muted : colors.accentGold,
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '15px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <FaUsers size={16} />
                {loading ? 'Joining...' : 'Join Room'}
              </button>
            </div>

            {/* Features */}
            <div style={{
              background: colors.cardBg,
              padding: '32px',
              borderRadius: '12px',
              border: `1px solid ${colors.border}`
            }}>
              <h3 style={{ fontSize: '20px', color: colors.title, margin: '0 0 20px 0' }}>
                Features
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {[
                  { icon: FaVideo, label: 'HD Video Quality', color: colors.primary },
                  { icon: FaMicrophone, label: 'Crystal Clear Audio', color: '#10B981' },
                  { icon: FaDesktop, label: 'Screen Sharing', color: '#F59E0B' },
                  { icon: FaUsers, label: 'Multiple Participants', color: '#8B5CF6' }
                ].map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <div key={index} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '12px',
                      background: colors.sectionBg,
                      borderRadius: '8px'
                    }}>
                      <div style={{
                        width: '36px',
                        height: '36px',
                        background: `${feature.color}20`,
                        borderRadius: '8px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}>
                        <Icon color={feature.color} size={16} />
                      </div>
                      <span style={{ color: colors.title, fontSize: '14px', fontWeight: '500' }}>
                        {feature.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div style={{
            background: colors.cardBg,
            borderRadius: '12px',
            border: `1px solid ${colors.border}`,
            overflow: 'hidden'
          }}>
            {/* Room Header with Code */}
            <div style={{
              padding: '16px 24px',
              background: colors.sectionBg,
              borderBottom: `1px solid ${colors.border}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <h3 style={{ margin: '0 0 4px 0', color: colors.title, fontSize: '18px' }}>
                  {roomName || 'Video Call Room'}
                </h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <p style={{ margin: 0, color: colors.muted, fontSize: '13px' }}>
                    Room Code:
                  </p>
                  <div style={{
                    background: colors.primarySoft,
                    padding: '6px 12px',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <span style={{
                      color: colors.primary,
                      fontSize: '16px',
                      fontWeight: '700',
                      fontFamily: 'monospace',
                      letterSpacing: '2px'
                    }}>
                      {currentRoomCode}
                    </span>
                    <button
                      onClick={copyRoomCode}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        color: colors.primary,
                        padding: '4px'
                      }}
                      title="Copy room code"
                    >
                      <FiCopy size={14} />
                    </button>
                  </div>
                </div>
              </div>
              <button
                onClick={leaveCall}
                style={{
                  padding: '10px 20px',
                  background: colors.error,
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '14px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                <FaTimes size={14} />
                Leave Call
              </button>
            </div>

            {/* Video Display */}
            <div style={{ 
              height: '600px', 
              background: '#000',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {stream ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: 'scaleX(-1)', // Mirror effect
                    background: '#000'
                  }}
                />
              ) : (
                <div style={{
                  textAlign: 'center',
                  color: 'white'
                }}>
                  <FaVideo size={64} style={{ marginBottom: '16px', opacity: 0.5 }} />
                  <p style={{ margin: 0, fontSize: '18px' }}>Camera is off</p>
                </div>
              )}
              
              {/* Video Controls Overlay */}
              <div style={{
                position: 'absolute',
                bottom: '24px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '12px',
                background: 'rgba(0,0,0,0.7)',
                padding: '12px 24px',
                borderRadius: '50px',
                backdropFilter: 'blur(10px)'
              }}>
                <button
                  onClick={toggleVideo}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: 'none',
                    background: videoEnabled ? 'rgba(255,255,255,0.2)' : colors.error,
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  title={videoEnabled ? 'Turn off camera' : 'Turn on camera'}
                >
                  {videoEnabled ? <FaVideo size={20} /> : <FiVideoOff size={20} />}
                </button>
                
                <button
                  onClick={toggleAudio}
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    border: 'none',
                    background: audioEnabled ? 'rgba(255,255,255,0.2)' : colors.error,
                    color: 'white',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s'
                  }}
                  title={audioEnabled ? 'Mute microphone' : 'Unmute microphone'}
                >
                  {audioEnabled ? <FaMicrophone size={20} /> : <FiMicOff size={20} />}
                </button>
              </div>

              {/* Participant Info */}
              <div style={{
                position: 'absolute',
                top: '24px',
                left: '24px',
                background: 'rgba(0,0,0,0.7)',
                padding: '12px 16px',
                borderRadius: '8px',
                backdropFilter: 'blur(10px)'
              }}>
                <p style={{ 
                  margin: 0, 
                  color: 'white', 
                  fontSize: '14px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <FaUsers size={14} />
                  {user?.firstName} {user?.lastName}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default VideoCalls;
