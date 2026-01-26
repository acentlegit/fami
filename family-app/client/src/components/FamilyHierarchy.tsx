import React, { useState } from 'react';
import { colors } from '../styles/colors';
import { FaEdit, FaTrash, FaPlus, FaUpload, FaTimes } from 'react-icons/fa';

interface Member {
  _id: string;
  firstName: string;
  lastName: string;
  photo?: string;
  gender: string;
  relationship: string;
  generation: number;
  father?: any;
  mother?: any;
  spouse?: any;
}

interface Props {
  members: Member[];
  onEdit: (member: Member) => void;
  onDelete: (memberId: string) => void;
}

const FamilyHierarchy: React.FC<Props> = ({ members, onEdit, onDelete }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedPosition, setSelectedPosition] = useState<string>('');

  // Find specific family members by relationship
  const findMember = (relationship: string) => {
    return members.find(m => m.relationship.toLowerCase() === relationship.toLowerCase());
  };

  // Render a single member card
  const renderMemberCard = (
    member: Member | undefined,
    label: string,
    bgColor: string,
    position: string,
    size: 'small' | 'medium' | 'large' = 'medium'
  ) => {
    const cardWidth = size === 'large' ? '140px' : size === 'medium' ? '120px' : '100px';
    const cardHeight = size === 'large' ? '160px' : size === 'medium' ? '140px' : '120px';
    const photoSize = size === 'large' ? '70px' : size === 'medium' ? '60px' : '50px';
    const fontSize = size === 'large' ? '13px' : size === 'medium' ? '12px' : '11px';

    if (!member) {
      // Empty slot with + button
      return (
        <div
          onClick={() => {
            setSelectedPosition(position);
            setShowAddModal(true);
          }}
          style={{
            width: cardWidth,
            height: cardHeight,
            background: 'white',
            border: `3px dashed ${bgColor}`,
            borderRadius: '8px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'scale(1.05)';
            e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'scale(1)';
            e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)';
          }}
        >
          <div style={{
            width: '50px',
            height: '50px',
            borderRadius: '50%',
            background: bgColor,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '8px'
          }}>
            <FaPlus size={24} color="white" />
          </div>
          <div style={{
            fontSize: '11px',
            color: colors.muted,
            fontWeight: '600',
            textAlign: 'center'
          }}>
            Add {label}
          </div>
        </div>
      );
    }

    return (
      <div
        style={{
          width: cardWidth,
          height: cardHeight,
          background: bgColor,
          borderRadius: '8px',
          padding: '12px 8px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          position: 'relative',
          boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
          transition: 'all 0.3s',
          cursor: 'pointer'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 8px 20px rgba(0,0,0,0.3)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.2)';
        }}
      >
        {/* Photo */}
        <div style={{
          width: photoSize,
          height: photoSize,
          borderRadius: '8px',
          background: member.photo ? `url(${member.photo})` : 'rgba(255,255,255,0.3)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          marginBottom: '8px',
          border: '3px solid white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden'
        }}>
          {!member.photo && (
            <div style={{
              fontSize: '24px',
              color: 'white',
              fontWeight: '700'
            }}>
              {member.firstName?.[0]}{member.lastName?.[0]}
            </div>
          )}
          
          {/* Upload photo button */}
          <label style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            background: 'rgba(0,0,0,0.7)',
            padding: '4px',
            borderRadius: '4px 0 0 0',
            cursor: 'pointer',
            display: 'none'
          }}
          className="upload-btn">
            <FaUpload size={10} color="white" />
            <input type="file" accept="image/*" style={{ display: 'none' }} />
          </label>
        </div>

        {/* Name */}
        <div style={{
          fontSize: fontSize,
          fontWeight: '700',
          color: 'white',
          textAlign: 'center',
          marginBottom: '4px',
          lineHeight: '1.2',
          textShadow: '0 1px 2px rgba(0,0,0,0.2)'
        }}>
          {member.firstName}
          {member.lastName && <><br />{member.lastName}</>}
        </div>

        {/* Label */}
        <div style={{
          fontSize: '10px',
          color: 'rgba(255,255,255,0.9)',
          fontWeight: '600',
          textAlign: 'center'
        }}>
          {label}
        </div>

        {/* Action buttons */}
        <div style={{
          position: 'absolute',
          top: '4px',
          right: '4px',
          display: 'flex',
          gap: '4px',
          opacity: 0,
          transition: 'opacity 0.3s'
        }}
        className="action-buttons">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(member);
            }}
            style={{
              padding: '4px',
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FaEdit size={10} color={bgColor} />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(member._id);
            }}
            style={{
              padding: '4px',
              background: 'rgba(255,255,255,0.9)',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <FaTrash size={10} color="#DC2626" />
          </button>
        </div>
      </div>
    );
  };

  // Get members by relationship
  const me = findMember('Self') || findMember('Me');
  const father = findMember('Father');
  const mother = findMember('Mother');
  
  const paternalGrandfather = findMember("Father's Father") || findMember('Paternal Grandfather');
  const paternalGrandmother = findMember("Father's Mother") || findMember('Paternal Grandmother');
  const maternalGrandfather = findMember("Mother's Father") || findMember('Maternal Grandfather');
  const maternalGrandmother = findMember("Mother's Mother") || findMember('Maternal Grandmother');

  return (
    <div style={{
      padding: '40px 20px',
      background: 'linear-gradient(135deg, #E0F2FE 0%, #F0F9FF 100%)',
      borderRadius: '16px',
      minHeight: '600px',
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Add hover styles */}
      <style>{`
        .action-buttons {
          opacity: 0;
        }
        div:hover > .action-buttons {
          opacity: 1 !important;
        }
        .upload-btn {
          display: none !important;
        }
        div:hover .upload-btn {
          display: block !important;
        }
      `}</style>

      {/* Title */}
      <div style={{
        background: 'linear-gradient(90deg, #D97706 0%, #F59E0B 100%)',
        color: 'white',
        padding: '12px 40px',
        borderRadius: '24px',
        fontSize: '18px',
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: '40px',
        boxShadow: '0 4px 12px rgba(217, 119, 6, 0.3)',
        maxWidth: '400px',
        margin: '0 auto 40px'
      }}>
        My Family Tree Template
      </div>

      {/* Tree Structure */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '40px',
        position: 'relative'
      }}>
        {/* Generation 0: Me */}
        <div style={{ position: 'relative', zIndex: 4 }}>
          {renderMemberCard(me, 'Me', '#10B981', 'me', 'large')}
        </div>

        {/* Connecting line from Me to Parents */}
        <div style={{
          position: 'absolute',
          top: '170px',
          left: '50%',
          width: '3px',
          height: '30px',
          background: '#10B981',
          transform: 'translateX(-50%)',
          zIndex: 1
        }} />

        {/* Generation 1: Parents */}
        <div style={{
          display: 'flex',
          gap: '100px',
          position: 'relative',
          zIndex: 3
        }}>
          {renderMemberCard(father, 'Father', '#10B981', 'father', 'medium')}
          {renderMemberCard(mother, 'Mother', '#F97316', 'mother', 'medium')}
          
          {/* Horizontal line connecting parents */}
          <div style={{
            position: 'absolute',
            top: '70px',
            left: '50%',
            width: '100px',
            height: '3px',
            background: 'linear-gradient(90deg, #10B981 0%, #F97316 100%)',
            transform: 'translateX(-50%)',
            zIndex: 0
          }} />
        </div>

        {/* Connecting lines from Parents to Grandparents */}
        <div style={{
          position: 'absolute',
          top: '340px',
          left: 'calc(50% - 110px)',
          width: '3px',
          height: '30px',
          background: '#10B981',
          zIndex: 1
        }} />
        <div style={{
          position: 'absolute',
          top: '340px',
          left: 'calc(50% + 110px)',
          width: '3px',
          height: '30px',
          background: '#F97316',
          zIndex: 1
        }} />

        {/* Generation 2: Grandparents */}
        <div style={{
          display: 'flex',
          gap: '40px',
          position: 'relative',
          zIndex: 2
        }}>
          {renderMemberCard(paternalGrandfather, "Father's Father", '#10B981', 'paternal-grandfather', 'medium')}
          {renderMemberCard(paternalGrandmother, "Father's Mother", '#F97316', 'paternal-grandmother', 'medium')}
          
          <div style={{ width: '60px' }} />
          
          {renderMemberCard(maternalGrandfather, "Mother's Father", '#10B981', 'maternal-grandfather', 'medium')}
          {renderMemberCard(maternalGrandmother, "Mother's Mother", '#F97316', 'maternal-grandmother', 'medium')}
        </div>

        {/* Connecting lines from Grandparents to Great-Grandparents */}
        <div style={{
          position: 'absolute',
          top: '510px',
          left: 'calc(50% - 190px)',
          width: '3px',
          height: '30px',
          background: '#991B1B',
          zIndex: 1
        }} />
        <div style={{
          position: 'absolute',
          top: '510px',
          left: 'calc(50% - 110px)',
          width: '3px',
          height: '30px',
          background: '#991B1B',
          zIndex: 1
        }} />
        <div style={{
          position: 'absolute',
          top: '510px',
          left: 'calc(50% + 30px)',
          width: '3px',
          height: '30px',
          background: '#991B1B',
          zIndex: 1
        }} />
        <div style={{
          position: 'absolute',
          top: '510px',
          left: 'calc(50% + 110px)',
          width: '3px',
          height: '30px',
          background: '#991B1B',
          zIndex: 1
        }} />

        {/* Generation 3: Great-Grandparents */}
        <div style={{
          display: 'flex',
          gap: '20px',
          position: 'relative',
          zIndex: 1
        }}>
          {renderMemberCard(undefined, "Paternal Great-Grandfather", '#991B1B', 'pg-ggf', 'small')}
          {renderMemberCard(undefined, "Paternal Great-Grandmother", '#C2185B', 'pg-ggm', 'small')}
          {renderMemberCard(undefined, "Paternal Great-Grandfather", '#991B1B', 'pg-ggf2', 'small')}
          {renderMemberCard(undefined, "Paternal Great-Grandmother", '#C2185B', 'pg-ggm2', 'small')}
          {renderMemberCard(undefined, "Maternal Great-Grandfather", '#991B1B', 'mg-ggf', 'small')}
          {renderMemberCard(undefined, "Maternal Great-Grandmother", '#C2185B', 'mg-ggm', 'small')}
          {renderMemberCard(undefined, "Maternal Great-Grandfather", '#991B1B', 'mg-ggf2', 'small')}
          {renderMemberCard(undefined, "Maternal Great-Grandmother", '#C2185B', 'mg-ggm2', 'small')}
        </div>
      </div>

      {/* Author/Date Footer */}
      <div style={{
        background: 'linear-gradient(90deg, #D97706 0%, #F59E0B 100%)',
        color: 'white',
        padding: '8px 24px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '600',
        textAlign: 'center',
        marginTop: '40px',
        maxWidth: '200px',
        margin: '40px auto 0',
        boxShadow: '0 2px 8px rgba(217, 119, 6, 0.3)'
      }}>
        Author/Date
      </div>

      {/* Decorative curved background */}
      <svg
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          width: '100%',
          height: '200px',
          zIndex: 0,
          opacity: 0.3
        }}
        viewBox="0 0 1200 200"
        preserveAspectRatio="none"
      >
        <path
          d="M0,100 Q300,0 600,100 T1200,100 L1200,200 L0,200 Z"
          fill="#10B981"
        />
        <path
          d="M0,120 Q300,40 600,120 T1200,120 L1200,200 L0,200 Z"
          fill="#F97316"
        />
      </svg>

      {/* Add Member Modal */}
      {showAddModal && (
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
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '32px',
            borderRadius: '16px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px'
            }}>
              <h3 style={{ margin: 0, color: colors.title }}>
                Add {selectedPosition}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer'
                }}
              >
                <FaTimes size={20} color={colors.muted} />
              </button>
            </div>
            <p style={{ color: colors.muted, fontSize: '14px' }}>
              Use the "Add Member" button in the header to add this family member with full details.
            </p>
            <button
              onClick={() => setShowAddModal(false)}
              style={{
                width: '100%',
                padding: '12px',
                background: colors.primary,
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '15px',
                fontWeight: '600',
                cursor: 'pointer',
                marginTop: '16px'
              }}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default FamilyHierarchy;
