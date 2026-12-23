const express = require('express');
const {
  createStudent,
  getStudents,
  exportStudentsCsv,
  bulkUpdateStatus,
  bulkDeleteStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { validateBody } = require('../middleware/validateMiddleware');
const {
  createStudentSchema,
  updateStudentSchema,
  bulkIdsSchema,
  bulkStatusSchema,
} = require('../utils/validators');

const router = express.Router();

router.use(protect);

router.get('/export', exportStudentsCsv);
router.patch('/bulk-status', validateBody(bulkStatusSchema), bulkUpdateStatus);
router.post('/bulk-delete', validateBody(bulkIdsSchema), bulkDeleteStudents);

router
  .route('/')
  .post(validateBody(createStudentSchema), createStudent)
  .get(getStudents);

router
  .route('/:id')
  .get(getStudentById)
  .put(validateBody(updateStudentSchema), updateStudent)
  .delete(deleteStudent);

module.exports = router;
