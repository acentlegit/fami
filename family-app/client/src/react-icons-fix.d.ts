// Global fix for react-icons with React 19
// This file overrides type checking for react-icons to prevent TS2786 errors

declare module 'react-icons/fa' {
  import { FC } from 'react';
  export const FaHome: FC<any>;
  export const FaUsers: FC<any>;
  export const FaSitemap: FC<any>;
  export const FaImages: FC<any>;
  export const FaPhotoVideo: FC<any>;
  export const FaCalendarAlt: FC<any>;
  export const FaVideo: FC<any>;
  export const FaCog: FC<any>;
  export const FaBars: FC<any>;
  export const FaTimes: FC<any>;
  export const FaPlus: FC<any>;
  export const FaCalendar: FC<any>;
  export const FaHeart: FC<any>;
  export const FaComment: FC<any>;
  export const FaPhone: FC<any>;
  export const FaDesktop: FC<any>;
  export const FaMicrophone: FC<any>;
  export const FaUser: FC<any>;
  export const FaLock: FC<any>;
  export const FaBell: FC<any>;
  export const FaShieldAlt: FC<any>;
  export const FaQuestionCircle: FC<any>;
  export const FaUpload: FC<any>;
  export const FaDownload: FC<any>;
  export const FaTrash: FC<any>;
  export const FaEdit: FC<any>;
  export const FaEye: FC<any>;
  export const FaSearch: FC<any>;
  export const FaFilter: FC<any>;
  export const FaSort: FC<any>;
  export const FaEnvelope: FC<any>;
  export const FaMapMarkerAlt: FC<any>;
  export const FaClock: FC<any>;
  export const FaCheckCircle: FC<any>;
  export const FaTimesCircle: FC<any>;
  export const FaExclamationCircle: FC<any>;
  export const FaInfoCircle: FC<any>;
  export const FaUserShield: FC<any>;
  export const FaEllipsisV: FC<any>;
  export const FaImage: FC<any>;
}

declare module 'react-icons/fi' {
  import { FC } from 'react';
  export const FiCheck: FC<any>;
  export const FiCopy: FC<any>;
  export const FiLogIn: FC<any>;
  export const FiVideoOff: FC<any>;
  export const FiMicOff: FC<any>;
}

declare module 'react-icons/md' {
  import { FC } from 'react';
  export const MdDashboard: FC<any>;
}

declare module 'react-icons/fa6' {
  import { FC } from 'react';
  export const FaGoogleDrive: FC<any>;
}
