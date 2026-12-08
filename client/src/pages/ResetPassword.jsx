import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { authError } from '../lib/format.js';

export default function ResetPassword() {
  const { resetPassword } = useAuth();
  const [sent, setSent] = useState(false);

  return (
    <AuthForm title="Reset password" subtitle="We will email you a link to choose a new one." button="Send reset link"
      fields={[{ name: 'email', label: 'Email', type: 'email', placeholder: 'you@example.com', autoComplete: 'email' }]}
      onSubmit={async ({ email }) => {
        setSent(false);
        try { await resetPassword(email); } catch (e) { throw new Error(authError(e)); }
        setSent(true);
      }}>
      {sent && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-emerald-700">If an account exists for that email, a reset link has been sent.</p>}
      <p><Link to="/login" className="font-medium text-brand-700 hover:underline">Back to login</Link></p>
    </AuthForm>
  );
}
