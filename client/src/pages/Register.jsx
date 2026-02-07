import { useState, useContext } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState(null);

    // Get selected role from navigation state
    const selectedRole = location.state?.selectedRole || 'user';
    const isAdminRegistration = selectedRole === 'admin';

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await register(name, email, password);
            // After registration, navigate to dashboard (users are created as regular users by default)
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
    };

    const handleBackToSelection = () => {
        navigate('/');
    };

    return (
        <div className={`flex items-center justify-center min-h-screen bg-gradient-to-br ${isAdminRegistration
                ? 'from-purple-900 via-indigo-900 to-blue-900'
                : 'from-blue-900 via-indigo-900 to-cyan-900'
            }`}>
            <div className="w-full max-w-md">
                {/* Back Button */}
                <button
                    onClick={handleBackToSelection}
                    className="mb-4 flex items-center text-white hover:text-blue-200 transition-colors"
                >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to role selection
                </button>

                {/* Register Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    {/* Header with Icon */}
                    <div className="text-center mb-6">
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 bg-gradient-to-br ${isAdminRegistration
                                ? 'from-purple-500 to-pink-500'
                                : 'from-blue-500 to-cyan-500'
                            }`}>
                            <span className="text-4xl">{isAdminRegistration ? '⚙️' : '👤'}</span>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800">
                            Create Account
                        </h2>
                        <p className="text-gray-600 mt-2">
                            {isAdminRegistration
                                ? 'Register as admin staff member'
                                : 'Register as a patient'}
                        </p>
                    </div>

                    {/* Info Banner for Admin Registration */}
                    {isAdminRegistration && (
                        <div className="mb-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                            <p className="text-sm text-yellow-800">
                                <strong>Note:</strong> New accounts are created with patient privileges.
                                Contact an administrator to upgrade to admin access.
                            </p>
                        </div>
                    )}

                    {/* Error Message */}
                    {error && (
                        <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300 flex items-start">
                            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Registration Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-700">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-3 text-gray-700 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                placeholder="John Doe"
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-700">
                                Email Address
                            </label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full px-4 py-3 text-gray-700 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                placeholder="your.email@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block mb-2 text-sm font-semibold text-gray-700">
                                Password
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full px-4 py-3 text-gray-700 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                                placeholder="••••••••"
                                required
                                minLength={6}
                            />
                            <p className="mt-1 text-xs text-gray-500">Must be at least 6 characters</p>
                        </div>

                        <button
                            type="submit"
                            className={`w-full py-3 px-4 font-bold text-white rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r ${isAdminRegistration
                                    ? 'from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                                    : 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                                }`}
                        >
                            Create Account →
                        </button>
                    </form>

                    {/* Login Link */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Already have an account?{' '}
                            <Link
                                to="/login"
                                state={{ selectedRole }}
                                className={`font-bold ${isAdminRegistration ? 'text-purple-600 hover:text-purple-800' : 'text-blue-600 hover:text-blue-800'
                                    } transition-colors`}
                            >
                                Login here
                            </Link>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
