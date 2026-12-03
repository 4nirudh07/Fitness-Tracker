import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthField from '../components/AuthField.jsx';
import api, { getApiErrorMessage } from '../utils/api.js';

/**
 * User registration page connected to POST /api/auth/signup.
 */
function Signup() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const formData = new FormData(event.currentTarget);
    const name = formData.get('name');
    const email = formData.get('email');
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await api.post('/api/auth/signup', {
        name,
        email,
        password,
      });

      navigate('/login', {
        replace: true,
        state: { message: 'Account created. You can now sign in.' },
      });
    } catch (requestError) {
      setError(
        getApiErrorMessage(
          requestError,
          'Unable to create your account. Check that the API server is running.',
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
          Start Training
        </p>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">
          Set up your profile to track workouts, progress, and goals.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <AuthField
          label="Name"
          name="name"
          type="text"
          icon="user"
          placeholder="Alex Mercer"
          autoComplete="name"
        />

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
          placeholder="Minimum 8 characters"
          autoComplete="new-password"
          minLength={8}
          hint="Use at least 8 characters."
        />

        <AuthField
          label="Confirm password"
          name="confirmPassword"
          type="password"
          icon="lock"
          placeholder="Re-enter your password"
          autoComplete="new-password"
          minLength={8}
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
              Creating account...
            </>
          ) : (
            <>
              <span>Create account</span>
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
        Already have an account?
        <Link to="/login">Sign in</Link>
      </p>
    </section>
  );
}

export default Signup;
