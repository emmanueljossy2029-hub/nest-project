import { useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AddStudent from './pages/AddStudent';
import Dashboard from './pages/Dashboard';
import EditStudent from './pages/EditStudent';
import StudentDetails from './pages/StudentDetails';
import Students from './pages/Students';

const getPageTitle = (pathname) => {
  if (pathname === '/') {
    return 'Dashboard';
  }
  if (pathname === '/students') {
    return 'Students Directory';
  }
  if (pathname === '/students/add') {
    return 'Add Student';
  }
  if (/^\/students\/[^/]+\/edit$/.test(pathname)) {
    return 'Edit Student';
  }
  if (/^\/students\/[^/]+$/.test(pathname)) {
    return 'Student Details';
  }
  return 'Student Management System';
};

function NotFoundPage() {
  return (
    <div className="card">
      <div className="state-box">
        <h1 className="state-title">Page Not Found</h1>
        <p className="state-description">
          The page you requested does not exist.
        </p>
        <Link to="/" className="btn btn-primary">
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}

function AppLayout() {
  const location = useLocation();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const pageTitle = getPageTitle(location.pathname);

  return (
    <div className="app-shell">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <div className="main-wrapper">
        <Navbar
          pageTitle={pageTitle}
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/students" element={<Students />} />
            <Route path="/students/add" element={<AddStudent />} />
            <Route path="/students/:id" element={<StudentDetails />} />
            <Route path="/students/:id/edit" element={<EditStudent />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
