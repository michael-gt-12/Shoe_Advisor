'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { ShoeLogo } from '@/components/ui/ShoeLogo';
import { useApp } from '@/context/AppContext';
import { ShieldCheck, Sparkles, Scale, AlertCircle, ArrowRight, Shield } from 'lucide-react';

function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser, refreshUserData } = useApp();

  const [mode, setMode] = useState<'register' | 'login'>('register');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [privacyAgreed, setPrivacyAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  useEffect(() => {
    if (searchParams.get('admin') === 'true') {
      setMode('login');
      setEmail('admin@smartshoe.et');
      setPassword('admin123');
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (mode === 'register') {
      if (!fullName.trim()) {
        setError('Please enter your full name.');
        return;
      }
      if (!privacyAgreed) {
        setError('Please agree to the privacy and AI analysis notice to continue.');
        return;
      }
    }

    if (!email || !password) {
      setError('Please provide both email and password.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, password, agreeAiPrivacy: privacyAgreed })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      setUser(data.user);
      if (mode === 'register') {
        router.push('/onboarding');
      } else {
        if (data.user?.role === 'admin') {
          router.push('/admin');
        } else {
          router.push('/');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGoogle: true, fullName: 'Google User', email: 'user@google.com' })
      });
      const data = await res.json();
      setUser(data.user);
      router.push('/onboarding');
    } catch (err: any) {
      setError(err.message || 'Google Sign-In failed');
    } finally {
      setLoading(false);
    }
  };

  const handleContinueAsGuest = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isGuest: true })
      });
      const data = await res.json();
      setUser(data.user);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Guest sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  const fillAdminCredentials = () => {
    setMode('login');
    setEmail('admin@smartshoe.et');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#fbf9f5]">
      {/* Left Dark Teal Hero Banner (Web design Page 1) */}
      <div className="lg:w-1/2 bg-[#0d473f] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 mb-16">
            <ShoeLogo className="w-10 h-10" />
            <span className="font-bold text-xl tracking-tight text-white">Smart Shoe Advisor</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight mb-6">
            Know the shoe before <br /> you buy it.
          </h1>

          {/* Subtitle */}
          <p className="text-lg text-[#9ec4bd] max-w-lg mb-10 leading-relaxed">
            Describe what you need, or photograph a shoe. Get an honest,
            evidence-based assessment that is clear about its limits.
          </p>

          {/* Feature Badges */}
          <div className="flex flex-wrap gap-2.5 mb-12">
            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#16564d] text-[#e6f4f1] border border-[#216c61]">
              Discover shoes
            </span>
            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#16564d] text-[#e6f4f1] border border-[#216c61]">
              Evaluate a pair
            </span>
            <span className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-[#16564d] text-[#e6f4f1] border border-[#216c61]">
              Authenticity signals, never guarantees
            </span>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="pt-6 border-t border-[#1a5b52] text-xs text-[#8ab2ab]">
          Advisory only. We do not sell shoes or process purchases.
        </div>
      </div>

      {/* Right Form Card (Web design Page 1) */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl p-8 sm:p-10 shadow-sm border border-[#e8e4dc]">
          {/* Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-[#111827]">
              {mode === 'register' ? 'Create your account' : 'Welcome back'}
            </h2>
            <p className="text-sm text-[#6b7280] mt-1">
              {mode === 'register' ? 'Free. Takes under a minute.' : 'Sign in to access your consultations.'}
            </p>
          </div>

          {/* Google Button */}
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl border border-[#d1d5db] font-medium text-sm text-[#374151] hover:bg-[#f9fafb] flex items-center justify-center gap-3 transition-colors cursor-pointer mb-5 shadow-2xs"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
              />
            </svg>
            <span>Continue with Google</span>
          </button>

          {/* Divider */}
          <div className="relative flex items-center justify-center my-6">
            <div className="border-t border-[#e5e7eb] w-full" />
            <span className="bg-white px-3 text-xs text-[#9ca3af] uppercase tracking-wider absolute">
              or with email
            </span>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[#fef2f2] border border-[#fecaca] text-[#b91c1c] text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                  Full name
                </label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm text-[#111827] placeholder:text-[#9ca3af]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm text-[#111827] placeholder:text-[#9ca3af]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#374151] mb-1.5">
                Password
              </label>
              <input
                type="password"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d1d5db] focus:border-[#0d473f] focus:ring-2 focus:ring-[#0d473f]/20 outline-hidden text-sm text-[#111827] placeholder:text-[#9ca3af]"
              />
            </div>

            {mode === 'register' && (
              <div className="flex items-start gap-2.5 pt-1">
                <input
                  id="privacy"
                  type="checkbox"
                  checked={privacyAgreed}
                  onChange={(e) => setPrivacyAgreed(e.target.checked)}
                  className="mt-1 h-4 w-4 rounded border-gray-300 text-[#bc3e16] focus:ring-[#bc3e16]"
                />
                <label htmlFor="privacy" className="text-xs text-[#4b5563] leading-relaxed">
                  I understand photos I upload are analysed by AI and I can delete them at any time.{' '}
                  <button
                    type="button"
                    onClick={() => setShowPrivacyModal(true)}
                    className="font-semibold underline text-[#111827] hover:text-[#0d473f]"
                  >
                    Privacy policy
                  </button>
                </label>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 rounded-xl text-white font-semibold text-sm shadow-sm transition-all hover:opacity-95 cursor-pointer mt-2"
              style={{ backgroundColor: '#bc3e16' }}
            >
              {loading
                ? 'Processing...'
                : mode === 'register'
                ? 'Create account'
                : 'Sign in'}
            </button>
          </form>

          {/* Footer Toggles */}
          <div className="mt-6 text-center text-xs text-[#6b7280] space-y-2">
            {mode === 'register' ? (
              <p>
                Already registered?{' '}
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="font-semibold text-[#0d473f] hover:underline"
                >
                  Log in
                </button>{' '}
                ·{' '}
                <button
                  type="button"
                  onClick={handleContinueAsGuest}
                  className="font-semibold text-[#0d473f] hover:underline"
                >
                  Continue as guest
                </button>
              </p>
            ) : (
              <div>
                <p>
                  Don't have an account?{' '}
                  <button
                    type="button"
                    onClick={() => setMode('register')}
                    className="font-semibold text-[#0d473f] hover:underline"
                  >
                    Create account
                  </button>{' '}
                  ·{' '}
                  <button
                    type="button"
                    onClick={handleContinueAsGuest}
                    className="font-semibold text-[#0d473f] hover:underline"
                  >
                    Continue as guest
                  </button>
                </p>
                <div className="pt-2 border-t border-[#f3efe6] mt-2">
                  <button
                    type="button"
                    onClick={fillAdminCredentials}
                    className="inline-flex items-center gap-1.5 text-xs text-[#0d473f] hover:underline font-medium"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    <span>Administrator? Use admin credentials</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Privacy Policy Modal */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-xl border border-[#e8e4dc]">
            <h3 className="text-xl font-bold text-[#111827] mb-3">Privacy & AI Analysis Policy</h3>
            <div className="text-sm text-[#4b5563] space-y-3 max-h-80 overflow-y-auto pr-2">
              <p>
                Smart Shoe Advisor is committed to user privacy and transparent AI data practices (NFR-006, NFR-007, NFR-008):
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li><strong>No AI Model Training:</strong> Your uploaded photos and personal fit data are never used to train external AI models without explicit opt-in consent.</li>
                <li><strong>User-Controlled Deletion:</strong> You have full control to immediately delete individual consultations or wipe your entire consultation and photo history at any time.</li>
                <li><strong>Secure Ephemeral Analysis:</strong> Submitted images are processed exclusively for shoe verification, optical character recognition (OCR), and manufacturing inspection.</li>
                <li><strong>Local Market Currency:</strong> Pricing guidelines reference official and sampled Ethiopian Birr (ETB) market indicators.</li>
              </ul>
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="px-5 py-2.5 rounded-xl bg-[#0d473f] text-white font-medium text-sm hover:bg-[#09332d]"
              >
                Understood
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-xs text-[#6b7280]">Loading authentication...</div>}>
      <AuthContent />
    </Suspense>
  );
}

