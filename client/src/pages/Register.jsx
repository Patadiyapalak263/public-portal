import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Globe, Lock, Mail, User, UserPlus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import FormCard from '../components/common/FormCard';
import Input from '../components/common/Input';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    country: '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [statusAlert, setStatusAlert] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (values) => {
    const errors = {};

    if (!values.name.trim()) {
      errors.name = 'Full name is required';
    }

    const email = values.email.trim();
    if (!email) {
      errors.email = 'Email is required';
    } else if (!EMAIL_REGEX.test(email)) {
      errors.email = 'Please enter a valid email address';
    }

    if (!values.password) {
      errors.password = 'Password is required';
    } else if (values.password.length < 8) {
      errors.password = 'Password must be at least 8 characters long';
    }

    if (!values.country.trim()) {
      errors.country = 'Country is required';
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
        message: 'Please fix the validation errors below before submitting.',
      });
      return;
    }

    setIsSubmitting(true);
    setStatusAlert(null);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        country: formData.country.trim(),
      });

      setStatusAlert({
        variant: 'success',
        message: 'Account created successfully! Redirecting to your Security Hub...',
      });

      setTimeout(() => {
        navigate('/dashboard', { replace: true });
      }, 300);
    } catch (error) {
      const apiErrors = error?.response?.data?.errors;
      if (apiErrors && typeof apiErrors === 'object') {
        setFieldErrors((prev) => ({ ...prev, ...apiErrors }));
      }
      const apiMessage = !error?.response
        ? 'Unable to reach the backend server. Please verify the API server is running.'
        : error?.response?.data?.message ||
          'Registration failed. Please check your details and try again.';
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
        icon={UserPlus}
        badge="Trader Onboarding"
        title="Create your trader account"
        subtitle="Join FundedSpark to unlock your verified trader profile and secure session hub."
        footer={
          <p>
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-indigo-600 hover:text-indigo-700"
            >
              Sign in here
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
            id="register-name"
            name="name"
            label="Full name"
            type="text"
            icon={User}
            value={formData.name}
            onChange={handleChange}
            placeholder="John Doe"
            autoComplete="name"
            required
            error={fieldErrors.name}
          />

          <Input
            id="register-email"
            name="email"
            label="Email address"
            type="email"
            icon={Mail}
            value={formData.email}
            onChange={handleChange}
            placeholder="john@example.com"
            autoComplete="email"
            required
            error={fieldErrors.email}
          />

          <Input
            id="register-password"
            name="password"
            label="Password"
            type="password"
            icon={Lock}
            value={formData.password}
            onChange={handleChange}
            placeholder="Minimum 8 characters"
            autoComplete="new-password"
            required
            showPasswordToggle
            helperText="Use at least 8 characters for strong account security."
            error={fieldErrors.password}
          />

          <Input
            id="register-country"
            name="country"
            label="Country"
            type="text"
            icon={Globe}
            value={formData.country}
            onChange={handleChange}
            placeholder="India"
            autoComplete="country-name"
            required
            error={fieldErrors.country}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            isLoading={isSubmitting}
          >
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </Button>
        </form>
      </FormCard>
    </div>
  );
}
