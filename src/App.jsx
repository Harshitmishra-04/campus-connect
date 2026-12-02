import { lazy, Suspense } from 'react';
import { Routes, Route, Link, NavLink } from 'react-router-dom';
import Home from './pages/Home';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './AuthContext';


// These pages are downloaded only when the user visits them
const EventDetails = lazy(() => import('./pages/EventDetails'));
const CreateEvent = lazy(() => import('./pages/CreateEvent'));
const EditEvent = lazy(() => import('./pages/EditEvent'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Predict = lazy(() => import('./pages/Predict'));

export default function App() {
  const { user, logout } = useAuth();

  return (
    <>
      <nav className='nav' aria-label='Main navigation'>
        <Link className='brand' to='/' aria-label='CampusConnect home'>
          <span className='brand-mark' aria-hidden='true'>CC</span>
          <span className='brand-name'>Campus<span>Connect</span></span>
        </Link>
        <div className='nav-links'>
          <NavLink to='/' end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Discover
          </NavLink>
          <NavLink to='/predict' className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Placement predictor
          </NavLink>
          {user && user.role === 'admin' && (
            <NavLink to='/create' className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Create event
            </NavLink>
          )}
        </div>
        <div className='nav-actions'>
        {user ? (
          <>
            <span className='user-greeting'>Hi, {user.name}</span>
            <button className='link-button' onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <NavLink to='/login' className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
              Login
            </NavLink>
            <NavLink to='/register' className={({ isActive }) => `nav-link nav-cta${isActive ? ' active' : ''}`}>
              Join campus
            </NavLink>
          </>
        )}
        </div>
      </nav>
      <Suspense fallback={<main className='container'><p>Loading page...</p></main>}>
        <Routes>
          <Route path='/' element={<Home />} />
          <Route path='/events/:id' element={<EventDetails />} />
          <Route
            path='/create'
            element={
              <ProtectedRoute role='admin'>
                <CreateEvent />
              </ProtectedRoute>
            }
          />
          <Route
            path='/events/:id/edit'
            element={
              <ProtectedRoute role='admin'>
                <EditEvent />
              </ProtectedRoute>
            }
          />
          <Route path='/login' element={<Login />} />
          <Route path='/register' element={<Register />} />
          <Route path='/predict' element={<Predict />} />
          <Route path='*' element={<main className='container'><p>Page not found</p></main>} />
        </Routes>
      </Suspense>
      <footer className='site-footer'>
        <span><strong>CampusConnect</strong> · Your campus, connected.</span>
        <span>Discover. Meet. Take part.</span>
      </footer>
    </>
  );
}
