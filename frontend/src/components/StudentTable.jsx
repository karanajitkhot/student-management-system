import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpDown, ArrowUp, ArrowDown, Eye, Pencil, Trash2 } from 'lucide-react';
import { getAvatarVariant, getInitials, formatDate } from './helpers';

function SortIcon({ field, sortBy, sortOrder }) {
  if (sortBy !== field) return <ArrowUpDown size={13} style={{ opacity: 0.45 }} />;
  return sortOrder === 'asc' ? <ArrowUp size={13} /> : <ArrowDown size={13} />;
}

export default function StudentTable({
  students,
  sortBy,
  sortOrder,
  onSort,
  onEdit,
  onDelete,
  onToggleStatus,
  selectedIds = [],
  onToggleSelect,
  onToggleSelectAll,
  selectable = false,
  compact = false,
}) {
  const allSelected =
    selectable && students.length > 0 && students.every((s) => selectedIds.includes(s._id));
  const someSelected =
    selectable && !allSelected && students.some((s) => selectedIds.includes(s._id));

  const renderHeader = (label, field) => {
    if (!onSort || !field) return <th>{label}</th>;
    return (
      <th className="sortable" onClick={() => onSort(field)}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          {label}
          <SortIcon field={field} sortBy={sortBy} sortOrder={sortOrder} />
        </span>
      </th>
    );
  };

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            {selectable && (
              <th style={{ width: 46, paddingRight: 4 }}>
                <input
                  type="checkbox"
                  className="row-checkbox"
                  checked={allSelected}
                  ref={(el) => {
                    if (el) el.indeterminate = someSelected;
                  }}
                  onChange={onToggleSelectAll}
                  aria-label="Select all students on this page"
                />
              </th>
            )}
            {renderHeader('Student', 'fullName')}
            {renderHeader('Roll No.', 'rollNumber')}
            {renderHeader('Course / Dept.', 'course')}
            {!compact && renderHeader('Academic', 'academicYear')}
            {!compact && <th>Phone</th>}
            {renderHeader('Status', 'status')}
            {renderHeader('Added', 'createdAt')}
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          <AnimatePresence initial={false}>
            {students.map((student, index) => {
              const isSelected = selectedIds.includes(student._id);
              return (
                <motion.tr
                  key={student._id}
                  layout
                  className={isSelected ? 'selected-row' : ''}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -24, transition: { duration: 0.18 } }}
                  transition={{
                    duration: 0.24,
                    delay: Math.min(index * 0.03, 0.22),
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {selectable && (
                    <td style={{ paddingRight: 4 }}>
                      <input
                        type="checkbox"
                        className="row-checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelect?.(student._id)}
                        aria-label={`Select ${student.fullName}`}
                      />
                    </td>
                  )}
                  <td>
                    <div className="student-cell">
                      <div className={`avatar ${getAvatarVariant(student.rollNumber || student.fullName)}`}>
                        {getInitials(student.fullName)}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <Link to={`/students/${student._id}`} className="student-name">
                          {student.fullName}
                        </Link>
                        <div className="student-email">{student.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="badge-roll">{student.rollNumber}</span>
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>{student.course}</div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                      {student.department}
                    </div>
                  </td>
                  {!compact && (
                    <td>
                      <div style={{ fontWeight: 500, fontSize: '0.87rem' }}>{student.academicYear}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        {student.semester}
                      </div>
                    </td>
                  )}
                  {!compact && (
                    <td style={{ color: 'var(--text-secondary)', fontSize: '0.86rem', whiteSpace: 'nowrap' }}>
                      {student.phone}
                    </td>
                  )}
                  <td>
                    {onToggleStatus ? (
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.92 }}
                        onClick={() => onToggleStatus(student)}
                        className={`badge badge-interactive ${
                          student.status === 'Active' ? 'badge-active' : 'badge-inactive'
                        }`}
                        title="Click to toggle status"
                      >
                        <span className="badge-dot" />
                        {student.status}
                      </motion.button>
                    ) : (
                      <span
                        className={`badge ${
                          student.status === 'Active' ? 'badge-active' : 'badge-inactive'
                        }`}
                      >
                        <span className="badge-dot" />
                        {student.status}
                      </span>
                    )}
                  </td>
                  <td style={{ color: 'var(--text-muted)', fontSize: '0.83rem', whiteSpace: 'nowrap' }}>
                    {formatDate(student.createdAt)}
                  </td>
                  <td>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                      <Link
                        to={`/students/${student._id}`}
                        className="btn-icon"
                        title="View details"
                        aria-label={`View ${student.fullName}`}
                      >
                        <Eye size={16} />
                      </Link>
                      {onEdit && (
                        <button
                          type="button"
                          className="btn-icon"
                          onClick={() => onEdit(student)}
                          title="Edit student"
                          aria-label={`Edit ${student.fullName}`}
                        >
                          <Pencil size={15} />
                        </button>
                      )}
                      {onDelete && (
                        <button
                          type="button"
                          className="btn-icon danger"
                          onClick={() => onDelete(student)}
                          title="Delete student"
                          aria-label={`Delete ${student.fullName}`}
                        >
                          <Trash2 size={15} />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </AnimatePresence>
        </tbody>
      </table>
    </div>
  );
}
