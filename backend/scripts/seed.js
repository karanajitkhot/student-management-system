/**
 * Optional seed script to populate sample student records for an existing user.
 * Usage:
 *   node scripts/seed.js <user-email>
 *
 * This script only runs when executed manually against your configured MongoDB.
 */
const { validateEnv } = require('../config/env');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Student = require('../models/Student');

const SAMPLE_STUDENTS = [
  {
    fullName: 'Aarav Sharma',
    email: 'aarav.sharma@university.edu',
    rollNumber: 'CS-2026-001',
    phone: '+91 9876543210',
    course: 'B.Tech',
    department: 'Computer Science',
    academicYear: '2025-2026',
    semester: 'Semester 6',
    status: 'Active',
  },
  {
    fullName: 'Priya Nair',
    email: 'priya.nair@university.edu',
    rollNumber: 'CS-2026-002',
    phone: '+91 9876543211',
    course: 'B.Tech',
    department: 'Computer Science',
    academicYear: '2025-2026',
    semester: 'Semester 4',
    status: 'Active',
  },
  {
    fullName: 'Rohan Mehta',
    email: 'rohan.mehta@university.edu',
    rollNumber: 'DS-2026-003',
    phone: '+91 9876543212',
    course: 'M.Sc',
    department: 'Data Science',
    academicYear: '2025-2026',
    semester: 'Semester 2',
    status: 'Active',
  },
  {
    fullName: 'Ananya Verma',
    email: 'ananya.verma@university.edu',
    rollNumber: 'EC-2026-004',
    phone: '+91 9876543213',
    course: 'B.Tech',
    department: 'Electronics',
    academicYear: '2025-2026',
    semester: 'Semester 8',
    status: 'Inactive',
  },
  {
    fullName: 'Vikram Patel',
    email: 'vikram.patel@university.edu',
    rollNumber: 'BC-2026-005',
    phone: '+91 9876543214',
    course: 'BCA',
    department: 'Computer Applications',
    academicYear: '2025-2026',
    semester: 'Semester 4',
    status: 'Active',
  },
  {
    fullName: 'Sneha Iyer',
    email: 'sneha.iyer@university.edu',
    rollNumber: 'MB-2026-006',
    phone: '+91 9876543215',
    course: 'MBA',
    department: 'Business Administration',
    academicYear: '2025-2026',
    semester: 'Semester 2',
    status: 'Active',
  },
  {
    fullName: 'Kabir Reddy',
    email: 'kabir.reddy@university.edu',
    rollNumber: 'ME-2026-007',
    phone: '+91 9876543216',
    course: 'B.Tech',
    department: 'Mechanical Engineering',
    academicYear: '2025-2026',
    semester: 'Semester 6',
    status: 'Inactive',
  },
  {
    fullName: 'Meera Krishnan',
    email: 'meera.krishnan@university.edu',
    rollNumber: 'MC-2026-008',
    phone: '+91 9876543217',
    course: 'MCA',
    department: 'Computer Applications',
    academicYear: '2025-2026',
    semester: 'Semester 3',
    status: 'Active',
  },
];

const run = async () => {
  const emailArg = process.argv[2]?.trim().toLowerCase();
  if (!emailArg) {
    console.error('Usage: node scripts/seed.js <registered-user-email>');
    process.exit(1);
  }

  validateEnv();
  await connectDB();

  const user = await User.findOne({ email: emailArg });
  if (!user) {
    console.error(`No user found with email "${emailArg}". Register that user first.`);
    await disconnectDB();
    process.exit(1);
  }

  let inserted = 0;
  let skipped = 0;

  for (const record of SAMPLE_STUDENTS) {
    const exists = await Student.findOne({ owner: user._id, rollNumber: record.rollNumber });
    if (exists) {
      skipped += 1;
      continue;
    }
    await Student.create({ ...record, owner: user._id });
    inserted += 1;
  }

  console.log(`Seed complete for ${user.email}: ${inserted} inserted, ${skipped} skipped.`);
  await disconnectDB();
};

run().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await disconnectDB();
  process.exit(1);
});

