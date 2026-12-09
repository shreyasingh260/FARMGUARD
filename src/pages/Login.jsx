import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Leaf, Eye, EyeOff, Loader2, ArrowLeft, Globe } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { useLanguage } from '../i18n.jsx';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { isHi, toggleLanguage } = useLanguage();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function validateEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError(isHi ? 'ईमेल और पासवर्ड दोनों आवश्यक हैं।' : 'Both email and password are required.');
      return;
    }
    if (!validateEmail(email)) {
      setError(isHi ? 'कृपया एक मान्य ईमेल पता दर्ज करें।' : 'Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        name: email.split('@')[0],
        email,
        loggedInAt: new Date().toISOString(),
      };
      await login(userData);
      const storedFarmer = localStorage.getItem('farmguard_farmer');
      if (storedFarmer) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      setError(isHi ? 'लॉगिन विफल रहा। कृपया पुन: प्रयास करें।' : 'Login failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center px-4 py-10 relative"
      style={{ backgroundColor: '#F0F7EF' }}
    >
      {/* Language Switcher in Top Right */}
      <div className="absolute top-5 right-5 sm:top-8 sm:right-8 z-10">
        <button
          type="button"
          data-no-translate="true"
          onClick={toggleLanguage}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#285E48]/25 bg-white hover:bg-[#E2F0E0] text-[#285E48] text-xs font-black shadow-xs transition cursor-pointer"
          title={isHi ? 'Switch to English' : 'हिंदी भाषा में बदलें'}
        >
          <Globe size={14} className="text-[#285E48]" />
          <span data-no-translate="true">{isHi ? 'English' : 'हिंदी'}</span>
        </button>
      </div>

      {/* Brand */}
      <div className="flex flex-col items-center mb-8 gap-2">
        <div
          className="flex items-center justify-center w-12 h-12 rounded-xl mb-1 shadow-xs"
          style={{ backgroundColor: '#14532D' }}
        >
          <Leaf className="w-6 h-6 text-[#8CB63D]" strokeWidth={2.2} />
        </div>
        <h1
          className="text-3xl font-black tracking-tight"
          style={{ color: '#14532D', fontFamily: 'Inter, sans-serif' }}
        >
          FarmGuard
        </h1>
        <p className="text-xs sm:text-sm text-center text-gray-600 max-w-xs leading-relaxed font-medium">
          {isHi
            ? 'अपने खेत के जोखिमों को समझें। बेहतर कृषि निर्णय लें।'
            : 'Understand your farm risks. Make better farming decisions.'}
        </p>
      </div>

      {/* Card */}
      <div
        className="w-full max-w-md bg-white rounded-2xl border p-8"
        style={{
          borderColor: '#E2EAE2',
          boxShadow: '0 4px 24px 0 rgba(20,83,45,0.07)',
          borderRadius: '16px',
          padding: '2rem',
        }}
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              className="text-xl font-bold tracking-tight"
              style={{ color: '#14532D', fontFamily: 'Inter, sans-serif' }}
            >
              {isHi ? 'अपने खाते में लॉगिन करें' : 'Sign in to your account'}
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              {isHi ? 'लॉगिन / Login' : 'Login / साइन इन'}
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {/* Email */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-sm font-semibold text-gray-700 flex items-center justify-between"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              <span>{isHi ? 'ईमेल पता' : 'Email address'}</span>
              <span className="text-[11px] font-normal text-gray-400">
                {isHi ? '(Email)' : '(ईमेल)'}
              </span>
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isHi ? 'किसान@उदाहरण.com' : 'you@example.com'}
              className="fg-input text-sm"
              disabled={loading}
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-sm font-semibold text-gray-700 flex items-center justify-between"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              <span>{isHi ? 'पासवर्ड' : 'Password'}</span>
              <span className="text-[11px] font-normal text-gray-400">
                {isHi ? '(Password)' : '(पासवर्ड)'}
              </span>
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isHi ? 'अपना पासवर्ड दर्ज करें' : 'Enter your password'}
                className="fg-input pr-11 text-sm"
                style={{ width: '100%' }}
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
                tabIndex={-1}
                aria-label={showPassword ? (isHi ? 'पासवर्ड छिपाएं' : 'Hide password') : (isHi ? 'पासवर्ड दिखाएं' : 'Show password')}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          {/* Forgot password */}
          <div className="flex justify-end -mt-1">
            <span
              className="text-xs cursor-pointer hover:underline font-semibold"
              style={{ color: '#228B45', fontFamily: 'Inter, sans-serif' }}
            >
              {isHi ? 'पासवर्ड भूल गए? (Forgot password?)' : 'Forgot password?'}
            </span>
          </div>

          {/* Error */}
          {error && (
            <p className="text-xs text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2 font-medium">
              {error}
            </p>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="fg-btn-primary w-full flex items-center justify-center gap-2 mt-2 py-3 rounded-xl font-bold cursor-pointer"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading
              ? (isHi ? 'लॉगिन हो रहा है…' : 'Signing in…')
              : (isHi ? 'लॉगिन करें (Sign In)' : 'Sign In / लॉगिन')}
          </button>
        </form>

        {/* Links */}
        <div className="space-y-3 mt-6 pt-4 border-t border-[#E5ECE7] text-center text-xs">
          <p className="text-gray-600 font-medium">
            {isHi ? 'खाता नहीं है?' : "Don't have an account?"}{' '}
            <Link
              to="/signup"
              className="font-bold hover:underline"
              style={{ color: '#228B45' }}
            >
              {isHi ? 'साइन अप करें (Sign Up)' : 'Sign up'}
            </Link>
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1 font-bold text-[#607366] hover:text-[#285E48]"
          >
            <ArrowLeft size={13} /> {isHi ? 'मुख्य पृष्ठ पर वापस जाएं' : 'Back to Landing Page'}
          </Link>
        </div>
      </div>
    </div>
  );
}
