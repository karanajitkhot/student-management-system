const mongoose = require('mongoose');
const Student = require('../models/Student');
const { AppError, sendSuccess } = require('../utils/apiResponse');
const { escapeRegex } = require('../utils/validators');
const asyncHandler = require('../utils/asyncHandler');

const SORTABLE_FIELDS = new Set([
  'fullName',
  'email',
  'rollNumber',
  'course',
  'department',
  'academicYear',
  'semester',
  'status',
  'createdAt',
  'updatedAt',
]);

const buildStudentFilter = (ownerId, query = {}) => {
  const { search = '', course = '', department = '', status = '' } = query;
  const filter = { owner: ownerId };

  if (search && typeof search === 'string' && search.trim().length > 0) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ fullName: safeRegex }, { email: safeRegex }, { rollNumber: safeRegex }];
  }

  if (course && typeof course === 'string' && course.trim() !== '') {
    filter.course = new RegExp(`^${escapeRegex(course.trim())}$`, 'i');
  }

  if (department && typeof department === 'string' && department.trim() !== '') {
    filter.department = new RegExp(`^${escapeRegex(department.trim())}$`, 'i');
  }

  if (status && ['Active', 'Inactive'].includes(status)) {
    filter.status = status;
  }

  return filter;
};

// Escape CSV cell and neutralize formula injection (=, +, -, @, tab, CR)
const escapeCsvCell = (value) => {
  let str = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
};

const createStudent = asyncHandler(async (req, res, next) => {
  const ownerId = req.user._id;
  const rollNumber = req.body.rollNumber.toUpperCase();

  const existing = await Student.findOne({ owner: ownerId, rollNumber }).lean();
  if (existing) {
    return next(
      new AppError('A student with this roll number already exists in your records.', 409)
    );
  }

  const student = await Student.create({
    ...req.body,
    rollNumber,
    owner: ownerId,
  });

  return sendSuccess(res, 201, 'Student record created successfully.', {
    student,
  });
});

const getStudents = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const { sortBy = 'createdAt', sortOrder = 'desc', page = '1', limit = '10' } = req.query;

  const filter = buildStudentFilter(ownerId, req.query);
  const safeSortField = SORTABLE_FIELDS.has(sortBy) ? sortBy : 'createdAt';
  const safeSortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort = { [safeSortField]: safeSortDirection };

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(limit, 10) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [students, total, activeCount, inactiveCount, availableCourses, availableDepartments] =
    await Promise.all([
      Student.find(filter).sort(sort).skip(skip).limit(limitNum).lean(),
      Student.countDocuments(filter),
      Student.countDocuments({ owner: ownerId, status: 'Active' }),
      Student.countDocuments({ owner: ownerId, status: 'Inactive' }),
      Student.distinct('course', { owner: ownerId }),
      Student.distinct('department', { owner: ownerId }),
    ]);

  const totalPages = Math.max(1, Math.ceil(total / limitNum));

  return sendSuccess(
    res,
    200,
    'Students retrieved successfully.',
    {
      students,
      filters: {
        courses: availableCourses.sort((a, b) => a.localeCompare(b)),
        departments: availableDepartments.sort((a, b) => a.localeCompare(b)),
      },
      counts: {
        all: activeCount + inactiveCount,
        active: activeCount,
        inactive: inactiveCount,
      },
    },
    {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages,
      hasNextPage: pageNum < totalPages,
      hasPrevPage: pageNum > 1,
    }
  );
});

const exportStudentsCsv = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;
  const filter = buildStudentFilter(ownerId, req.query);

  if (req.query.ids && typeof req.query.ids === 'string') {
    const validIds = req.query.ids
      .split(',')
      .map((id) => id.trim())
      .filter((id) => mongoose.isValidObjectId(id));
    if (validIds.length > 0) {
      filter._id = { $in: validIds };
    }
  }

  const students = await Student.find(filter).sort({ createdAt: -1 }).lean();

  const headers = [
    'Roll Number',
    'Full Name',
    'Email',
    'Phone',
    'Course',
    'Department',
    'Academic Year',
    'Semester',
    'Status',
    'Created At',
  ];

  const rows = students.map((s) =>
    [
      s.rollNumber,
      s.fullName,
      s.email,
      s.phone,
      s.course,
      s.department,
      s.academicYear,
      s.semester,
      s.status,
      s.createdAt ? new Date(s.createdAt).toISOString().split('T')[0] : '',
    ]
      .map(escapeCsvCell)
      .join(',')
  );

  const csvContent = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');
  const fileName = `students-export-${new Date().toISOString().split('T')[0]}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  return res.status(200).send(csvContent);
});

const bulkUpdateStatus = asyncHandler(async (req, res) => {
  const { ids, status } = req.body;
  const result = await Student.updateMany(
    { _id: { $in: ids }, owner: req.user._id },
    { $set: { status } }
  );

  return sendSuccess(
    res,
    200,
    `Updated ${result.modifiedCount} student record(s) to ${status}.`,
    {
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      status,
    }
  );
});

const bulkDeleteStudents = asyncHandler(async (req, res) => {
  const { ids } = req.body;
  const result = await Student.deleteMany({
    _id: { $in: ids },
    owner: req.user._id,
  });

  return sendSuccess(
    res,
    200,
    `Deleted ${result.deletedCount} student record(s).`,
    { deletedCount: result.deletedCount }
  );
});

const getStudentById = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError('Invalid student ID format.', 400));
  }

  const student = await Student.findOne({ _id: id, owner: req.user._id }).lean();
  if (!student) {
    return next(new AppError('Student record not found.', 404));
  }

  return sendSuccess(res, 200, 'Student record retrieved successfully.', {
    student,
  });
});

const updateStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError('Invalid student ID format.', 400));
  }

  const existing = await Student.findOne({ _id: id, owner: req.user._id });
  if (!existing) {
    return next(new AppError('Student record not found.', 404));
  }

  const updates = { ...req.body };
  if (updates.rollNumber) {
    updates.rollNumber = updates.rollNumber.toUpperCase();
    if (updates.rollNumber !== existing.rollNumber) {
      const duplicate = await Student.findOne({
        owner: req.user._id,
        rollNumber: updates.rollNumber,
        _id: { $ne: existing._id },
      }).lean();
      if (duplicate) {
        return next(
          new AppError('A student with this roll number already exists in your records.', 409)
        );
      }
    }
  }

  Object.assign(existing, updates);
  await existing.save();

  return sendSuccess(res, 200, 'Student record updated successfully.', {
    student: existing.toJSON(),
  });
});

const deleteStudent = asyncHandler(async (req, res, next) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return next(new AppError('Invalid student ID format.', 400));
  }

  const deleted = await Student.findOneAndDelete({ _id: id, owner: req.user._id }).lean();
  if (!deleted) {
    return next(new AppError('Student record not found.', 404));
  }

  return sendSuccess(res, 200, 'Student record deleted successfully.', {
    deletedId: id,
  });
});

module.exports = {
  createStudent,
  getStudents,
  exportStudentsCsv,
  bulkUpdateStatus,
  bulkDeleteStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
