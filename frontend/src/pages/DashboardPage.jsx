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
import { BotanicalSprig } from '../components/BotanicalArt';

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

  const formattedDate = new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  return (
    <div>
      {/* Editorial Architectural Welcome Header */}
      <motion.section
        className="og-hero-folio"
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
      >
        <BotanicalSprig className="og-hero-sprig" />
        <div className="og-hero-copy">
          <div className="og-hero-kicker">
            <span className="og-kicker-line" />
            <span>{formattedDate}</span>
          </div>
          <h1 className="og-hero-title">Good to see you, {firstName}.</h1>
          <p className="og-hero-subtitle">
            Live academic telemetry from your database. Press <kbd className="cmd-kbd">Ctrl+K</kbd>{' '}
            anytime to locate a student record or run an action.
          </p>
        </div>

        <div className="hero-actions">
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="btn btn-primary"
            onClick={() => {
              setEditingStudent(null);
              setFormOpen(true);
            }}
          >
            <Plus size={17} />
            Add Student
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            className="btn btn-secondary"
            onClick={handleExport}
            disabled={exporting || summary.totalStudents === 0}
          >
            <Download size={15} />
            {exporting ? 'Exporting…' : 'Export CSV'}
          </motion.button>
        </div>
      </motion.section>

      {/* Live KPI Strip */}
      <section className="stats-grid" aria-label="Key academic metrics">
        <StatCard
          label="Total Students"
          value={summary.totalStudents}
          hint="Scoped to your account"
          icon={Users}
          tone="forest"
          index={0}
        />
        <StatCard
          label="Active Standing"
          value={summary.activeStudents}
          hint={summary.totalStudents > 0 ? `${activePct}% of total enrollment` : 'No enrollments yet'}
          icon={UserCheck}
          tone="sage"
          index={1}
        />
        <StatCard
          label="Inactive Standing"
          value={summary.inactiveStudents}
          hint={summary.totalStudents > 0 ? `${100 - activePct}% of total enrollment` : 'No inactive records'}
          icon={UserX}
          tone="bronze"
          index={2}
        />
        <StatCard
          label="Courses / Depts."
          value={summary.totalCourses}
          secondValue={summary.totalDepartments}
          hint="Distinct academic units"
          icon={BookOpen}
          tone="olive"
          index={3}
        />
      </section>

      {/* Analytics Row */}
      <section className="dashboard-grid-3">
        <StatusDonutChart
          active={summary.activeStudents}
          inactive={summary.inactiveStudents}
        />
        <DistributionChart
          title="Course Distribution"
          subtitle="Live student counts by program"
          items={stats?.courseDistribution || []}
          total={summary.totalStudents}
        />
        <DistributionChart
          title="Department Distribution"
          subtitle="Live student counts by faculty"
          items={stats?.departmentDistribution || []}
          total={summary.totalStudents}
        />
      </section>

      {/* Recent Records + Semester Distribution */}
      <section className="dashboard-bottom-grid">
        <motion.div
          className="card architectural-panel"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.36, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Recently Added Students</h3>
              <p className="panel-subtitle">Latest 5 records · Click status to toggle standing</p>
            </div>
            <Link to="/students" className="btn btn-secondary btn-sm">
              Full Directory
              <ArrowRight size={14} />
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
                  <Plus size={16} />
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
        </motion.div>

        <DistributionChart
          title="Semester Breakdown"
          subtitle="Cohort distribution across terms"
          items={stats?.semesterDistribution || []}
          total={summary.totalStudents}
        />
      </section>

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
