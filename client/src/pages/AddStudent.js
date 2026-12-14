import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import StudentForm from '../components/StudentForm';
import studentService, { extractApiError } from '../services/studentService';

function AddStudent() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});

  const handleCreate = async (payload) => {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});

    try {
      const response = await studentService.createStudent(payload);
      const created = response.data;
      navigate('/students', {
        state: {
          successMessage: `Student "${created.firstName} ${created.lastName}" (${created.studentId}) was added successfully.`,
        },
      });
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to create student.');
      setServerError(parsed.message);
      setServerFieldErrors(parsed.errors);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="add-student-heading">
      <div className="page-header">
        <div>
          <h1 id="add-student-heading" className="page-title">
            Add Student
          </h1>
          <p className="page-subtitle">
            Register a new student record. Fields marked with * are required.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/students" className="btn btn-secondary">
            Back to Students
          </Link>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <StudentForm
            onSubmit={handleCreate}
            onCancel={() => navigate('/students')}
            isSubmitting={isSubmitting}
            submitLabel="Create Student"
            serverError={serverError}
            serverFieldErrors={serverFieldErrors}
          />
        </div>
      </div>
    </section>
  );
}

export default AddStudent;
