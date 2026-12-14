import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/formatters';

function StudentTable({ students, onRequestDelete }) {
  return (
    <>
      {/* Desktop & Tablet Table */}
      <div className="table-responsive">
        <table className="data-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Name</th>
              <th>Course</th>
              <th>Department</th>
              <th>Year</th>
              <th>Enrolled</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const fullName = `${student.firstName} ${student.lastName}`;
              return (
                <tr key={student._id}>
                  <td>
                    <span className="student-id-chip">{student.studentId}</span>
                  </td>
                  <td>
                    <Link to={`/students/${student._id}`} className="student-name-link">
                      {fullName}
                    </Link>
                    <div className="student-subtext">{student.email}</div>
                  </td>
                  <td>{student.course}</td>
                  <td>{student.department || '—'}</td>
                  <td>{student.year ? `Year ${student.year}` : '—'}</td>
                  <td>{formatDate(student.enrollmentDate)}</td>
                  <td>
                    <StatusBadge status={student.status} />
                  </td>
                  <td>
                    <div className="table-actions">
                      <Link
                        to={`/students/${student._id}`}
                        className="btn btn-secondary btn-sm"
                        aria-label={`View details for ${fullName}`}
                      >
                        View
                      </Link>
                      <Link
                        to={`/students/${student._id}/edit`}
                        className="btn btn-secondary btn-sm"
                        aria-label={`Edit ${fullName}`}
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onRequestDelete(student)}
                        aria-label={`Delete ${fullName}`}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="mobile-student-cards">
        {students.map((student) => {
          const fullName = `${student.firstName} ${student.lastName}`;
          return (
            <article key={student._id} className="mobile-student-card">
              <div className="mobile-card-top">
                <div>
                  <span className="student-id-chip">{student.studentId}</span>
                  <div style={{ marginTop: 6 }}>
                    <Link to={`/students/${student._id}`} className="student-name-link">
                      {fullName}
                    </Link>
                  </div>
                  <div className="student-subtext">{student.email}</div>
                </div>
                <StatusBadge status={student.status} />
              </div>

              <div className="mobile-card-meta">
                <div>
                  <strong>Course:</strong> {student.course}
                </div>
                <div>
                  <strong>Department:</strong> {student.department || '—'}
                </div>
                <div>
                  <strong>Year:</strong> {student.year ? `Year ${student.year}` : '—'}
                </div>
                <div>
                  <strong>Enrolled:</strong> {formatDate(student.enrollmentDate)}
                </div>
              </div>

              <div className="mobile-card-actions">
                <Link
                  to={`/students/${student._id}`}
                  className="btn btn-secondary btn-sm"
                  aria-label={`View details for ${fullName}`}
                >
                  View
                </Link>
                <Link
                  to={`/students/${student._id}/edit`}
                  className="btn btn-secondary btn-sm"
                  aria-label={`Edit ${fullName}`}
                >
                  Edit
                </Link>
                <button
                  type="button"
                  className="btn btn-danger btn-sm"
                  onClick={() => onRequestDelete(student)}
                  aria-label={`Delete ${fullName}`}
                >
                  Delete
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}

export default StudentTable;
