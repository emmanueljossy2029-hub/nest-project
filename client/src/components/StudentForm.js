import { useEffect, useState } from 'react';
import { toDateInputValue } from '../utils/formatters';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buildInitialState = (initialData) => ({
  studentId: initialData?.studentId || '',
  firstName: initialData?.firstName || '',
  lastName: initialData?.lastName || '',
  email: initialData?.email || '',
  phone: initialData?.phone || '',
  gender: initialData?.gender || '',
  dateOfBirth: toDateInputValue(initialData?.dateOfBirth),
  course: initialData?.course || '',
  department: initialData?.department || '',
  year: initialData?.year ? String(initialData.year) : '',
  address: initialData?.address || '',
  enrollmentDate: toDateInputValue(initialData?.enrollmentDate) || toDateInputValue(new Date()),
  status: initialData?.status || 'Active',
});

function StudentForm({
  initialData = null,
  onSubmit,
  onCancel,
  isSubmitting = false,
  submitLabel = 'Save Student',
  serverError = '',
  serverFieldErrors = {},
}) {
  const [formData, setFormData] = useState(() => buildInitialState(initialData));
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    setFormData(buildInitialState(initialData));
  }, [initialData]);

  useEffect(() => {
    if (serverFieldErrors && Object.keys(serverFieldErrors).length > 0) {
      setFieldErrors((prev) => ({ ...prev, ...serverFieldErrors }));
    }
  }, [serverFieldErrors]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const updated = { ...prev };
        delete updated[name];
        return updated;
      });
    }
  };

  const validate = (values) => {
    const errors = {};

    if (!values.studentId.trim()) {
      errors.studentId = 'Student ID is required.';
    } else if (values.studentId.trim().length > 40) {
      errors.studentId = 'Student ID cannot exceed 40 characters.';
    }

    if (!values.firstName.trim()) {
      errors.firstName = 'First name is required.';
    } else if (values.firstName.trim().length > 60) {
      errors.firstName = 'First name cannot exceed 60 characters.';
    }

    if (!values.lastName.trim()) {
      errors.lastName = 'Last name is required.';
    } else if (values.lastName.trim().length > 60) {
      errors.lastName = 'Last name cannot exceed 60 characters.';
    }

    const trimmedEmail = values.email.trim();
    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!values.course.trim()) {
      errors.course = 'Course is required.';
    } else if (values.course.trim().length > 100) {
      errors.course = 'Course cannot exceed 100 characters.';
    }

    if (values.phone.trim().length > 30) {
      errors.phone = 'Phone number cannot exceed 30 characters.';
    }

    if (values.department.trim().length > 100) {
      errors.department = 'Department cannot exceed 100 characters.';
    }

    if (values.address.trim().length > 250) {
      errors.address = 'Address cannot exceed 250 characters.';
    }

    if (values.dateOfBirth) {
      const dob = new Date(values.dateOfBirth);
      if (Number.isNaN(dob.getTime())) {
        errors.dateOfBirth = 'Please provide a valid date of birth.';
      } else if (dob > new Date()) {
        errors.dateOfBirth = 'Date of birth cannot be in the future.';
      }
    }

    return errors;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const errors = validate(formData);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    const payload = {
      studentId: formData.studentId.trim(),
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim().toLowerCase(),
      phone: formData.phone.trim(),
      gender: formData.gender,
      dateOfBirth: formData.dateOfBirth,
      course: formData.course.trim(),
      department: formData.department.trim(),
      year: formData.year ? Number(formData.year) : '',
      address: formData.address.trim(),
      enrollmentDate: formData.enrollmentDate,
      status: formData.status,
    };

    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="alert alert-error" role="alert">
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label htmlFor="studentId" className="form-label">
            Student ID
            <span className="required-star" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="studentId"
            name="studentId"
            type="text"
            className={`text-input ${fieldErrors.studentId ? 'input-error' : ''}`}
            value={formData.studentId}
            onChange={handleChange}
            placeholder="e.g. STU-2026-001"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.studentId)}
            aria-describedby={fieldErrors.studentId ? 'studentId-error' : undefined}
          />
          {fieldErrors.studentId && (
            <span id="studentId-error" className="field-error" role="alert">
              {fieldErrors.studentId}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="status" className="form-label">
            Status
          </label>
          <select
            id="status"
            name="status"
            className={`select-input ${fieldErrors.status ? 'input-error' : ''}`}
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
          {fieldErrors.status && (
            <span className="field-error" role="alert">
              {fieldErrors.status}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="firstName" className="form-label">
            First Name
            <span className="required-star" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="firstName"
            name="firstName"
            type="text"
            className={`text-input ${fieldErrors.firstName ? 'input-error' : ''}`}
            value={formData.firstName}
            onChange={handleChange}
            placeholder="e.g. Maya"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.firstName)}
            aria-describedby={fieldErrors.firstName ? 'firstName-error' : undefined}
          />
          {fieldErrors.firstName && (
            <span id="firstName-error" className="field-error" role="alert">
              {fieldErrors.firstName}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="lastName" className="form-label">
            Last Name
            <span className="required-star" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="lastName"
            name="lastName"
            type="text"
            className={`text-input ${fieldErrors.lastName ? 'input-error' : ''}`}
            value={formData.lastName}
            onChange={handleChange}
            placeholder="e.g. Patel"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.lastName)}
            aria-describedby={fieldErrors.lastName ? 'lastName-error' : undefined}
          />
          {fieldErrors.lastName && (
            <span id="lastName-error" className="field-error" role="alert">
              {fieldErrors.lastName}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="email" className="form-label">
            Email Address
            <span className="required-star" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            className={`text-input ${fieldErrors.email ? 'input-error' : ''}`}
            value={formData.email}
            onChange={handleChange}
            placeholder="e.g. maya.patel@university.edu"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.email)}
            aria-describedby={fieldErrors.email ? 'email-error' : undefined}
          />
          {fieldErrors.email && (
            <span id="email-error" className="field-error" role="alert">
              {fieldErrors.email}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="phone" className="form-label">
            Phone Number
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            className={`text-input ${fieldErrors.phone ? 'input-error' : ''}`}
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g. +1 (555) 234-5678"
          />
          {fieldErrors.phone && (
            <span className="field-error" role="alert">
              {fieldErrors.phone}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="gender" className="form-label">
            Gender
          </label>
          <select
            id="gender"
            name="gender"
            className={`select-input ${fieldErrors.gender ? 'input-error' : ''}`}
            value={formData.gender}
            onChange={handleChange}
          >
            <option value="">Select gender (optional)</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
            <option value="Prefer not to say">Prefer not to say</option>
          </select>
          {fieldErrors.gender && (
            <span className="field-error" role="alert">
              {fieldErrors.gender}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="dateOfBirth" className="form-label">
            Date of Birth
          </label>
          <input
            id="dateOfBirth"
            name="dateOfBirth"
            type="date"
            className={`text-input ${fieldErrors.dateOfBirth ? 'input-error' : ''}`}
            value={formData.dateOfBirth}
            onChange={handleChange}
          />
          {fieldErrors.dateOfBirth && (
            <span className="field-error" role="alert">
              {fieldErrors.dateOfBirth}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="course" className="form-label">
            Course
            <span className="required-star" aria-hidden="true">
              *
            </span>
          </label>
          <input
            id="course"
            name="course"
            type="text"
            className={`text-input ${fieldErrors.course ? 'input-error' : ''}`}
            value={formData.course}
            onChange={handleChange}
            placeholder="e.g. B.Sc. Computer Science"
            aria-required="true"
            aria-invalid={Boolean(fieldErrors.course)}
            aria-describedby={fieldErrors.course ? 'course-error' : undefined}
          />
          {fieldErrors.course && (
            <span id="course-error" className="field-error" role="alert">
              {fieldErrors.course}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="department" className="form-label">
            Department
          </label>
          <input
            id="department"
            name="department"
            type="text"
            className={`text-input ${fieldErrors.department ? 'input-error' : ''}`}
            value={formData.department}
            onChange={handleChange}
            placeholder="e.g. Computer Science"
          />
          {fieldErrors.department && (
            <span className="field-error" role="alert">
              {fieldErrors.department}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="year" className="form-label">
            Academic Year
          </label>
          <select
            id="year"
            name="year"
            className={`select-input ${fieldErrors.year ? 'input-error' : ''}`}
            value={formData.year}
            onChange={handleChange}
          >
            <option value="">Select year (optional)</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
          </select>
          {fieldErrors.year && (
            <span className="field-error" role="alert">
              {fieldErrors.year}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="enrollmentDate" className="form-label">
            Enrollment Date
          </label>
          <input
            id="enrollmentDate"
            name="enrollmentDate"
            type="date"
            className={`text-input ${fieldErrors.enrollmentDate ? 'input-error' : ''}`}
            value={formData.enrollmentDate}
            onChange={handleChange}
          />
          {fieldErrors.enrollmentDate && (
            <span className="field-error" role="alert">
              {fieldErrors.enrollmentDate}
            </span>
          )}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="address" className="form-label">
            Address
          </label>
          <textarea
            id="address"
            name="address"
            rows={3}
            className={`textarea-input ${fieldErrors.address ? 'input-error' : ''}`}
            value={formData.address}
            onChange={handleChange}
            placeholder="Street address, city, state, postal code"
          />
          {fieldErrors.address && (
            <span className="field-error" role="alert">
              {fieldErrors.address}
            </span>
          )}
        </div>
      </div>

      <div className="form-footer">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={isSubmitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;
