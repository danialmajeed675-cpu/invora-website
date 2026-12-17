import React, { useEffect, useState } from 'react';
import { Loader2, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../utils/api';

interface AdminLoginPageProps {
  onLoginSuccess: (token: string, email: string) => void;
  onNavigate: (path: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  onLoginSuccess,
  onNavigate,
}) => {
  const [statusLoading, setStatusLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [envManaged, setEnvManaged] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    api
      .getAdminAuthStatus()
      .then((res) => {
        if (!active) return;
        setConfigured(res.configured);
        setEnvManaged(res.envManaged);
      })
      .catch(() => {
        // default to login form
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (!configured && !envManaged) {
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        const res = await api.bootstrapAdmin(email, password);
        onLoginSuccess(res.token, res.email);
      } else {
        const res = await api.loginAdmin(email, password);
        onLoginSuccess(res.token, res.email);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (statusLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm text-[#5B635E]">
        Checking studio authentication status...
      </div>
    );
  }

  const isFirstRunSetup = !configured && !envManaged;

  return (
    <div className="max-w-md mx-auto px-4 sm:px-6 py-14 sm:py-20">
      <div className="bg-white rounded-2xl border border-[#E5DCCB] p-6 sm:p-8 shadow-sm">
        <div className="w-11 h-11 rounded-xl bg-[#EEF5F0] text-[#0E4032] flex items-center justify-center">
          {isFirstRunSetup ? <ShieldCheck className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
        </div>

        <h1 className="font-display text-3xl font-semibold text-[#1D2420] mt-4">
          {isFirstRunSetup ? 'Claim Studio Owner Account' : 'INVORA Admin Sign In'}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#5B635E] leading-relaxed">
          {isFirstRunSetup
            ? 'No admin account has been configured yet. Create your private studio owner credentials once; public registration is permanently disabled afterward.'
            : 'Authorized studio access only. Manage orders, manual payments, one-time edit links, and public invitations.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#3B443E] mb-1.5">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@invora.pk"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/25"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#3B443E] mb-1.5">
              Password {isFirstRunSetup && '(minimum 8 characters)'}
            </label>
            <input
              type="password"
              required
              minLength={isFirstRunSetup ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/25"
            />
          </div>

          {isFirstRunSetup && (
            <div>
              <label className="block text-xs font-semibold text-[#3B443E] mb-1.5">
                Confirm Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/25"
              />
            </div>
          )}

          {error && (
            <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 px-4 text-sm font-semibold bg-[#0E4032] text-white hover:bg-[#145542] disabled:opacity-60 rounded-lg transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying...
              </>
            ) : isFirstRunSetup ? (
              'Create Owner Account & Enter Dashboard'
            ) : (
              'Sign In to Admin Dashboard'
            )}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#F0E9DC] text-center">
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="text-xs font-medium text-[#5B635E] hover:text-[#1D2420] cursor-pointer"
          >
            Return to Public Website
          </button>
        </div>
      </div>
    </div>
  );
};
