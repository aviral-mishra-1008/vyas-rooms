import { useState } from 'react';
import { ArrowLeft, LogIn, AlertCircle } from '../components/Icons';
import { authAPI, userService } from '../services/api';
import '../styles/LoginPage.css';

function LoginPage({ onNavigate, onLoginSuccess }) {
  const [formData, setFormData] = useState({
    instituteId: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);

  const validateEmail = (email) => {
    return email.endsWith('@mnnit.ac.in');
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate
    const newErrors = {};

    if (!formData.instituteId) {
      newErrors.instituteId = 'Institute ID is required';
    } else if (!validateEmail(formData.instituteId)) {
      newErrors.instituteId = 'Institute ID must end with @mnnit.ac.in';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Call backend API
    setIsLoading(true);
    try {
      const response = await authAPI.login(formData.instituteId, formData.password);

      // Save token and user data
      userService.saveToken(response.token);
      userService.saveUserData({
        email: response.email,
        name: response.name,
        role: response.role
      });

      // Notify parent component of successful login
      if (onLoginSuccess) {
        onLoginSuccess(response);
      }

      // Redirect based on role
      if (response.role === 'ADMIN') {
        onNavigate('admin');
      } else {
        onNavigate('home');
      }

    } catch (error) {
      setErrors({ general: error.message || 'Login failed. Please try again.' });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <button className="btn-back-login" onClick={() => onNavigate('home')}>
        <ArrowLeft />
        <span>Back to Home</span>
      </button>

      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <img
              src="https://www.academics.mnnit.ac.in/webteam/img/logo-MNNIT.png"
              alt="MNNIT Logo"
              className="login-logo"
            />
            <h1>Welcome to VYAS</h1>
            <p>Sign in to your account</p>
          </div>

          <div className="info-note">
            <AlertCircle size={18} />
            <span><strong>Note:</strong> Only College Faculty are allowed to book rooms</span>
          </div>

          {errors.general && (
            <div className="error-banner">
              <AlertCircle size={18} />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="instituteId">Institute ID</label>
              <input
                type="email"
                id="instituteId"
                name="instituteId"
                placeholder="your.name@mnnit.ac.in"
                value={formData.instituteId}
                onChange={handleChange}
                className={errors.instituteId ? 'error' : ''}
              />
              {errors.instituteId && (
                <span className="error-message">{errors.instituteId}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                name="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                className={errors.password ? 'error' : ''}
              />
              {errors.password && (
                <span className="error-message">{errors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn-submit"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="spinner"></span>
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          <div className="login-footer">
            <p>Need help? Contact your system administrator</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
