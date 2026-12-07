import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authError } from '../lib/format.js';

export default function Signup() {
  const { user, signup } = useAuth();
  const from = useLocation().state?.from || '/';
  if (user) return <Navigate to={from} replace />;

  return (
    <AuthForm title="Create account" button="Sign up"
      fields={[
        { name: 'name', placeholder: 'Full name', autoComplete: 'name', maxLength: 80 },
        { name: 'email', type: 'email', placeholder: 'Email', autoComplete: 'email' },
        { name: 'password', type: 'password', placeholder: 'Password (min 6)', minLength: 6, autoComplete: 'new-password' },
      ]}
      onSubmit={({ name, email, password }) =>
        signup(name, email, password).catch((e) => { throw new Error(authError(e)); })}>
      <p>We will email you a verification link.</p>
      <p>Have an account? <Link to="/login" state={{ from }} className="font-medium text-zinc-900 underline">Login</Link></p>
    </AuthForm>
  );
}
