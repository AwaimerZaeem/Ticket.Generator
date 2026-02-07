import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import io from 'socket.io-client';

const UserDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [servicesByCategory, setServicesByCategory] = useState({});
    const [currentTicket, setCurrentTicket] = useState(null);
    const [queueStatus, setQueueStatus] = useState(null);
    const [loading, setLoading] = useState(true);
    const [expandedCategories, setExpandedCategories] = useState({});

    useEffect(() => {
        fetchServices();
    }, []);

    useEffect(() => {
        if (currentTicket) {
            // Create Socket connection
            const socket = io('http://localhost:5000');

            socket.on('connect', () => {
                console.log('Connected to socket server');
            });

            socket.on('queue_update', (data) => {
                if (data.serviceId === currentTicket.serviceId) {
                    fetchQueueStatus();
                }
            });

            // Initial fetch
            fetchQueueStatus();

            return () => {
                socket.disconnect();
            };
        }
    }, [currentTicket]);

    const fetchServices = async () => {
        try {
            const { data } = await api.get('/queue/services/categories');
            setServicesByCategory(data);
            // Auto-expand all categories initially
            const expanded = {};
            Object.keys(data).forEach(cat => expanded[cat] = true);
            setExpandedCategories(expanded);
        } catch (error) {
            console.error('Error fetching services:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchQueueStatus = async () => {
        if (!currentTicket) return;
        try {
            const { data } = await api.get(`/queue/status/${currentTicket.serviceId}`);
            setQueueStatus(data);
        } catch (error) {
            console.error('Error fetching status:', error);
        }
    };

    const bookTicket = async (serviceId) => {
        try {
            const { data } = await api.post('/queue/ticket', {
                serviceId,
                userId: user._id
            });
            setCurrentTicket(data);
            // Immediately fetch status
            const statusData = await api.get(`/queue/status/${serviceId}`);
            setQueueStatus(statusData.data);
        } catch (error) {
            console.error('Error booking ticket:', error);
            alert('Failed to book ticket');
        }
    };

    const toggleCategory = (category) => {
        setExpandedCategories(prev => ({
            ...prev,
            [category]: !prev[category]
        }));
    };

    const getCategoryColor = (category) => {
        const colors = {
            'Consultations': 'from-blue-500 to-indigo-600',
            'Diagnostics': 'from-purple-500 to-pink-600',
            'Pharmacy': 'from-green-500 to-teal-600',
            'Emergency': 'from-red-500 to-orange-600',
            'Administration': 'from-gray-500 to-slate-600',
        };
        return colors[category] || 'from-blue-500 to-purple-600';
    };

    const getCategoryBadgeColor = (category) => {
        const colors = {
            'Consultations': 'bg-blue-100 text-blue-800 border-blue-300 dark:bg-blue-900/40 dark:text-blue-200 dark:border-blue-700',
            'Diagnostics': 'bg-purple-100 text-purple-800 border-purple-300 dark:bg-purple-900/40 dark:text-purple-200 dark:border-purple-700',
            'Pharmacy': 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/40 dark:text-green-200 dark:border-green-700',
            'Emergency': 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/40 dark:text-red-200 dark:border-red-700',
            'Administration': 'bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-700/40 dark:text-gray-200 dark:border-gray-600',
        };
        return colors[category] || 'bg-blue-100 text-blue-800 border-blue-300';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-indigo-950 transition-colors duration-300">
            {/* Navigation */}
            <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md shadow-lg sticky top-0 z-50 border-b border-gray-200 dark:border-slate-700 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center">
                            <div className="flex items-center space-x-3">
                                <span className="text-3xl">🏥</span>
                                <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent">
                                    MediQueue Pro
                                </h1>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <div className="flex items-center space-x-2 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-slate-800 dark:to-indigo-900/50 px-4 py-2 rounded-full border border-transparent dark:border-slate-700">
                                <span className="text-2xl">👤</span>
                                <span className="font-medium text-gray-700 dark:text-gray-200">{user?.name}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 font-medium transition-colors px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="text-center">
                            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
                            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading services...</p>
                        </div>
                    </div>
                ) : !currentTicket ? (
                    <div className="space-y-8">
                        {/* Header */}
                        <div className="text-center mb-8">
                            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">
                                Select a Service
                            </h2>
                            <p className="text-lg text-gray-600 dark:text-gray-400">Choose from our available medical services below</p>
                        </div>

                        {/* Services by Category */}
                        <div className="space-y-6">
                            {Object.entries(servicesByCategory).map(([category, services]) => (
                                <div key={category} className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-slate-700 hover:shadow-2xl transition-all duration-300">
                                    {/* Category Header */}
                                    <button
                                        onClick={() => toggleCategory(category)}
                                        className={`w-full px-6 py-5 flex items-center justify-between bg-gradient-to-r ${getCategoryColor(category)} text-white hover:opacity-90 transition-opacity`}
                                    >
                                        <div className="flex items-center space-x-3">
                                            <span className="text-3xl">{services[0]?.icon}</span>
                                            <div className="text-left">
                                                <h3 className="text-2xl font-bold">{category}</h3>
                                                <p className="text-sm text-white/80">{services.length} services available</p>
                                            </div>
                                        </div>
                                        <svg
                                            className={`w-6 h-6 transform transition-transform ${expandedCategories[category] ? 'rotate-180' : ''}`}
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>

                                    {/* Services Grid */}
                                    {expandedCategories[category] && (
                                        <div className="p-6 bg-gradient-to-br from-white to-gray-50 dark:from-slate-800 dark:to-slate-900">
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {services.map((service) => (
                                                    <div
                                                        key={service._id}
                                                        className="group relative bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-2xl transition-all duration-300 border-2 border-transparent hover:border-blue-400 dark:hover:border-blue-500 overflow-hidden"
                                                    >
                                                        {/* Gradient accent on top */}
                                                        <div className={`h-1 bg-gradient-to-r ${getCategoryColor(category)}`}></div>

                                                        <div className="p-5">
                                                            <div className="flex items-start justify-between mb-3">
                                                                <div className="flex items-center space-x-3">
                                                                    <span className="text-4xl">{service.icon}</span>
                                                                    <div>
                                                                        <h4 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                                                                            {service.name}
                                                                        </h4>
                                                                        <span className={`inline-block mt-1 px-2 py-1 text-xs font-semibold rounded-full border ${getCategoryBadgeColor(category)}`}>
                                                                            {service.prefix}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 min-h-[40px]">
                                                                {service.description}
                                                            </p>

                                                            <div className="flex items-center justify-between mb-4 text-sm">
                                                                <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                                    </svg>
                                                                    <span>~{service.estimatedServiceTime} mins</span>
                                                                </div>
                                                                <div className="flex items-center space-x-1 text-gray-500 dark:text-gray-400">
                                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                                                                    </svg>
                                                                    <span>Wait: {service.averageWaitTime} mins</span>
                                                                </div>
                                                            </div>

                                                            <button
                                                                onClick={() => bookTicket(service._id)}
                                                                className={`w-full py-3 px-4 rounded-lg font-bold text-white bg-gradient-to-r ${getCategoryColor(category)} hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200`}
                                                            >
                                                                Get Ticket
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-10">
                        <div className="bg-white dark:bg-slate-800 shadow-2xl rounded-2xl p-10 w-full max-w-md text-center border-4 border-blue-100 dark:border-slate-700 transition-colors duration-300">
                            <div className="mb-4">
                                <span className="text-6xl">🎫</span>
                            </div>
                            <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">Your Ticket</h2>
                            <div className="text-7xl font-extrabold bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400 bg-clip-text text-transparent mb-6 py-2">
                                {currentTicket.ticketNumber}
                            </div>

                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-slate-700 dark:to-slate-800 rounded-xl p-6 mb-6 border border-transparent dark:border-slate-600">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="text-center">
                                        <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold mb-2">Status</span>
                                        <span className={`inline-block px-4 py-2 rounded-full text-sm font-bold uppercase ${currentTicket.status === 'serving'
                                            ? 'bg-green-500 text-white'
                                            : 'bg-yellow-500 text-white'
                                            }`}>
                                            {currentTicket.status === 'serving' ? '✓ Serving' : '⏳ Waiting'}
                                        </span>
                                    </div>
                                    <div className="text-center">
                                        <span className="block text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide font-semibold mb-2">Queue Position</span>
                                        <span className="block text-3xl font-bold text-gray-800 dark:text-white">
                                            {queueStatus ? Math.max(0, queueStatus.pendingCount - 1) : '-'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {queueStatus && (
                                <div className="mb-6 bg-white dark:bg-slate-700/50 border-2 border-blue-200 dark:border-slate-600 rounded-lg p-4 transition-colors">
                                    <div className="flex items-center justify-center space-x-2 text-gray-600 dark:text-gray-300 mb-2">
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        <span className="text-sm font-medium uppercase tracking-wide">Estimated Wait Time</span>
                                    </div>
                                    <span className="block text-4xl font-bold text-blue-600 dark:text-blue-400">
                                        {queueStatus.estimatedWaitTime} <span className="text-xl">minutes</span>
                                    </span>
                                </div>
                            )}

                            <div className="flex items-center justify-center space-x-2 text-green-600 dark:text-green-400 mb-6">
                                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                                <span className="text-sm font-medium">Live updates enabled</span>
                            </div>

                            <button
                                onClick={() => setCurrentTicket(null)}
                                className="text-sm text-gray-600 dark:text-gray-400 underline hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                            >
                                Book Another Ticket
                            </button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default UserDashboard;
