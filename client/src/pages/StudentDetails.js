import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import studentService, { extractApiError } from '../services/studentService';
import { formatDate } from '../utils/formatters';

function StudentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  const fetchStudent = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await studentService.getStudentById(id);
      setStudent(response.data);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load student details.');
      setErrorMessage(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleDelete = async () => {
    if (!student) {
      return;
    }

    setIsDeleting(true);
    try {
      await studentService.deleteStudent(student._id);
      navigate('/students', {
        state: {
          successMessage: `Deleted student "${student.firstName} ${student.lastName}" (${student.studentId}).`,
        },
      });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete student.');
      setErrorMessage(parsed.message);
      setIsDeleteOpen(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <section aria-labelledby="student-details-heading">
      <div className="page-header">
        <div>
          <h1 id="student-details-heading" className="page-title">
            {student ? `${student.firstName} ${student.lastName}` : 'Student Details'}
          </h1>
          <p className="page-subtitle">
            {student ? `Student ID: ${student.studentId}` : 'View complete student profile.'}
          </p>
        </div>

        <div className="page-actions">
          <Link to="/students" className="btn btn-secondary">
            Back to Students
          </Link>
          {student && (
            <>
              <Link to={`/students/${student._id}/edit`} className="btn btn-primary">
                Edit Student
              </Link>
              <button
                type="button"
                className="btn btn-danger"
                onClick={() => setIsDeleteOpen(true)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="alert alert-success" role="status">
          <span>{successMessage}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setSuccessMessage('')}
            aria-label="Dismiss notification"
          >
            &times;
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="card">
          <Loading message="Loading student details..." />
        </div>
      ) : errorMessage ? (
        <div className="card">
          <div className="state-box" role="alert">
            <h2 className="state-title">Student record unavailable</h2>
            <p className="state-description">{errorMessage}</p>
            <Link to="/students" className="btn btn-primary">
              Back to Students
            </Link>
          </div>
        </div>
      ) : (
        <div className="details-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Personal Information</h2>
              <StatusBadge status={student.status} />
            </div>
            <div className="card-body">
              <dl className="detail-list">
                <div>
                  <dt className="detail-term">Student ID</dt>
                  <dd className="detail-value">
                    <span className="student-id-chip">{student.studentId}</span>
                  </dd>
                </div>
                <div>
                  <dt className="detail-term">Full Name</dt>
                  <dd className="detail-value">
                    {student.firstName} {student.lastName}
                  </dd>
                </div>
                <div>
                  <dt className="detail-term">Email Address</dt>
                  <dd className="detail-value">{student.email}</dd>
                </div>
                <div>
                  <dt className="detail-term">Phone</dt>
                  <dd className="detail-value">{student.phone || '—'}</dd>
                </div>
                <div>
                  <dt className="detail-term">Gender</dt>
                  <dd className="detail-value">{student.gender || '—'}</dd>
                </div>
                <div>
                  <dt className="detail-term">Date of Birth</dt>
                  <dd className="detail-value">{formatDate(student.dateOfBirth)}</dd>
                </div>
                <div className="detail-item-full">
                  <dt className="detail-term">Address</dt>
                  <dd className="detail-value">{student.address || '—'}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Academic &amp; Enrollment Details</h2>
            </div>
            <div className="card-body">
              <dl className="detail-list">
                <div>
                  <dt className="detail-term">Course</dt>
                  <dd className="detail-value">{student.course}</dd>
                </div>
                <div>
                  <dt className="detail-term">Department</dt>
                  <dd className="detail-value">{student.department || '—'}</dd>
                </div>
                <div>
                  <dt className="detail-term">Academic Year</dt>
                  <dd className="detail-value">
                    {student.year ? `Year ${student.year}` : '—'}
                  </dd>
                </div>
                <div>
                  <dt className="detail-term">Enrollment Date</dt>
                  <dd className="detail-value">{formatDate(student.enrollmentDate)}</dd>
                </div>
                <div>
                  <dt className="detail-term">Created At</dt>
                  <dd className="detail-value">{formatDate(student.createdAt)}</dd>
                </div>
                <div>
                  <dt className="detail-term">Last Updated</dt>
                  <dd className="detail-value">{formatDate(student.updatedAt)}</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={isDeleteOpen}
        title="Delete Student Record"
        message={
          student
            ? `Are you sure you want to permanently delete ${student.firstName} ${student.lastName} (${student.studentId})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        isProcessing={isDeleting}
        onConfirm={handleDelete}
        onCancel={() => setIsDeleteOpen(false)}
      />
    </section>
  );
}

export default StudentDetails;
