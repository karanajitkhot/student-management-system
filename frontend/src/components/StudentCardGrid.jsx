import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Mail, Phone, Eye, Pencil, Trash2, GraduationCap } from 'lucide-react';
import SpotlightCard from './SpotlightCard';
import { getAvatarVariant, getInitials } from './helpers';

export default function StudentCardGrid({
  students,
  selectedIds = [],
  onToggleSelect,
  onToggleStatus,
  onEdit,
  onDelete,
}) {
  return (
    <div className="student-card-grid">
      <AnimatePresence initial={false}>
        {students.map((student, index) => {
          const isSelected = selectedIds.includes(student._id);
          return (
            <SpotlightCard
              key={student._id}
              index={index}
              className={`student-grid-card ${isSelected ? 'selected' : ''}`}
            >
              <div className="sgc-top">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <input
                    type="checkbox"
                    className="row-checkbox"
                    checked={isSelected}
                    onChange={() => onToggleSelect?.(student._id)}
                    aria-label={`Select ${student.fullName}`}
                  />
                  <div className={`avatar ${getAvatarVariant(student.rollNumber || student.fullName)}`}>
                    {getInitials(student.fullName)}
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <Link to={`/students/${student._id}`} className="sgc-name">
                      {student.fullName}
                    </Link>
                    <span className="badge-roll" style={{ marginTop: 4, display: 'inline-block' }}>
                      {student.rollNumber}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileTap={{ scale: 0.92 }}
                  onClick={() => onToggleStatus?.(student)}
                  className={`badge badge-interactive ${
                    student.status === 'Active' ? 'badge-active' : 'badge-inactive'
                  }`}
                  title="Click to toggle status"
                >
                  <span className="badge-dot" />
                  {student.status}
                </motion.button>
              </div>

              <div className="sgc-meta">
                <div className="sgc-meta-row">
                  <GraduationCap size={14} />
                  <span>
                    <strong>{student.course}</strong> · {student.department}
                  </span>
                </div>
                <div className="sgc-meta-row">
                  <Mail size={14} />
                  <span className="sgc-truncate">{student.email}</span>
                </div>
                <div className="sgc-meta-row">
                  <Phone size={14} />
                  <span>{student.phone}</span>
                </div>
              </div>

              <div className="sgc-footer">
                <span className="sgc-term">
                  {student.academicYear} · {student.semester}
                </span>
                <div style={{ display: 'flex', gap: 2 }}>
                  <Link
                    to={`/students/${student._id}`}
                    className="btn-icon"
                    title="View profile"
                  >
                    <Eye size={15} />
                  </Link>
                  <button
                    type="button"
                    className="btn-icon"
                    onClick={() => onEdit?.(student)}
                    title="Edit student"
                  >
                    <Pencil size={15} />
                  </button>
                  <button
                    type="button"
                    className="btn-icon danger"
                    onClick={() => onDelete?.(student)}
                    title="Delete student"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </SpotlightCard>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

