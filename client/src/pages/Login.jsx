import { useState, useContext, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [error, setError] = useState(null);

    // Get selected role from navigation state
    const selectedRole = location.state?.selectedRole || 'user';
    const isAdminLogin = selectedRole === 'admin';

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const user = await login(email, password);

            // Navigate based on selected role and user's actual role
            if (isAdminLogin) {
                // If trying to login as admin, check if user is actually admin
                if (user.role === 'admin') {
                    navigate('/admin');
                } else {
                    setError('You do not have admin privileges. Please login as a patient.');
                }
            } else {
                // Regular user login
                navigate('/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    const handleBackToSelection = () => {
        navigate('/');
    };

    return (
        <div className={`flex items-center justify-center min-h-screen bg-gradient-to-br ${isAdminLogin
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

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-2xl p-8">
                    {/* Header with Icon */}
                    <div className="text-center mb-6">
                        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full mb-4 bg-gradient-to-br ${isAdminLogin
                                ? 'from-purple-500 to-pink-500'
                                : 'from-blue-500 to-cyan-500'
                            }`}>
                            <span className="text-4xl">{isAdminLogin ? '⚙️' : '👤'}</span>
                        </div>
                        <h2 className="text-3xl font-bold text-gray-800">
                            {isAdminLogin ? 'Admin Login' : 'Patient Login'}
                        </h2>
                        <p className="text-gray-600 mt-2">
                            {isAdminLogin
                                ? 'Access the admin dashboard'
                                : 'Book your medical appointments'}
                        </p>
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg border border-red-300 flex items-start">
                            <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Login Form */}
                    <form onSubmit={handleSubmit} className="space-y-5">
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
                            />
                        </div>

                        <button
                            type="submit"
                            className={`w-full py-3 px-4 font-bold text-white rounded-lg text-lg transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r ${isAdminLogin
                                    ? 'from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600'
                                    : 'from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600'
                                }`}
                        >
                            Sign In {isAdminLogin ? 'as Admin' : 'as Patient'} →
                        </button>
                    </form>

                    {/* Register Link */}
                    <div className="mt-6 text-center">
                        <p className="text-gray-600">
                            Don't have an account?{' '}
                            <Link
                                to="/register"
                                state={{ selectedRole }}
                                className={`font-bold ${isAdminLogin ? 'text-purple-600 hover:text-purple-800' : 'text-blue-600 hover:text-blue-800'
                                    } transition-colors`}
                            >
                                Register here
                            </Link>
                        </p>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="mt-6 text-center">
                    {isAdminLogin && (
                        <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 rounded-lg">
                            <p className="text-sm font-medium">
                                ⚠️ Admin access requires special privileges
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Login;
