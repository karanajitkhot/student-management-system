import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2, Mail, Phone, RefreshCw } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { studentService } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import { getAvatarVariant, getInitials, formatDate } from '../components/helpers';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';

export default function StudentDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadStudent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await studentService.getById(id);
      setStudent(response?.data?.student || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load student profile.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadStudent();
  }, [loadStudent]);

  const handleUpdate = async (payload) => {
    const response = await studentService.update(id, payload);
    setStudent(response?.data?.student || null);
    setEditOpen(false);
    toast.success('Student profile updated successfully.');
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await studentService.remove(id);
      toast.success(`${student?.fullName || 'Student'} has been deleted.`);
      navigate('/students', { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete student record.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="card" style={{ padding: 28 }}>
        <div className="skeleton" style={{ height: 80, marginBottom: 24, borderRadius: 16 }} />
        <div className="detail-grid">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 74, borderRadius: 14 }} />
          ))}
        </div>
      </div>
    );
  }

  if (error || !student) {
    return (
      <div className="card">
        <EmptyState
          variant="error"
          title="Student record unavailable"
          description={error || 'This student record could not be found.'}
          action={
            <div style={{ display: 'flex', gap: 10 }}>
              <Link to="/students" className="btn btn-secondary">
                <ArrowLeft size={16} />
                Back to Directory
              </Link>
              <button type="button" className="btn btn-primary" onClick={loadStudent}>
                <RefreshCw size={16} />
                Retry
              </button>
            </div>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 18 }}>
        <Link to="/students" className="btn btn-ghost btn-sm" style={{ paddingLeft: 6 }}>
          <ArrowLeft size={16} />
          Back to Students
        </Link>
      </div>

      <div className="card" style={{ padding: 28, marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
            paddingBottom: 24,
            marginBottom: 24,
            borderBottom: '1px solid var(--border-subtle)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <div
              className={`avatar avatar-lg ${getAvatarVariant(student.rollNumber || student.fullName)}`}
            >
              {getInitials(student.fullName)}
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <h1 style={{ fontSize: '1.55rem', fontWeight: 800 }}>{student.fullName}</h1>
                <span
                  className={`badge ${student.status === 'Active' ? 'badge-active' : 'badge-inactive'}`}
                >
                  <span className="badge-dot" />
                  {student.status}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 14,
                  marginTop: 8,
                  fontSize: '0.88rem',
                  color: 'var(--text-secondary)',
                }}
              >
                <span className="badge-roll">{student.rollNumber}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Mail size={14} /> {student.email}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Phone size={14} /> {student.phone}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={() => setEditOpen(true)}>
              <Pencil size={15} />
              Edit Profile
            </button>
            <button type="button" className="btn btn-danger" onClick={() => setDeleteOpen(true)}>
              <Trash2 size={15} />
              Delete
            </button>
          </div>
        </div>

        <div className="detail-grid">
          <div className="detail-item">
            <div className="detail-label">Course</div>
            <div className="detail-value">{student.course}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Department</div>
            <div className="detail-value">{student.department}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Academic Year</div>
            <div className="detail-value">{student.academicYear}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Semester</div>
            <div className="detail-value">{student.semester}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Created On</div>
            <div className="detail-value">{formatDate(student.createdAt)}</div>
          </div>
          <div className="detail-item">
            <div className="detail-label">Last Updated</div>
            <div className="detail-value">{formatDate(student.updatedAt)}</div>
          </div>
        </div>
      </div>

      <StudentFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleUpdate}
        student={student}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        title="Delete Student Record"
        message={`Are you sure you want to permanently delete ${student.fullName} (${student.rollNumber})? This action cannot be undone.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        loading={deleting}
      />
    </div>
  );
}

