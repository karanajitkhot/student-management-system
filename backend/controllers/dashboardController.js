const Student = require('../models/Student');
const { sendSuccess } = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const getDashboardStats = asyncHandler(async (req, res) => {
  const ownerId = req.user._id;

  const [
    totalStudents,
    activeStudents,
    inactiveStudents,
    courseDistribution,
    departmentDistribution,
    semesterDistribution,
    recentStudents,
  ] = await Promise.all([
    Student.countDocuments({ owner: ownerId }),
    Student.countDocuments({ owner: ownerId, status: 'Active' }),
    Student.countDocuments({ owner: ownerId, status: 'Inactive' }),
    Student.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$course', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Student.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$department', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Student.aggregate([
      { $match: { owner: ownerId } },
      { $group: { _id: '$semester', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, name: '$_id', count: 1 } },
    ]),
    Student.find({ owner: ownerId }).sort({ createdAt: -1 }).limit(5).lean(),
  ]);

  return sendSuccess(res, 200, 'Dashboard statistics retrieved successfully.', {
    summary: {
      totalStudents,
      activeStudents,
      inactiveStudents,
      totalCourses: courseDistribution.length,
      totalDepartments: departmentDistribution.length,
    },
    courseDistribution,
    departmentDistribution,
    semesterDistribution,
    recentStudents,
  });
});

module.exports = { getDashboardStats };
