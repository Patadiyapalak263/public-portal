import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import FormCard from '../components/common/FormCard';
import Input from '../components/common/Input';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusAlert, setStatusAlert] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (values) => {
    const errors = {};
    const email = values.email.trim();

    if (!email) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!values.password) {
      errors.password = 'Password is required';
    } else if (values.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }

    return errors;
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (statusAlert) {
      setStatusAlert(null);
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate(formData);

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setStatusAlert({
        variant: 'error',
        message: 'Please correct the highlighted fields before continuing.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusAlert(null);

    try {
      await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      setStatusAlert({
        variant: 'success',
        message: 'Signed in successfully. Redirecting to your Security Hub...',
      });

      const destination = location.state?.from?.pathname || '/dashboard';
      setTimeout(() => {
        navigate(destination, { replace: true });
      }, 300);
    } catch (error) {
      const apiMessage = !error?.response
        ? 'Unable to reach the backend server. Please verify the API server is running.'
        : error?.response?.data?.message ||
          'Unable to sign in. Please verify your credentials and try again.';
      setStatusAlert({
        variant: 'error',
        message: apiMessage,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-8.5rem)] items-center justify-center px-4 py-12 sm:px-6">
      <FormCard
        icon={ShieldCheck}
        badge="FundedSpark Auth"
        title="Sign in to your account"
        subtitle="Access your FundedSpark trader portal and security hub."
        footer={
          <p>
            New to FundedSpark?{' '}
            <Link
              to="/register"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Create a trader account
            </Link>
          </p>
        }
      >
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {statusAlert && (
            <Alert
              variant={statusAlert.variant}
              message={statusAlert.message}
              onClose={() => setStatusAlert(null)}
            />
          )}

          <Input
            id="login-email"
            name="email"
            label="Email address"
            type="email"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            placeholder="trader@example.com"
            autoComplete="email"
            required
            error={fieldErrors.email}
          />

          <div className="space-y-1.5">
            <Input
              id="login-password"
              name="password"
              label="Password"
              type="password"
              icon={Lock}
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
              showPasswordToggle
              error={fieldErrors.password}
            />
            <div className="flex justify-end">
              <Link
                to="/forgot-password"
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Forgot password?
              </Link>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </Button>
        </form>
      </FormCard>
    </div>
  );
}
