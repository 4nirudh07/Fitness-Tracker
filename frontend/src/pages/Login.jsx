import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AuthField from '../components/AuthField.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

/**
 * User login page connected to POST /api/auth/login.
 */
function Login({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const formData = new FormData(event.currentTarget);
    const email = formData.get('email');
    const password = formData.get('password');

    setIsSubmitting(true);
    try {
      const { data } = await api.post('/api/auth/login', {
        email,
        password,
      });

      if (!data.token) {
        setError('The server did not return a login token. Please try again.');
        return;
      }

      onLogin?.(data.token, data.user);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          'Unable to sign in. Check that the API server is running.',
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <div className="auth-header">
        <p className="auth-eyebrow">
          <span className="auth-eyebrow-dot" aria-hidden="true" />
          Member Access
        </p>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">
          Sign in to open your training dashboard and analytics.
        </p>

        {location.state?.message && (
          <p role="status" className="auth-status">
            {location.state.message}
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <AuthField
          label="Email"
          name="email"
          type="email"
          icon="mail"
          placeholder="you@example.com"
          autoComplete="email"
        />

        <AuthField
          label="Password"
          name="password"
          type="password"
          icon="lock"
          placeholder="Enter your password"
          autoComplete="current-password"
        />

        {error && (
          <p role="alert" className="auth-error">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="auth-submit"
        >
          {isSubmitting ? (
            <>
              <span className="auth-spinner" aria-hidden="true" />
              Signing in...
            </>
          ) : (
            <>
              <span>Login to Dashboard</span>
              <span className="auth-submit-arrow" aria-hidden="true">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M5 12h14" />
                  <path d="m12 5 7 7-7 7" />
                </svg>
              </span>
            </>
          )}
        </button>
      </form>

      <p className="auth-footer">
        New to Fitness Tracker?
        <Link to="/signup">Create an account</Link>
      </p>
    </section>
  );
}

export default Login;
