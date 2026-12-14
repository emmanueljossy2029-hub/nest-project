const mongoose = require('mongoose');
const Student = require('../models/Student');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const ALLOWED_STATUSES = ['Active', 'Inactive'];
const ALLOWED_YEARS = [1, 2, 3, 4];
const ALLOWED_SORT_FIELDS = {
  name: 'name',
  firstName: 'firstName',
  lastName: 'lastName',
  studentId: 'studentId',
  enrollmentDate: 'enrollmentDate',
  createdAt: 'createdAt',
};

const MAX_LIMIT = 100;
const DEFAULT_LIMIT = 10;

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const trimOrEmpty = (value) => (typeof value === 'string' ? value.trim() : '');

const createHttpError = (statusCode, message, errors) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  if (errors) {
    error.errors = errors;
  }
  return error;
};

/**
 * Validates and sanitizes incoming student payload from req.body.
 * Never passes arbitrary user-supplied objects directly to Mongoose.
 */
const parseAndValidateStudentPayload = (body) => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw createHttpError(400, 'Request body must be a JSON object.');
  }

  const errors = {};

  const studentId = trimOrEmpty(body.studentId);
  const firstName = trimOrEmpty(body.firstName);
  const lastName = trimOrEmpty(body.lastName);
  const email = trimOrEmpty(body.email).toLowerCase();
  const phone = trimOrEmpty(body.phone);
  const gender = trimOrEmpty(body.gender);
  const course = trimOrEmpty(body.course);
  const department = trimOrEmpty(body.department);
  const address = trimOrEmpty(body.address);
  const status = trimOrEmpty(body.status) || 'Active';

  if (!studentId) {
    errors.studentId = 'Student ID is required.';
  } else if (studentId.length > 40) {
    errors.studentId = 'Student ID cannot exceed 40 characters.';
  }

  if (!firstName) {
    errors.firstName = 'First name is required.';
  } else if (firstName.length > 60) {
    errors.firstName = 'First name cannot exceed 60 characters.';
  }

  if (!lastName) {
    errors.lastName = 'Last name is required.';
  } else if (lastName.length > 60) {
    errors.lastName = 'Last name cannot exceed 60 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!course) {
    errors.course = 'Course is required.';
  } else if (course.length > 100) {
    errors.course = 'Course cannot exceed 100 characters.';
  }

  if (phone.length > 30) {
    errors.phone = 'Phone number cannot exceed 30 characters.';
  }

  if (department.length > 100) {
    errors.department = 'Department cannot exceed 100 characters.';
  }

  if (address.length > 250) {
    errors.address = 'Address cannot exceed 250 characters.';
  }

  if (gender && !ALLOWED_GENDERS.includes(gender)) {
    errors.gender = 'Gender must be Male, Female, Other, or Prefer not to say.';
  }

  if (!ALLOWED_STATUSES.includes(status)) {
    errors.status = 'Status must be Active or Inactive.';
  }

  let parsedYear;
  if (body.year !== undefined && body.year !== null && String(body.year).trim() !== '') {
    const numericYear = Number(body.year);
    if (!Number.isInteger(numericYear) || !ALLOWED_YEARS.includes(numericYear)) {
      errors.year = 'Year must be 1, 2, 3, or 4.';
    } else {
      parsedYear = numericYear;
    }
  }

  let parsedDob;
  if (body.dateOfBirth !== undefined && body.dateOfBirth !== null && String(body.dateOfBirth).trim() !== '') {
    const date = new Date(body.dateOfBirth);
    if (Number.isNaN(date.getTime())) {
      errors.dateOfBirth = 'Please provide a valid date of birth.';
    } else if (date > new Date()) {
      errors.dateOfBirth = 'Date of birth cannot be in the future.';
    } else {
      parsedDob = date;
    }
  }

  let parsedEnrollmentDate;
  if (
    body.enrollmentDate !== undefined &&
    body.enrollmentDate !== null &&
    String(body.enrollmentDate).trim() !== ''
  ) {
    const date = new Date(body.enrollmentDate);
    if (Number.isNaN(date.getTime())) {
      errors.enrollmentDate = 'Please provide a valid enrollment date.';
    } else {
      parsedEnrollmentDate = date;
    }
  }

  if (Object.keys(errors).length > 0) {
    throw createHttpError(400, 'Please fix the highlighted validation errors.', errors);
  }

  return {
    studentId,
    firstName,
    lastName,
    email,
    phone: phone || undefined,
    gender: gender || undefined,
    dateOfBirth: parsedDob,
    course,
    department: department || undefined,
    year: parsedYear,
    address: address || undefined,
    enrollmentDate: parsedEnrollmentDate,
    status,
  };
};

/**
 * GET /api/students/stats
 * Returns dashboard summary counts and recently added students.
 */
const getStudentStats = async (req, res, next) => {
  try {
    const [totalStudents, activeStudents, inactiveStudents, recentStudents] = await Promise.all([
      Student.countDocuments(),
      Student.countDocuments({ status: 'Active' }),
      Student.countDocuments({ status: 'Inactive' }),
      Student.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select('studentId firstName lastName email course department year status enrollmentDate createdAt'),
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        activeStudents,
        inactiveStudents,
        recentStudents,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students
 * Lists students with search, filters, sorting, and pagination.
 */
const getStudents = async (req, res, next) => {
  try {
    const query = {};

    const search = trimOrEmpty(req.query.search);
    if (search) {
      const pattern = new RegExp(escapeRegex(search), 'i');
      query.$or = [
        { studentId: pattern },
        { firstName: pattern },
        { lastName: pattern },
        { email: pattern },
      ];
    }

    const course = trimOrEmpty(req.query.course);
    if (course) {
      query.course = new RegExp(`^${escapeRegex(course)}$`, 'i');
    }

    const department = trimOrEmpty(req.query.department);
    if (department) {
      query.department = new RegExp(`^${escapeRegex(department)}$`, 'i');
    }

    const yearRaw = trimOrEmpty(req.query.year);
    if (yearRaw) {
      const yearNum = Number(yearRaw);
      if (!Number.isInteger(yearNum) || !ALLOWED_YEARS.includes(yearNum)) {
        return next(createHttpError(400, 'Invalid year filter. Year must be 1, 2, 3, or 4.'));
      }
      query.year = yearNum;
    }

    const status = trimOrEmpty(req.query.status);
    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return next(createHttpError(400, 'Invalid status filter. Status must be Active or Inactive.'));
      }
      query.status = status;
    }

    const requestedSort = trimOrEmpty(req.query.sortBy) || 'createdAt';
    const sortKey = ALLOWED_SORT_FIELDS[requestedSort];
    if (!sortKey) {
      return next(
        createHttpError(
          400,
          'Invalid sort field. Allowed fields: name, firstName, lastName, studentId, enrollmentDate, createdAt.'
        )
      );
    }

    const orderParam = trimOrEmpty(req.query.order).toLowerCase() || 'desc';
    if (orderParam !== 'asc' && orderParam !== 'desc') {
      return next(createHttpError(400, 'Invalid sort order. Allowed values: asc, desc.'));
    }
    const sortDirection = orderParam === 'asc' ? 1 : -1;

    const sortOptions =
      sortKey === 'name'
        ? { firstName: sortDirection, lastName: sortDirection }
        : { [sortKey]: sortDirection };

    const parsedPage = Number.parseInt(req.query.page, 10);
    const page = Number.isNaN(parsedPage) || parsedPage < 1 ? 1 : parsedPage;

    const parsedLimit = Number.parseInt(req.query.limit, 10);
    const limit =
      Number.isNaN(parsedLimit) || parsedLimit < 1
        ? DEFAULT_LIMIT
        : Math.min(parsedLimit, MAX_LIMIT);

    const skip = (page - 1) * limit;

    const [students, total, distinctCourses, distinctDepartments] = await Promise.all([
      Student.find(query).sort(sortOptions).skip(skip).limit(limit),
      Student.countDocuments(query),
      Student.distinct('course'),
      Student.distinct('department'),
    ]);

    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.status(200).json({
      success: true,
      data: students,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
      filters: {
        courses: distinctCourses.filter(Boolean).sort((a, b) => a.localeCompare(b)),
        departments: distinctDepartments.filter(Boolean).sort((a, b) => a.localeCompare(b)),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/students/:id
 * Fetches a single student by MongoDB ObjectId.
 */
const getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid student ID format.'));
    }

    const student = await Student.findById(id);
    if (!student) {
      return next(createHttpError(404, 'Student not found.'));
    }

    res.status(200).json({
      success: true,
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/students
 * Creates a new student record.
 */
const createStudent = async (req, res, next) => {
  try {
    const payload = parseAndValidateStudentPayload(req.body);
    const student = await Student.create(payload);

    res.status(201).json({
      success: true,
      message: 'Student created successfully.',
      data: student,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/students/:id
 * Updates an existing student record by MongoDB ObjectId.
 */
const updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid student ID format.'));
    }

    const student = await Student.findById(id);
    if (!student) {
      return next(createHttpError(404, 'Student not found.'));
    }

    const payload = parseAndValidateStudentPayload(req.body);

    student.studentId = payload.studentId;
    student.firstName = payload.firstName;
    student.lastName = payload.lastName;
    student.email = payload.email;
    student.phone = payload.phone;
    student.gender = payload.gender;
    student.dateOfBirth = payload.dateOfBirth;
    student.course = payload.course;
    student.department = payload.department;
    student.year = payload.year;
    student.address = payload.address;
    if (payload.enrollmentDate !== undefined) {
      student.enrollmentDate = payload.enrollmentDate;
    }
    student.status = payload.status;

    const updatedStudent = await student.save();

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updatedStudent,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/students/:id
 * Deletes a student record by MongoDB ObjectId.
 */
const deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createHttpError(400, 'Invalid student ID format.'));
    }

    const deletedStudent = await Student.findByIdAndDelete(id);
    if (!deletedStudent) {
      return next(createHttpError(404, 'Student not found.'));
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
      data: {
        _id: deletedStudent._id,
        studentId: deletedStudent.studentId,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getStudentStats,
  getStudents,
  getStudentById,
  createStudent,
  updateStudent,
  deleteStudent,
};
