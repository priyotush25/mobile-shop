import { Link, Navigate, useLocation } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authError } from '../lib/format.js';

export default function Login() {
  const { user, login } = useAuth();
  const from = useLocation().state?.from || '/';
  if (user) return <Navigate to={from} replace />;

  return (
    <AuthForm title="Login" button="Login"
      fields={[
        { name: 'email', type: 'email', placeholder: 'Email', autoComplete: 'email' },
        { name: 'password', type: 'password', placeholder: 'Password', autoComplete: 'current-password' },
      ]}
      onSubmit={({ email, password }) => login(email, password).catch((e) => { throw new Error(authError(e)); })}>
      <p><Link to="/reset-password" className="underline">Forgot password?</Link></p>
      <p>No account? <Link to="/signup" state={{ from }} className="font-medium text-zinc-900 underline">Sign up</Link></p>
    </AuthForm>
  );
}
