import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import ConfirmDialog from '../components/ConfirmDialog';
import Loading from '../components/Loading';
import Pagination from '../components/Pagination';
import SearchBar from '../components/SearchBar';
import StudentTable from '../components/StudentTable';
import studentService, { extractApiError } from '../services/studentService';

function Students() {
  const location = useLocation();
  const navigate = useNavigate();

  const [students, setStudents] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [filterOptions, setFilterOptions] = useState({
    courses: [],
    departments: [],
  });

  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [order, setOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState(location.state?.successMessage || '');

  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Clear router state so reload doesn't replay old banner
  useEffect(() => {
    if (location.state?.successMessage) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const fetchStudents = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await studentService.getStudents({
        search: debouncedSearch,
        course: courseFilter,
        department: departmentFilter,
        year: yearFilter,
        status: statusFilter,
        sortBy,
        order,
        page,
        limit,
      });

      setStudents(response.data || []);
      setPagination(
        response.pagination || {
          page,
          limit,
          total: 0,
          totalPages: 1,
        }
      );
      if (response.filters) {
        setFilterOptions({
          courses: response.filters.courses || [],
          departments: response.filters.departments || [],
        });
      }
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to load students.');
      setErrorMessage(parsed.message);
    } finally {
      setIsLoading(false);
    }
  }, [
    debouncedSearch,
    courseFilter,
    departmentFilter,
    yearFilter,
    statusFilter,
    sortBy,
    order,
    page,
    limit,
  ]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  const hasActiveFilters = Boolean(
    debouncedSearch || courseFilter || departmentFilter || yearFilter || statusFilter
  );

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setCourseFilter('');
    setDepartmentFilter('');
    setYearFilter('');
    setStatusFilter('');
    setSortBy('createdAt');
    setOrder('desc');
    setPage(1);
  };

  const handleConfirmDelete = async () => {
    if (!studentToDelete) {
      return;
    }

    setIsDeleting(true);
    setErrorMessage('');

    try {
      await studentService.deleteStudent(studentToDelete._id);
      const deletedName = `${studentToDelete.firstName} ${studentToDelete.lastName}`;
      setStudentToDelete(null);
      setSuccessMessage(`Deleted student "${deletedName}" (${studentToDelete.studentId}).`);

      if (students.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        fetchStudents();
      }
    } catch (error) {
      const parsed = extractApiError(error, 'Failed to delete student.');
      setErrorMessage(parsed.message);
      setStudentToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const courseChoices =
    courseFilter && !filterOptions.courses.includes(courseFilter)
      ? [courseFilter, ...filterOptions.courses]
      : filterOptions.courses;

  const departmentChoices =
    departmentFilter && !filterOptions.departments.includes(departmentFilter)
      ? [departmentFilter, ...filterOptions.departments]
      : filterOptions.departments;

  return (
    <section aria-labelledby="students-heading">
      <div className="page-header">
        <div>
          <h1 id="students-heading" className="page-title">
            Students
          </h1>
          <p className="page-subtitle">
            Search, filter, sort, and manage student records.
          </p>
        </div>
        <div className="page-actions">
          <Link to="/students/add" className="btn btn-primary">
            Add Student
          </Link>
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

      {errorMessage && (
        <div className="alert alert-error" role="alert">
          <span>{errorMessage}</span>
          <button
            type="button"
            className="alert-close"
            onClick={() => setErrorMessage('')}
            aria-label="Dismiss error"
          >
            &times;
          </button>
        </div>
      )}

      <div className="card">
        <div className="toolbar">
          <div className="toolbar-top">
            <SearchBar
              value={searchInput}
              onChange={setSearchInput}
              onClear={() => {
                setSearchInput('');
                setDebouncedSearch('');
                setPage(1);
              }}
            />

            {hasActiveFilters && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleResetFilters}
              >
                Reset Filters
              </button>
            )}
          </div>

          <div className="filters-row">
            <div className="filter-group">
              <label htmlFor="filter-course" className="filter-label">
                Course
              </label>
              <select
                id="filter-course"
                className="select-input"
                value={courseFilter}
                onChange={(event) => {
                  setCourseFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All courses</option>
                {courseChoices.map((course) => (
                  <option key={course} value={course}>
                    {course}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="filter-department" className="filter-label">
                Department
              </label>
              <select
                id="filter-department"
                className="select-input"
                value={departmentFilter}
                onChange={(event) => {
                  setDepartmentFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All departments</option>
                {departmentChoices.map((department) => (
                  <option key={department} value={department}>
                    {department}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="filter-year" className="filter-label">
                Year
              </label>
              <select
                id="filter-year"
                className="select-input"
                value={yearFilter}
                onChange={(event) => {
                  setYearFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All years</option>
                <option value="1">Year 1</option>
                <option value="2">Year 2</option>
                <option value="3">Year 3</option>
                <option value="4">Year 4</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="filter-status" className="filter-label">
                Status
              </label>
              <select
                id="filter-status"
                className="select-input"
                value={statusFilter}
                onChange={(event) => {
                  setStatusFilter(event.target.value);
                  setPage(1);
                }}
              >
                <option value="">All statuses</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="sort-by" className="filter-label">
                Sort By
              </label>
              <select
                id="sort-by"
                className="select-input"
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setPage(1);
                }}
              >
                <option value="createdAt">Recently Added</option>
                <option value="name">Name</option>
                <option value="studentId">Student ID</option>
                <option value="enrollmentDate">Enrollment Date</option>
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="sort-order" className="filter-label">
                Order
              </label>
              <select
                id="sort-order"
                className="select-input"
                value={order}
                onChange={(event) => {
                  setOrder(event.target.value);
                  setPage(1);
                }}
              >
                <option value="desc">Descending</option>
                <option value="asc">Ascending</option>
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <Loading message="Loading students..." />
        ) : errorMessage && students.length === 0 ? (
          <div className="state-box">
            <h2 className="state-title">Could not load students</h2>
            <p className="state-description">{errorMessage}</p>
            <button type="button" className="btn btn-primary" onClick={fetchStudents}>
              Retry
            </button>
          </div>
        ) : students.length === 0 ? (
          <div className="state-box">
            <h2 className="state-title">
              {hasActiveFilters ? 'No matching students found' : 'No students registered yet'}
            </h2>
            <p className="state-description">
              {hasActiveFilters
                ? 'Try adjusting or clearing your search query and filter selections.'
                : 'Get started by adding your first student record.'}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Clear Search &amp; Filters
              </button>
            ) : (
              <Link to="/students/add" className="btn btn-primary">
                Add Student
              </Link>
            )}
          </div>
        ) : (
          <>
            <StudentTable students={students} onRequestDelete={setStudentToDelete} />
            <Pagination
              page={pagination.page}
              limit={pagination.limit}
              total={pagination.total}
              totalPages={pagination.totalPages}
              onPageChange={setPage}
              onLimitChange={(newLimit) => {
                setLimit(newLimit);
                setPage(1);
              }}
            />
          </>
        )}
      </div>

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record"
        message={
          studentToDelete
            ? `Are you sure you want to permanently delete ${studentToDelete.firstName} ${studentToDelete.lastName} (${studentToDelete.studentId})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        isProcessing={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </section>
  );
}

export default Students;
