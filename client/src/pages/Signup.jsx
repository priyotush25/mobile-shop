import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authError } from '../lib/format.js';

export default function Signup() {
  const { user, signup } = useAuth();
  const from = useLocation().state?.from || '/';
  if (user) return <Navigate to={from} replace />;

  return (
    <AuthForm title="Create account" subtitle="It takes less than a minute." button="Sign up"
      fields={[
        { name: 'name', label: 'Full name', placeholder: 'Your name', autoComplete: 'name', maxLength: 80 },
        { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', placeholder: 'At least 6 characters', minLength: 6, autoComplete: 'new-password' },
      ]}
      onSubmit={({ name, email, password }) =>
        signup(name, email, password).catch((e) => { throw new Error(authError(e)); })}>
      <p>We will email you a verification link.</p>
      <p>Have an account? <Link to="/login" state={{ from }} className="font-semibold text-brand-700 hover:underline">Login</Link></p>
    </AuthForm>
  );
}
