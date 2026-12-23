import { useEffect, useState } from 'react';
import { Loader2, AlertCircle } from 'lucide-react';
import Modal from './Modal';
import { getErrorMessage, getFieldErrors } from '../services/api';

const EMPTY_FORM = {
  fullName: '',
  email: '',
  rollNumber: '',
  phone: '',
  course: '',
  department: '',
  academicYear: '2025-2026',
  semester: 'Semester 1',
  status: 'Active',
};

const COURSE_SUGGESTIONS = ['B.Tech', 'M.Tech', 'BCA', 'MCA', 'B.Sc', 'M.Sc', 'BBA', 'MBA', 'B.Com'];
const DEPARTMENT_SUGGESTIONS = [
  'Computer Science',
  'Information Technology',
  'Data Science',
  'Electronics',
  'Mechanical Engineering',
  'Civil Engineering',
  'Computer Applications',
  'Business Administration',
];
const SEMESTER_OPTIONS = [
  'Semester 1',
  'Semester 2',
  'Semester 3',
  'Semester 4',
  'Semester 5',
  'Semester 6',
  'Semester 7',
  'Semester 8',
];

export default function StudentFormModal({ isOpen, onClose, onSubmit, student = null }) {
  const isEditing = Boolean(student);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (student) {
      setForm({
        fullName: student.fullName || '',
        email: student.email || '',
        rollNumber: student.rollNumber || '',
        phone: student.phone || '',
        course: student.course || '',
        department: student.department || '',
        academicYear: student.academicYear || '2025-2026',
        semester: student.semester || 'Semester 1',
        status: student.status || 'Active',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
    setServerError('');
  }, [isOpen, student]);

  const validate = () => {
    const next = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      next.fullName = 'Full name must be at least 2 characters.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.rollNumber.trim() || !/^[A-Za-z0-9\-/_]{2,32}$/.test(form.rollNumber.trim())) {
      next.rollNumber = 'Use 2-32 letters, numbers, -, /, or _.';
    }
    if (!/^[+]?[\d\s\-()]{7,20}$/.test(form.phone.trim())) {
      next.phone = 'Please enter a valid phone number.';
    }
    if (!form.course.trim() || form.course.trim().length < 2) {
      next.course = 'Course is required.';
    }
    if (!form.department.trim() || form.department.trim().length < 2) {
      next.department = 'Department is required.';
    }
    if (!form.academicYear.trim()) {
      next.academicYear = 'Academic year is required.';
    }
    if (!form.semester.trim()) {
      next.semester = 'Semester is required.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (field) => (event) => {
    const value = field === 'rollNumber' ? event.target.value.toUpperCase() : event.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (serverError) setServerError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setServerError('');
    try {
      await onSubmit({
        ...form,
        fullName: form.fullName.trim(),
        email: form.email.trim().toLowerCase(),
        rollNumber: form.rollNumber.trim().toUpperCase(),
        phone: form.phone.trim(),
        course: form.course.trim(),
        department: form.department.trim(),
        academicYear: form.academicYear.trim(),
        semester: form.semester.trim(),
      });
    } catch (err) {
      const apiFieldErrors = getFieldErrors(err);
      if (Object.keys(apiFieldErrors).length > 0) {
        setErrors(apiFieldErrors);
      }
      setServerError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={submitting ? () => {} : onClose}
      title={isEditing ? 'Edit Student Record' : 'Add New Student'}
      subtitle={
        isEditing
          ? `Updating profile for ${student.fullName} (${student.rollNumber})`
          : 'Enter the student details below to save to your database.'
      }
      footer={
        <>
          <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </button>
          <button type="submit" form="student-form" className="btn btn-primary" disabled={submitting}>
            {submitting && <Loader2 size={16} className="spin" />}
            {isEditing ? 'Save Changes' : 'Create Student'}
          </button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit} noValidate>
        {serverError && (
          <div className="alert-banner error" style={{ marginBottom: 16 }}>
            <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 1 }} />
            <span>{serverError}</span>
          </div>
        )}

        <div className="form-grid">
          <div className="form-group full">
            <label htmlFor="fullName" className="form-label">
              Full Name <span className="req">*</span>
            </label>
            <input
              id="fullName"
              type="text"
              className={`form-input ${errors.fullName ? 'error' : ''}`}
              placeholder="e.g., Aarav Sharma"
              value={form.fullName}
              onChange={handleChange('fullName')}
            />
            {errors.fullName && <span className="form-error">{errors.fullName}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="rollNumber" className="form-label">
              Roll Number <span className="req">*</span>
            </label>
            <input
              id="rollNumber"
              type="text"
              className={`form-input ${errors.rollNumber ? 'error' : ''}`}
              placeholder="e.g., CS-2026-001"
              value={form.rollNumber}
              onChange={handleChange('rollNumber')}
            />
            {errors.rollNumber && <span className="form-error">{errors.rollNumber}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email Address <span className="req">*</span>
            </label>
            <input
              id="email"
              type="email"
              className={`form-input ${errors.email ? 'error' : ''}`}
              placeholder="student@university.edu"
              value={form.email}
              onChange={handleChange('email')}
            />
            {errors.email && <span className="form-error">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="phone" className="form-label">
              Phone Number <span className="req">*</span>
            </label>
            <input
              id="phone"
              type="tel"
              className={`form-input ${errors.phone ? 'error' : ''}`}
              placeholder="+91 9876543210"
              value={form.phone}
              onChange={handleChange('phone')}
            />
            {errors.phone && <span className="form-error">{errors.phone}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="status" className="form-label">
              Status <span className="req">*</span>
            </label>
            <select
              id="status"
              className="form-select"
              value={form.status}
              onChange={handleChange('status')}
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="course" className="form-label">
              Course <span className="req">*</span>
            </label>
            <input
              id="course"
              type="text"
              list="course-suggestions"
              className={`form-input ${errors.course ? 'error' : ''}`}
              placeholder="e.g., B.Tech"
              value={form.course}
              onChange={handleChange('course')}
            />
            <datalist id="course-suggestions">
              {COURSE_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            {errors.course && <span className="form-error">{errors.course}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="department" className="form-label">
              Department <span className="req">*</span>
            </label>
            <input
              id="department"
              type="text"
              list="department-suggestions"
              className={`form-input ${errors.department ? 'error' : ''}`}
              placeholder="e.g., Computer Science"
              value={form.department}
              onChange={handleChange('department')}
            />
            <datalist id="department-suggestions">
              {DEPARTMENT_SUGGESTIONS.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
            {errors.department && <span className="form-error">{errors.department}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="academicYear" className="form-label">
              Academic Year <span className="req">*</span>
            </label>
            <input
              id="academicYear"
              type="text"
              className={`form-input ${errors.academicYear ? 'error' : ''}`}
              placeholder="e.g., 2025-2026"
              value={form.academicYear}
              onChange={handleChange('academicYear')}
            />
            {errors.academicYear && <span className="form-error">{errors.academicYear}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="semester" className="form-label">
              Semester <span className="req">*</span>
            </label>
            <select
              id="semester"
              className={`form-select ${errors.semester ? 'error' : ''}`}
              value={form.semester}
              onChange={handleChange('semester')}
            >
              {SEMESTER_OPTIONS.map((sem) => (
                <option key={sem} value={sem}>
                  {sem}
                </option>
              ))}
            </select>
            {errors.semester && <span className="form-error">{errors.semester}</span>}
          </div>
        </div>
      </form>
    </Modal>
  );
}

