import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Users,
  UserCheck,
  UserX,
  BookOpen,
  Plus,
  ArrowRight,
  RefreshCw,
  Download,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dashboardService } from '../services/dashboardService';
import { studentService } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import StatCard from '../components/StatCard';
import StatusDonutChart from '../components/StatusDonutChart';
import DistributionChart from '../components/DistributionChart';
import StudentTable from '../components/StudentTable';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { DashboardSkeleton } from '../components/LoadingSkeleton';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [exporting, setExporting] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await dashboardService.getStats();
      setStats(response?.data || null);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSaveStudent = async (payload) => {
    if (editingStudent) {
      await studentService.update(editingStudent._id, payload);
      toast.success('Student record updated successfully.');
    } else {
      await studentService.create(payload);
      toast.success('Student record added successfully.');
    }
    setFormOpen(false);
    setEditingStudent(null);
    await loadDashboard();
  };

  const handleToggleStatus = async (student) => {
    const nextStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await studentService.update(student._id, { status: nextStatus });
      toast.success(`${student.fullName} marked as ${nextStatus}.`);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Could not update status.'));
    }
  };

  const handleExport = async () => {
    setExporting(true);
    try {
      const fileName = await studentService.exportCsv();
      toast.success(`Exported ${fileName}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'Export failed.'));
    } finally {
      setExporting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.remove(deleteTarget._id);
      toast.success(`${deleteTarget.fullName} has been removed.`);
      setDeleteTarget(null);
      await loadDashboard();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete student record.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return <DashboardSkeleton />;
  }

  if (error) {
    return (
      <div className="card">
        <EmptyState
          variant="error"
          title="Could not load dashboard"
          description={error}
          action={
            <button type="button" className="btn btn-primary" onClick={loadDashboard}>
              <RefreshCw size={16} />
              Retry
            </button>
          }
        />
      </div>
    );
  }

  const summary = stats?.summary || {
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    totalCourses: 0,
    totalDepartments: 0,
  };
  const activePct =
    summary.totalStudents > 0
      ? Math.round((summary.activeStudents / summary.totalStudents) * 100)
      : 0;
  const firstName = user?.name?.split(' ')[0] || 'there';

  return (
    <div>
      <motion.section
        className="hero-banner aurora-banner"
        initial={{ opacity: 0, y: 14, scale: 0.99 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="aurora-glow aurora-glow-1" aria-hidden="true" />
        <div className="aurora-glow aurora-glow-2" aria-hidden="true" />

        <div style={{ position: 'relative', zIndex: 1 }}>
          <div className="hero-eyebrow">
            <Sparkles size={13} />
            Live MongoDB Command Center
          </div>
          <h1>Welcome back, {firstName}</h1>
          <p>
            Track enrollment velocity, slice students by department or semester, and press{' '}
            <kbd className="hero-kbd">Ctrl+K</kbd> anytime to jump straight to any record.
          </p>
        </div>
        <div className="hero-actions" style={{ position: 'relative', zIndex: 1 }}>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="btn btn-hero"
            onClick={() => {
              setEditingStudent(null);
              setFormOpen(true);
            }}
          >
            <Plus size={18} />
            Quick Add Student
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="btn btn-hero-ghost"
            onClick={handleExport}
            disabled={exporting || summary.totalStudents === 0}
          >
            <Download size={16} />
            {exporting ? 'Exporting…' : 'Export CSV'}
          </motion.button>
        </div>
      </motion.section>

      <section className="stats-grid" aria-label="Key metrics">
        <StatCard
          label="Total Students"
          value={summary.totalStudents}
          hint="All records under your account"
          icon={Users}
          tone="indigo"
          index={0}
        />
        <StatCard
          label="Active Students"
          value={summary.activeStudents}
          hint={summary.totalStudents > 0 ? `${activePct}% of total enrollment` : 'No enrollments yet'}
          icon={UserCheck}
          tone="emerald"
          index={1}
        />
        <StatCard
          label="Inactive Students"
          value={summary.inactiveStudents}
          hint={summary.totalStudents > 0 ? `${100 - activePct}% of total enrollment` : 'No inactive records'}
          icon={UserX}
          tone="amber"
          index={2}
        />
        <StatCard
          label="Courses / Depts."
          value={summary.totalCourses}
          secondValue={summary.totalDepartments}
          hint="Active academic programs"
          icon={BookOpen}
          tone="violet"
          index={3}
        />
      </section>

      <section className="dashboard-grid-3">
        <StatusDonutChart
          active={summary.activeStudents}
          inactive={summary.inactiveStudents}
        />
        <DistributionChart
          title="Course Distribution"
          subtitle="Live student counts by course"
          items={stats?.courseDistribution || []}
          total={summary.totalStudents}
        />
        <DistributionChart
          title="Department Distribution"
          subtitle="Live student counts by department"
          items={stats?.departmentDistribution || []}
          total={summary.totalStudents}
        />
      </section>

      <motion.section
        className="card"
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.36, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="panel-header">
          <div>
            <h3 className="panel-title">Recently Added Students</h3>
            <p className="panel-subtitle">Latest 5 records · Click any status badge to toggle live</p>
          </div>
          <Link to="/students" className="btn btn-secondary btn-sm">
            Manage All
            <ArrowRight size={15} />
          </Link>
        </div>

        {(stats?.recentStudents || []).length === 0 ? (
          <EmptyState
            title="No students added yet"
            description="Create your first student record to unlock live analytics and directory management."
            action={
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setEditingStudent(null);
                  setFormOpen(true);
                }}
              >
                <Plus size={17} />
                Add First Student
              </button>
            }
          />
        ) : (
          <StudentTable
            students={stats.recentStudents}
            compact
            onToggleStatus={handleToggleStatus}
            onEdit={(student) => {
              setEditingStudent(student);
              setFormOpen(true);
            }}
            onDelete={(student) => setDeleteTarget(student)}
          />
        )}
      </motion.section>

      <StudentFormModal
        isOpen={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingStudent(null);
        }}
        onSubmit={handleSaveStudent}
        student={editingStudent}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        title="Delete Student Record"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete ${deleteTarget.fullName} (${deleteTarget.rollNumber})? This action cannot be undone.`
            : ''
        }
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />
    </div>
  );
}
