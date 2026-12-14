import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Loading from '../components/Loading';
import StatusBadge from '../components/StatusBadge';
import studentService, { extractApiError } from '../services/studentService';
import { formatDate } from '../utils/formatters';

function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    recentStudents: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      const response = await studentService.getStats();
      setStats(response.data);
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load dashboard statistics.');
      setErrorMessage(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  return (
    <section aria-labelledby="dashboard-heading">
      <div className="page-header">
        <div>
          <h1 id="dashboard-heading" className="page-title">
            Dashboard
          </h1>
          <p className="page-subtitle">
            Overview of student enrollment and recent records.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/students" className="btn btn-secondary">
            View All Students
          </Link>
          <Link to="/students/add" className="btn btn-primary">
            Add Student
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="card">
          <Loading message="Loading dashboard statistics..." />
        </div>
      ) : errorMessage ? (
        <div className="card">
          <div className="state-box" role="alert">
            <h2 className="state-title">Unable to load dashboard</h2>
            <p className="state-description">{errorMessage}</p>
            <button type="button" className="btn btn-primary" onClick={fetchDashboard}>
              Retry
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <article className="stat-card">
              <div>
                <p className="stat-label">Total Students</p>
                <p className="stat-value">{stats.totalStudents}</p>
                <p className="stat-helper">All registered records</p>
              </div>
              <span className="stat-icon stat-icon-total" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                  <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </span>
            </article>

            <article className="stat-card">
              <div>
                <p className="stat-label">Active Students</p>
                <p className="stat-value">{stats.activeStudents}</p>
                <p className="stat-helper">Currently enrolled</p>
              </div>
              <span className="stat-icon stat-icon-active" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              </span>
            </article>

            <article className="stat-card">
              <div>
                <p className="stat-label">Inactive Students</p>
                <p className="stat-value">{stats.inactiveStudents}</p>
                <p className="stat-helper">On leave or graduated</p>
              </div>
              <span className="stat-icon stat-icon-inactive" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="8" y1="12" x2="16" y2="12" />
                </svg>
              </span>
            </article>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recently Added Students</h2>
              <Link to="/students" className="btn btn-secondary btn-sm">
                Manage Students
              </Link>
            </div>

            {stats.recentStudents.length === 0 ? (
              <div className="state-box">
                <h3 className="state-title">No students yet</h3>
                <p className="state-description">
                  Add your first student record to start tracking enrollments and statistics.
                </p>
                <Link to="/students/add" className="btn btn-primary">
                  Add First Student
                </Link>
              </div>
            ) : (
              <>
                <div className="table-responsive">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Student ID</th>
                        <th>Name</th>
                        <th>Course</th>
                        <th>Department</th>
                        <th>Enrolled</th>
                        <th>Status</th>
                        <th>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.recentStudents.map((student) => (
                        <tr key={student._id}>
                          <td>
                            <span className="student-id-chip">{student.studentId}</span>
                          </td>
                          <td>
                            <Link to={`/students/${student._id}`} className="student-name-link">
                              {student.firstName} {student.lastName}
                            </Link>
                            <div className="student-subtext">{student.email}</div>
                          </td>
                          <td>{student.course}</td>
                          <td>{student.department || '—'}</td>
                          <td>{formatDate(student.enrollmentDate)}</td>
                          <td>
                            <StatusBadge status={student.status} />
                          </td>
                          <td>
                            <Link to={`/students/${student._id}`} className="btn btn-secondary btn-sm">
                              View
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mobile-student-cards">
                  {stats.recentStudents.map((student) => (
                    <article key={student._id} className="mobile-student-card">
                      <div className="mobile-card-top">
                        <div>
                          <span className="student-id-chip">{student.studentId}</span>
                          <div style={{ marginTop: 6 }}>
                            <Link to={`/students/${student._id}`} className="student-name-link">
                              {student.firstName} {student.lastName}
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
                          <strong>Enrolled:</strong> {formatDate(student.enrollmentDate)}
                        </div>
                      </div>
                      <div className="mobile-card-actions">
                        <Link to={`/students/${student._id}`} className="btn btn-secondary btn-sm">
                          View Details
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            )}
          </div>
        </>
      )}
    </section>
  );
}

export default Dashboard;
