import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Loading from '../components/Loading';
import StudentForm from '../components/StudentForm';
import studentService, { extractApiError } from '../services/studentService';

function EditStudent() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [student, setStudent] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const fetchStudent = useCallback(async () => {
    setIsLoading(true);
    setLoadError('');
    try {
      const response = await studentService.getStudentById(id);
      setStudent(response.data);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load student details.');
      setLoadError(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchStudent();
  }, [fetchStudent]);

  const handleUpdate = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      const response = await studentService.updateStudent(id, payload);
      const updated = response.data;
      navigate(`/students/${id}`, {
        state: {
          successMessage: `Student "${updated.firstName} ${updated.lastName}" updated successfully.`,
        },
      });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to update student.');
      setServerError(parsed.message);
      setServerFieldErrors(parsed.errors);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="edit-student-heading">
      <div className="page-header">
        <div>
          <h1 id="edit-student-heading" className="page-title">
            Edit Student
          </h1>
          <p className="page-subtitle">
            Update student profile and academic enrollment information.
          </p>
        </div>
        <div className="page-actions">
          <Link to={student ? `/students/${id}` : '/students'} className="btn btn-secondary">
            Back
          </Link>
        </div>
      </div>

      <div className="card">
        {isLoading ? (
          <Loading message="Loading student record..." />
        ) : loadError ? (
          <div className="state-box" role="alert">
            <h2 className="state-title">Unable to load student</h2>
            <p className="state-description">{loadError}</p>
            <div className="page-actions">
              <Link to="/students" className="btn btn-secondary">
                Back to Students
              </Link>
              <button type="button" className="btn btn-primary" onClick={fetchStudent}>
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="card-body">
            <StudentForm
              initialData={student}
              onSubmit={handleUpdate}
              onCancel={() => navigate(`/students/${id}`)}
              isSubmitting={isSubmitting}
              submitLabel="Update Student"
              serverError={serverError}
              serverFieldErrors={serverFieldErrors}
            />
          </div>
        )}
      </div>
    </section>
  );
}

export default EditStudent;
