import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AiOutlineGoogle, AiOutlineApple } from 'react-icons/ai';
import { BiErrorCircle } from 'react-icons/bi';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // Validate form fields
      if (!email.trim()) {
        setError('Please enter your email address');
        setLoading(false);
        return;
      }

      if (!password.trim()) {
        setError('Please enter your password');
        setLoading(false);
        return;
      }

      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        setError('Please enter a valid email address');
        setLoading(false);
        return;
      }

      // Simulated API call
      setTimeout(() => {
        console.log('Login attempt:', { email, password });
        toast.success(`Welcome back, ${email}!`, {
          duration: 2000,
          icon: '🎉',
        });
        
        // Redirect to dashboard after a brief delay
        setTimeout(() => {
          navigate('/dashboard');
        }, 600);
      }, 1000);
    } catch (err) {
      setError(err.message || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  const handleSocialLogin = (provider) => {
    toast.promise(
      new Promise((resolve) => setTimeout(() => resolve(), 1500)),
      {
        loading: `Signing in with ${provider}...`,
        success: `Successfully logged in with ${provider}!`,
        error: `Failed to sign in with ${provider}`,
      }
    );
    
    setTimeout(() => {
      navigate('/dashboard');
    }, 2000);
  };

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-[#0B0C10] via-[#0B0C10] to-[#1A1C23] flex items-center justify-center px-4 py-12">
      {/* Background decorative elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#D4AF37] opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-[#D4AF37] opacity-3 rounded-full blur-3xl"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md">
        {/* Logo/Branding */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Premium <span className="text-[#D4AF37]">Chess</span>
          </h1>
          <p className="text-gray-400 text-sm">Welcome back to your gaming universe</p>
        </div>

        {/* Login Card */}
        <div className="bg-[#1A1C23] rounded-2xl shadow-2xl backdrop-blur border border-[#2A2D35] overflow-hidden hover:border-[#D4AF37]/30 transition-all duration-300">
          {/* Card header accent */}
          <div className="h-1 bg-gradient-to-r from-[#D4AF37] via-[#D4AF37]/50 to-transparent"></div>

          <div className="p-8 md:p-10">
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-900/20 border border-red-600/50 rounded-lg flex items-start gap-3">
                <BiErrorCircle className="text-red-500 flex-shrink-0 mt-0.5 text-xl" />
                <p className="text-red-200 text-sm">{error}</p>
              </div>
            )}

            {/* Social Login Buttons */}
            <div className="space-y-3 mb-6">
              <button
                onClick={() => handleSocialLogin('Google')}
                className="w-full px-4 py-3 bg-[#2A2D35] hover:bg-[#3A3D45] text-white font-medium rounded-lg border border-[#3A3D45] hover:border-[#D4AF37]/50 transition-all duration-300 flex items-center justify-center gap-3 group"
              >
                <AiOutlineGoogle className="text-lg group-hover:text-[#D4AF37] transition-colors" />
                <span>Continue with Google</span>
              </button>
              <button
                onClick={() => handleSocialLogin('Apple')}
                className="w-full px-4 py-3 bg-[#2A2D35] hover:bg-[#3A3D45] text-white font-medium rounded-lg border border-[#3A3D45] hover:border-[#D4AF37]/50 transition-all duration-300 flex items-center justify-center gap-3 group"
              >
                <AiOutlineApple className="text-lg group-hover:text-[#D4AF37] transition-colors" />
                <span>Continue with Apple</span>
              </button>
            </div>

            {/* Divider */}
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-gradient-to-r from-[#2A2D35] to-transparent"></div>
              <span className="text-gray-500 text-xs font-medium uppercase tracking-wider">Or</span>
              <div className="flex-1 h-px bg-gradient-to-l from-[#2A2D35] to-transparent"></div>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-4">
              {/* Email Input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 bg-[#2A2D35] text-white placeholder-gray-500 rounded-lg border border-[#3A3D45] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent transition-all duration-300"
                />
              </div>

              {/* Password Input */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-3 bg-[#2A2D35] text-white placeholder-gray-500 rounded-lg border border-[#3A3D45] focus:outline-none focus:ring-2 focus:ring-[#D4AF37] focus:border-transparent transition-all duration-300"
                />
              </div>

              {/* Forgot Password Link */}
              <div className="flex justify-end">
                <a
                  href="/forgot-password"
                  className="text-sm text-gray-400 hover:text-[#D4AF37] transition-colors duration-300 font-medium"
                >
                  Forgot Password?
                </a>
              </div>

              {/* Login Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-6 px-4 py-3 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-bold rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed relative group overflow-hidden"
              >
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-0 group-hover:opacity-20 transition-opacity duration-300 translate-x-[-100%] group-hover:translate-x-[100%] duration-500"></div>
                <span className="relative">
                  {loading ? 'Logging in...' : 'Log In'}
                </span>
              </button>
            </form>

            {/* Sign Up Link */}
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                New here?{' '}
                <a
                  href="/signup"
                  className="text-[#D4AF37] hover:text-white font-medium transition-colors duration-300"
                >
                  Create an account
                </a>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 text-center">
          <p className="text-gray-600 text-xs">
            By signing in, you agree to our{' '}
            <a href="/terms" className="text-[#D4AF37] hover:underline">
              Terms of Service
            </a>
            {' '}and{' '}
            <a href="/privacy" className="text-[#D4AF37] hover:underline">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
