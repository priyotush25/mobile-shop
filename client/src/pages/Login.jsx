import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authError } from '../lib/format.js';

export default function Login() {
  const { user, login } = useAuth();
  const from = useLocation().state?.from || '/';
  if (user) return <Navigate to={from} replace />;

  return (
    <AuthForm title="Welcome back" subtitle="Log in to place orders and track them." button="Login"
      fields={[
        { name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' },
        { name: 'password', label: 'Password', type: 'password', placeholder: 'Your password', autoComplete: 'current-password' },
      ]}
      onSubmit={({ email, password }) => login(email, password).catch((e) => { throw new Error(authError(e)); })}>
      <p><Link to="/reset-password" className="font-medium text-brand-700 hover:underline">Forgot password?</Link></p>
      <p>No account? <Link to="/signup" state={{ from }} className="font-semibold text-brand-700 hover:underline">Sign up</Link></p>
    </AuthForm>
  );
}
