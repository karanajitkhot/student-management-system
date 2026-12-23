import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Search,
  Plus,
  RotateCcw,
  RefreshCw,
  X,
  Download,
  LayoutGrid,
  List,
  CheckCircle2,
  XCircle,
  Trash2,
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useDebounce } from '../hooks/useDebounce';
import { studentService } from '../services/studentService';
import { getErrorMessage } from '../services/api';
import StudentTable from '../components/StudentTable';
import StudentCardGrid from '../components/StudentCardGrid';
import Pagination from '../components/Pagination';
import StudentFormModal from '../components/StudentFormModal';
import ConfirmDialog from '../components/ConfirmDialog';
import EmptyState from '../components/EmptyState';
import { TableSkeleton } from '../components/LoadingSkeleton';

const PAGE_LIMIT = 8;

const STATUS_TABS = [
  { key: '', label: 'All Students', countKey: 'all' },
  { key: 'Active', label: 'Active', countKey: 'active' },
  { key: 'Inactive', label: 'Inactive', countKey: 'inactive' },
];

export default function StudentsPage() {
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [students, setStudents] = useState([]);
  const [meta, setMeta] = useState(null);
  const [counts, setCounts] = useState({ all: 0, active: 0, inactive: 0 });
  const [availableFilters, setAvailableFilters] = useState({ courses: [], departments: [] });

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 280);

  const [courseFilter, setCourseFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [viewMode, setViewMode] = useState('table'); // 'table' | 'grid'

  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Open modal automatically when navigated from Command Palette (/students?action=add)
  useEffect(() => {
    if (searchParams.get('action') === 'add') {
      setEditingStudent(null);
      setFormOpen(true);
      searchParams.delete('action');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const response = await studentService.getAll({
        search: debouncedSearch,
        course: courseFilter,
        department: departmentFilter,
        status: statusFilter,
        sortBy,
        sortOrder,
        page,
        limit: PAGE_LIMIT,
      });
      setStudents(response?.data?.students || []);
      setAvailableFilters(response?.data?.filters || { courses: [], departments: [] });
      setCounts(response?.data?.counts || { all: 0, active: 0, inactive: 0 });
      setMeta(response?.meta || null);
      setSelectedIds([]);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load student records.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, courseFilter, departmentFilter, statusFilter, sortBy, sortOrder, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, courseFilter, departmentFilter, statusFilter, sortBy, sortOrder]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const hasActiveFilters = Boolean(searchInput || courseFilter || departmentFilter || statusFilter);

  const resetFilters = () => {
    setSearchInput('');
    setCourseFilter('');
    setDepartmentFilter('');
    setStatusFilter('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
  };

  const handleToggleSelect = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleToggleSelectAll = () => {
    const pageIds = students.map((s) => s._id);
    const allSelected = pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    setSelectedIds(allSelected ? [] : pageIds);
  };

  const handleToggleStatus = async (student) => {
    const nextStatus = student.status === 'Active' ? 'Inactive' : 'Active';
    try {
      await studentService.update(student._id, { status: nextStatus });
      toast.success(`${student.fullName} marked as ${nextStatus}.`);
      await fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to update status.'));
    }
  };

  const handleBulkStatus = async (status) => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await studentService.bulkUpdateStatus(selectedIds, status);
      toast.success(res?.message || `Updated selected records to ${status}.`);
      await fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Bulk update failed.'));
    } finally {
      setBulkBusy(false);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    setBulkBusy(true);
    try {
      const res = await studentService.bulkDelete(selectedIds);
      toast.success(res?.message || 'Selected student records deleted.');
      setBulkDeleteOpen(false);
      await fetchStudents();
    } catch (err) {
      toast.error(getErrorMessage(err, 'Bulk delete failed.'));
    } finally {
      setBulkBusy(false);
    }
  };

  const handleExportCsv = async (onlySelected = false) => {
    setExporting(true);
    try {
      const params = onlySelected
        ? { ids: selectedIds.join(',') }
        : {
            search: debouncedSearch,
            course: courseFilter,
            department: departmentFilter,
            status: statusFilter,
          };
      const fileName = await studentService.exportCsv(params);
      toast.success(`Exported ${fileName}`);
    } catch (err) {
      toast.error(getErrorMessage(err, 'CSV export failed.'));
    } finally {
      setExporting(false);
    }
  };

  const handleSaveStudent = async (payload) => {
    if (editingStudent) {
      await studentService.update(editingStudent._id, payload);
      toast.success('Student record updated successfully.');
    } else {
      await studentService.create(payload);
      toast.success('Student record created successfully.');
    }
    setFormOpen(false);
    setEditingStudent(null);
    await fetchStudents();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await studentService.remove(deleteTarget._id);
      toast.success(`${deleteTarget.fullName} has been deleted.`);
      setDeleteTarget(null);
      if (students.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchStudents();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, 'Failed to delete student record.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <span className="og-form-kicker" style={{ marginBottom: 4 }}>Academic Records</span>
          <h1 className="og-page-title">Student Directory</h1>
          <p>Search, filter, bulk-manage, and export live database records.</p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            className="btn btn-secondary"
            onClick={() => handleExportCsv(false)}
            disabled={exporting || counts.all === 0}
          >
            <Download size={16} />
            {exporting ? 'Exporting…' : 'Export CSV'}
          </motion.button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="btn btn-primary"
            onClick={() => {
              setEditingStudent(null);
              setFormOpen(true);
            }}
          >
            <Plus size={18} />
            Add Student
          </motion.button>
        </div>
      </div>

      {/* Sliding Status Tabs + View Mode Switcher */}
      <div className="directory-controls-row">
        <div className="segmented-tabs" role="tablist" aria-label="Filter by enrollment status">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={active}
                className={`segmented-tab ${active ? 'active' : ''}`}
                onClick={() => setStatusFilter(tab.key)}
              >
                {active && (
                  <motion.span
                    layoutId="status-tab-pill"
                    className="segmented-tab-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className="segmented-tab-label">
                  {tab.label}
                  <span className="tab-count">{counts[tab.countKey] ?? 0}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="view-switcher" role="group" aria-label="Toggle layout view">
          {[
            { id: 'table', label: 'Table', icon: List },
            { id: 'grid', label: 'Cards', icon: LayoutGrid },
          ].map(({ id, label, icon: Icon }) => {
            const active = viewMode === id;
            return (
              <button
                key={id}
                type="button"
                className={`view-switch-btn ${active ? 'active' : ''}`}
                onClick={() => setViewMode(id)}
                title={`${label} view`}
              >
                {active && (
                  <motion.span
                    layoutId="view-switch-pill"
                    className="view-switch-pill"
                    transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  />
                )}
                <span className="view-switch-content">
                  <Icon size={15} />
                  <span>{label}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        {loading && <div className="top-progress-bar" aria-hidden="true" />}

        <div className="toolbar">
          <div className="toolbar-search input-wrapper">
            <span className="input-icon">
              <Search size={17} />
            </span>
            <input
              type="text"
              className="form-input has-icon has-action"
              style={{ height: 40 }}
              placeholder="Search by name, email, or roll number…"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search students"
            />
            {searchInput && (
              <button
                type="button"
                className="input-action"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="toolbar-filters">
            <select
              className="form-select"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
              aria-label="Filter by course"
            >
              <option value="">All Courses</option>
              {availableFilters.courses.map((course) => (
                <option key={course} value={course}>
                  {course}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              aria-label="Filter by department"
            >
              <option value="">All Departments</option>
              {availableFilters.departments.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="form-select"
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(':');
                setSortBy(field);
                setSortOrder(order);
              }}
              aria-label="Sort students"
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="fullName:asc">Name (A–Z)</option>
              <option value="fullName:desc">Name (Z–A)</option>
              <option value="rollNumber:asc">Roll No. (A–Z)</option>
            </select>

            {hasActiveFilters && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={resetFilters}>
                <RotateCcw size={15} />
                Reset
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <TableSkeleton rows={6} />
        ) : error ? (
          <EmptyState
            variant="error"
            title="Failed to load students"
            description={error}
            action={
              <button type="button" className="btn btn-primary" onClick={fetchStudents}>
                <RefreshCw size={16} />
                Try Again
              </button>
            }
          />
        ) : students.length === 0 ? (
          <EmptyState
            title={hasActiveFilters ? 'No matching students' : 'No student records yet'}
            description={
              hasActiveFilters
                ? 'Try adjusting your search query or clearing your active filters.'
                : 'Add your first student record to start building your directory.'
            }
            action={
              hasActiveFilters ? (
                <button type="button" className="btn btn-secondary" onClick={resetFilters}>
                  <RotateCcw size={16} />
                  Clear Filters
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    setEditingStudent(null);
                    setFormOpen(true);
                  }}
                >
                  <Plus size={17} />
                  Add Student
                </button>
              )
            }
          />
        ) : (
          <>
            <AnimatePresence mode="wait">
              <motion.div
                key={viewMode}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                {viewMode === 'table' ? (
                  <StudentTable
                    students={students}
                    sortBy={sortBy}
                    sortOrder={sortOrder}
                    onSort={handleSort}
                    selectable
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleSelectAll={handleToggleSelectAll}
                    onToggleStatus={handleToggleStatus}
                    onEdit={(student) => {
                      setEditingStudent(student);
                      setFormOpen(true);
                    }}
                    onDelete={(student) => setDeleteTarget(student)}
                  />
                ) : (
                  <StudentCardGrid
                    students={students}
                    selectedIds={selectedIds}
                    onToggleSelect={handleToggleSelect}
                    onToggleStatus={handleToggleStatus}
                    onEdit={(student) => {
                      setEditingStudent(student);
                      setFormOpen(true);
                    }}
                    onDelete={(student) => setDeleteTarget(student)}
                  />
                )}
              </motion.div>
            </AnimatePresence>
            <Pagination meta={meta} onPageChange={setPage} />
          </>
        )}
      </div>

      {/* Floating Glassmorphic Bulk Actions Dock */}
      <AnimatePresence>
        {selectedIds.length > 0 && (
          <motion.div
            className="bulk-dock"
            initial={{ opacity: 0, y: 60, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
          >
            <span className="bulk-dock-count">
              {selectedIds.length} selected
            </span>
            <div className="bulk-dock-divider" />
            <button
              type="button"
              className="bulk-btn success"
              disabled={bulkBusy}
              onClick={() => handleBulkStatus('Active')}
            >
              <CheckCircle2 size={15} />
              Set Active
            </button>
            <button
              type="button"
              className="bulk-btn warning"
              disabled={bulkBusy}
              onClick={() => handleBulkStatus('Inactive')}
            >
              <XCircle size={15} />
              Set Inactive
            </button>
            <button
              type="button"
              className="bulk-btn"
              disabled={bulkBusy || exporting}
              onClick={() => handleExportCsv(true)}
            >
              <Download size={15} />
              Export
            </button>
            <button
              type="button"
              className="bulk-btn danger"
              disabled={bulkBusy}
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 size={15} />
              Delete
            </button>
            <button
              type="button"
              className="bulk-close"
              onClick={() => setSelectedIds([])}
              aria-label="Clear selection"
            >
              <X size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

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

      <ConfirmDialog
        isOpen={bulkDeleteOpen}
        title={`Delete ${selectedIds.length} Selected Student(s)`}
        message={`This will permanently delete ${selectedIds.length} selected student record(s) from MongoDB. This action cannot be undone.`}
        confirmLabel={`Delete ${selectedIds.length} Records`}
        onConfirm={handleBulkDelete}
        onCancel={() => setBulkDeleteOpen(false)}
        loading={bulkBusy}
      />
    </div>
  );
}
