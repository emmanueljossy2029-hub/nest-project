const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const studentSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: [true, 'Student ID is required.'],
      unique: true,
      trim: true,
      maxlength: [40, 'Student ID cannot exceed 40 characters.'],
    },
    firstName: {
      type: String,
      required: [true, 'First name is required.'],
      trim: true,
      maxlength: [60, 'First name cannot exceed 60 characters.'],
    },
    lastName: {
      type: String,
      required: [true, 'Last name is required.'],
      trim: true,
      maxlength: [60, 'Last name cannot exceed 60 characters.'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required.'],
      unique: true,
      trim: true,
      lowercase: true,
      validate: {
        validator: (value) => EMAIL_REGEX.test(value),
        message: 'Please provide a valid email address.',
      },
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [30, 'Phone number cannot exceed 30 characters.'],
    },
    gender: {
      type: String,
      enum: {
        values: ['Male', 'Female', 'Other', 'Prefer not to say'],
        message: 'Gender must be Male, Female, Other, or Prefer not to say.',
      },
    },
    dateOfBirth: {
      type: Date,
    },
    course: {
      type: String,
      required: [true, 'Course is required.'],
      trim: true,
      maxlength: [100, 'Course cannot exceed 100 characters.'],
    },
    department: {
      type: String,
      trim: true,
      maxlength: [100, 'Department cannot exceed 100 characters.'],
    },
    year: {
      type: Number,
      enum: {
        values: [1, 2, 3, 4],
        message: 'Year must be 1, 2, 3, or 4.',
      },
    },
    address: {
      type: String,
      trim: true,
      maxlength: [250, 'Address cannot exceed 250 characters.'],
    },
    enrollmentDate: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Status must be Active or Inactive.',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for commonly searched, filtered, and sorted fields
studentSchema.index({ firstName: 1, lastName: 1 });
studentSchema.index({ course: 1 });
studentSchema.index({ department: 1 });
studentSchema.index({ year: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ enrollmentDate: -1 });
studentSchema.index({ createdAt: -1 });

const Student = mongoose.model('Student', studentSchema);

module.exports = Student;
