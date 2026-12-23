const mongoose = require('mongoose');

const STUDENT_STATUSES = ['Active', 'Inactive'];

const studentSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Student full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Student email is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    rollNumber: {
      type: String,
      required: [true, 'Roll number is required'],
      trim: true,
      uppercase: true,
      maxlength: [32, 'Roll number cannot exceed 32 characters'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      maxlength: [24, 'Phone number cannot exceed 24 characters'],
    },
    course: {
      type: String,
      required: [true, 'Course is required'],
      trim: true,
      maxlength: [80, 'Course cannot exceed 80 characters'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      maxlength: [80, 'Department cannot exceed 80 characters'],
    },
    academicYear: {
      type: String,
      required: [true, 'Academic year is required'],
      trim: true,
      maxlength: [20, 'Academic year cannot exceed 20 characters'],
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true,
      maxlength: [20, 'Semester cannot exceed 20 characters'],
    },
    status: {
      type: String,
      enum: {
        values: STUDENT_STATUSES,
        message: 'Status must be either Active or Inactive',
      },
      default: 'Active',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate roll numbers within the same owner's records
studentSchema.index({ owner: 1, rollNumber: 1 }, { unique: true });

// Optimize common owner-scoped filtering and sorting queries
studentSchema.index({ owner: 1, status: 1, createdAt: -1 });
studentSchema.index({ owner: 1, course: 1, department: 1 });
studentSchema.index({ owner: 1, fullName: 1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
module.exports.STUDENT_STATUSES = STUDENT_STATUSES;

