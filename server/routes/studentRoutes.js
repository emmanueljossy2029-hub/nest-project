const express = require('express');
const {
  getStudentStats,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');

const router = express.Router();

// Must come before /:id so "stats" is not treated as a student ObjectId
router.get('/stats', getStudentStats);

router.route('/').get(getStudents).post(createStudent);

router.route('/:id').get(getStudentById).put(updateStudent).delete(deleteStudent);

module.exports = router;
