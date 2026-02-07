import { useState, useEffect, useContext } from 'react';
import api from '../utils/api';
import AuthContext from '../context/AuthContext';
import ThemeToggle from '../components/ThemeToggle';
import { Trash2, Plus, Activity, Layers, Monitor, X, Check, Users, Clock } from 'lucide-react';

const AdminDashboard = () => {
    const { user, logout } = useContext(AuthContext);
    const [counters, setCounters] = useState([]);
    const [services, setServices] = useState([]);
    const [selectedCounterId, setSelectedCounterId] = useState(null);
    const [activeTicket, setActiveTicket] = useState(null);
    const [activeTab, setActiveTab] = useState('operations'); // operations, services, counters

    // Forms
    const [newServiceName, setNewServiceName] = useState('');
    const [newServicePrefix, setNewServicePrefix] = useState('');
    const [newServiceCategory, setNewServiceCategory] = useState('Consultations');
    const [newServiceIcon, setNewServiceIcon] = useState('🏥');
    const [newServiceDescription, setNewServiceDescription] = useState('');
    const [newServiceEstimatedTime, setNewServiceEstimatedTime] = useState(15);
    const [newCounterName, setNewCounterName] = useState('');
    const [selectedServiceIds, setSelectedServiceIds] = useState([]);

    const categories = ['Consultations', 'Diagnostics', 'Pharmacy', 'Emergency', 'Administration'];
    const iconOptions = ['👨‍⚕️', '🩺', '👶', '💆', '❤️', '🦴', '💉', '📈', '🔊', '🧲', '💊', '📋', '🚑', '📝', '💳', '🏥', '📂'];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [countersData, servicesData] = await Promise.all([
                api.get('/admin/counters'),
                api.get('/queue/services')
            ]);
            setCounters(countersData.data);
            setServices(servicesData.data);
        } catch (error) {
            console.error('Error fetching admin data:', error);
        }
    };

    const createService = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/services', {
                name: newServiceName,
                prefix: newServicePrefix,
                category: newServiceCategory,
                icon: newServiceIcon,
                description: newServiceDescription,
                estimatedServiceTime: newServiceEstimatedTime
            });
            setNewServiceName('');
            setNewServicePrefix('');
            setNewServiceDescription('');
            setNewServiceCategory('Consultations');
            setNewServiceIcon('🏥');
            setNewServiceEstimatedTime(15);
            fetchData();
            alert('Service created successfully!');
        } catch (error) {
            alert('Error creating service');
        }
    };

    const createCounter = async (e) => {
        e.preventDefault();
        try {
            await api.post('/admin/counters', { name: newCounterName, serviceIds: selectedServiceIds });
            setNewCounterName('');
            setSelectedServiceIds([]);
            fetchData();
            alert('Counter created successfully!');
        } catch (error) {
            alert('Error creating counter');
        }
    };

    const callNext = async () => {
        if (!selectedCounterId) return alert('Select a counter first');
        try {
            const { data } = await api.post('/queue/next', { counterId: selectedCounterId });
            if (data.message === 'No pending tickets') {
                alert('No tickets waiting!');
                setActiveTicket(null);
            } else {
                setActiveTicket(data);
                fetchData();
            }
        } catch (error) {
            console.error(error);
        }
    };

    const updateTicket = async (status) => {
        if (!activeTicket) return;
        try {
            await api.put(`/queue/ticket/${activeTicket._id}`, { status });
            setActiveTicket(null);
            fetchData();
        } catch (error) {
            console.error(error);
        }
    };

    const toggleServiceSelection = (id) => {
        setSelectedServiceIds(prev =>
            prev.includes(id) ? prev.filter(sId => sId !== id) : [...prev, id]
        );
    };

    const deleteService = async (serviceId, serviceName) => {
        if (!window.confirm(`Are you sure you want to delete "${serviceName}"?`)) {
            return;
        }

        try {
            await api.delete(`/admin/services/${serviceId}`);
            alert('Service deleted successfully');
            fetchData();
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Error deleting service';
            const counters = error.response?.data?.counters;

            if (counters && counters.length > 0) {
                alert(`${errorMsg}\nCounters using this service: ${counters.join(', ')}`);
            } else {
                alert(errorMsg);
            }
        }
    };

    const deleteCounter = async (counterId, counterName) => {
        if (!window.confirm(`Are you sure you want to delete counter "${counterName}"?`)) {
            return;
        }

        try {
            await api.delete(`/admin/counters/${counterId}`);
            alert('Counter deleted successfully');
            if (selectedCounterId === counterId) {
                setSelectedCounterId(null);
                setActiveTicket(null);
            }
            fetchData();
        } catch (error) {
            alert(error.response?.data?.message || 'Error deleting counter');
        }
    };

    const getCategoryColor = (category) => {
        const colors = {
            'Consultations': 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-500/20',
            'Diagnostics': 'bg-purple-100 dark:bg-purple-500/10 text-purple-800 dark:text-purple-400 border-purple-200 dark:border-purple-500/20',
            'Pharmacy': 'bg-green-100 dark:bg-green-500/10 text-green-800 dark:text-green-400 border-green-200 dark:border-green-500/20',
            'Emergency': 'bg-red-100 dark:bg-red-500/10 text-red-800 dark:text-red-400 border-red-200 dark:border-red-500/20',
            'Administration': 'bg-gray-100 dark:bg-slate-500/10 text-gray-800 dark:text-slate-400 border-gray-200 dark:border-slate-500/20',
        };
        return colors[category] || 'bg-blue-100 dark:bg-blue-500/10 text-blue-800 dark:text-blue-400 border-blue-200 dark:border-blue-500/20';
    };

    // Group services by category
    const servicesByCategory = services.reduce((acc, service) => {
        if (!acc[service.category]) {
            acc[service.category] = [];
        }
        acc[service.category].push(service);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-200 font-sans selection:bg-indigo-500/30 transition-colors duration-300">
            {/* Top Navigation */}
            <nav className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 transition-colors duration-300">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16">
                        <div className="flex items-center space-x-3">
                            <div className="bg-indigo-600 p-2 rounded-lg shadow-lg shadow-indigo-900/20">
                                <Monitor className="w-6 h-6 text-white" />
                            </div>
                            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">
                                QueueAdmin
                            </span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <ThemeToggle />
                            <div className="px-3 py-1 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center space-x-2 text-sm font-medium text-gray-600 dark:text-slate-300 border border-gray-200 dark:border-slate-700 transition-colors duration-300">
                                <Users className="w-4 h-4 text-gray-400 dark:text-slate-400" />
                                <span>{user?.name}</span>
                            </div>
                            <button
                                onClick={logout}
                                className="text-sm font-medium text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-500/10 px-3 py-1 rounded-md transition-colors"
                            >
                                Sign Out
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Tabs */}
                <div className="flex space-x-1 bg-white dark:bg-slate-900 p-1 rounded-xl shadow-lg border border-gray-200 dark:border-slate-800 mb-8 max-w-fit mx-auto transition-colors duration-300">
                    {[
                        { id: 'operations', label: 'Operations', icon: Activity },
                        { id: 'services', label: 'Services', icon: Layers },
                        { id: 'counters', label: 'Counters', icon: Monitor },
                    ].map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center space-x-2 px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${activeTab === tab.id
                                    ? 'bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-white shadow-sm ring-1 ring-indigo-200 dark:ring-slate-700'
                                    : 'text-gray-600 dark:text-slate-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 hover:text-gray-900 dark:hover:text-slate-200'
                                }`}
                        >
                            <tab.icon className={`w-4 h-4 ${activeTab === tab.id ? 'text-indigo-600 dark:text-indigo-400' : 'text-gray-400 dark:text-slate-500'}`} />
                            <span>{tab.label}</span>
                        </button>
                    ))}
                </div>

                {/* Operations Panel */}
                {activeTab === 'operations' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Control Center */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
                                <div className="p-6 border-b border-gray-200 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-900/50">
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center">
                                        <Monitor className="w-5 h-5 mr-2 text-indigo-500" />
                                        Counter Control
                                    </h2>
                                </div>

                                <div className="p-8">
                                    <div className="max-w-md mx-auto">
                                        <label className="block text-sm font-medium text-gray-700 dark:text-slate-400 mb-2">Select Active Counter</label>
                                        <div className="relative">
                                            <select
                                                className="block w-full pl-4 pr-10 py-3 text-base bg-white dark:bg-slate-800 border-gray-300 dark:border-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-xl border-2 hover:bg-gray-50 dark:hover:bg-slate-750 transition-colors cursor-pointer"
                                                onChange={(e) => setSelectedCounterId(e.target.value)}
                                                value={selectedCounterId || ''}
                                            >
                                                <option value="" className="bg-white dark:bg-slate-900">-- Choose a Workstation --</option>
                                                {counters.map(counter => (
                                                    <option key={counter._id} value={counter._id} className="bg-white dark:bg-slate-900">
                                                        {counter.name} {counter.currentTicket ? '• Unoccupied' : '• Available'}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    {selectedCounterId && (
                                        <div className="mt-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                            <div className="flex flex-col items-center justify-center p-8 bg-indigo-50 dark:bg-gradient-to-br dark:from-indigo-500/10 dark:to-purple-500/10 rounded-2xl border border-indigo-100 dark:border-indigo-500/20 mb-8 max-w-md mx-auto relative overflow-hidden transition-colors duration-300">
                                                <div className="absolute top-0 right-0 p-4 opacity-10">
                                                    <Monitor className="w-32 h-32 text-indigo-500" />
                                                </div>
                                                <span className="text-xs font-semibold tracking-wider text-indigo-500 dark:text-indigo-400 uppercase mb-2">Current Ticket</span>
                                                <div className="text-6xl font-black text-indigo-900 dark:text-white tracking-tighter mb-2 dark:shadow-glow transition-colors duration-300">
                                                    {activeTicket ? activeTicket.ticketNumber : (counters.find(c => c._id === selectedCounterId)?.currentTicket?.ticketNumber || '---')}
                                                </div>
                                                <div className="flex items-center space-x-2 text-indigo-600 dark:text-indigo-300 text-sm font-medium bg-white/60 dark:bg-slate-900/60 px-3 py-1 rounded-full border border-transparent dark:border-indigo-500/30">
                                                    <Clock className="w-4 h-4" />
                                                    <span>{activeTicket ? 'In Progress' : 'Waiting for call'}</span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                                                <button
                                                    onClick={callNext}
                                                    className="col-span-2 group relative flex items-center justify-center py-4 px-4 border border-transparent text-lg font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 dark:hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all shadow-lg shadow-indigo-200 dark:shadow-indigo-900/50 hover:shadow-xl dark:hover:shadow-indigo-900/70 hover:scale-[1.02]"
                                                >
                                                    <span className="flex items-center">
                                                        Call Next Customer
                                                        <Activity className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                                    </span>
                                                </button>

                                                <button
                                                    onClick={() => updateTicket('completed')}
                                                    disabled={!activeTicket && !counters.find(c => c._id === selectedCounterId)?.currentTicket}
                                                    className="flex flex-col items-center justify-center p-4 border border-green-200 dark:border-green-500/30 rounded-xl bg-green-50 dark:bg-green-500/10 text-green-700 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                                >
                                                    <Check className="w-6 h-6 mb-1" />
                                                    <span className="font-semibold">Complete</span>
                                                </button>

                                                <button
                                                    onClick={() => updateTicket('no-show')}
                                                    disabled={!activeTicket && !counters.find(c => c._id === selectedCounterId)?.currentTicket}
                                                    className="flex flex-col items-center justify-center p-4 border border-red-200 dark:border-red-500/30 rounded-xl bg-red-50 dark:bg-red-500/10 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                                                >
                                                    <X className="w-6 h-6 mb-1" />
                                                    <span className="font-semibold">No Show</span>
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Live Status Sidebar */}
                        <div className="space-y-6">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 p-6 transition-colors duration-300">
                                <h3 className="text-sm font-bold text-gray-500 dark:text-slate-500 uppercase tracking-wider mb-4">Live Status</h3>
                                <div className="space-y-3">
                                    {counters.map(counter => (
                                        <div key={counter._id} className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-slate-950/50 border border-gray-100 dark:border-slate-800/50 hover:bg-gray-100 dark:hover:bg-slate-800/50 transition-colors">
                                            <div>
                                                <div className="font-semibold text-gray-900 dark:text-slate-200">{counter.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-slate-500 flex items-center mt-1">
                                                    {counter.currentTicket ? (
                                                        <span className="text-emerald-500 dark:text-emerald-400 flex items-center">
                                                            <Activity className="w-3 h-3 mr-1" />
                                                            Serving {counter.currentTicket.ticketNumber}
                                                        </span>
                                                    ) : (
                                                        <span className="text-gray-400 dark:text-slate-600">Idle</span>
                                                    )}
                                                </div>
                                            </div>
                                            <div className={`w-2 h-2 rounded-full shadow-lg ${counter.status === 'open' ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-slate-300 dark:bg-slate-700'}`} />
                                        </div>
                                    ))}
                                    {counters.length === 0 && <div className="text-center text-gray-500 dark:text-slate-600 text-sm py-4">No counters available</div>}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Services Management Tab */}
                {activeTab === 'services' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Create Service Form */}
                        <div className="lg:col-span-1">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 p-6 sticky top-24 transition-colors duration-300">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                                    <Plus className="w-5 h-5 mr-2 text-indigo-500" />
                                    New Service
                                </h2>
                                <form onSubmit={createService} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Service Name</label>
                                        <input
                                            type="text"
                                            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                                            value={newServiceName}
                                            onChange={(e) => setNewServiceName(e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Prefix</label>
                                            <input
                                                type="text"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 uppercase text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                                                maxLength="3"
                                                value={newServicePrefix}
                                                onChange={(e) => setNewServicePrefix(e.target.value)}
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Category</label>
                                            <select
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white"
                                                value={newServiceCategory}
                                                onChange={(e) => setNewServiceCategory(e.target.value)}
                                            >
                                                {categories.map(cat => (
                                                    <option key={cat} value={cat}>{cat}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Icon</label>
                                            <select
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-lg text-gray-900 dark:text-white"
                                                value={newServiceIcon}
                                                onChange={(e) => setNewServiceIcon(e.target.value)}
                                            >
                                                {iconOptions.map(icon => (
                                                    <option key={icon} value={icon}>{icon}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Est. Time (min)</label>
                                            <input
                                                type="number"
                                                min="1"
                                                className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white"
                                                value={newServiceEstimatedTime}
                                                onChange={(e) => setNewServiceEstimatedTime(parseInt(e.target.value))}
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Description</label>
                                        <textarea
                                            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 h-20 resize-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                                            value={newServiceDescription}
                                            onChange={(e) => setNewServiceDescription(e.target.value)}
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full bg-gray-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold py-2.5 rounded-lg hover:bg-black dark:hover:bg-white transition-colors shadow-lg shadow-gray-200 dark:shadow-white/10"
                                    >
                                        Create Service
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Services List */}
                        <div className="lg:col-span-2">
                            <div className="space-y-6">
                                {Object.entries(servicesByCategory).map(([category, catServices]) => (
                                    <div key={category} className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
                                        <div className="px-6 py-4 bg-gray-50 dark:bg-slate-950/30 border-b border-gray-200 dark:border-slate-800 flex items-center justify-between">
                                            <div className="flex items-center space-x-2">
                                                <span className={`px-2 py-1 rounded-md text-xs font-bold uppercase tracking-wider border ${getCategoryColor(category)}`}>
                                                    {category}
                                                </span>
                                            </div>
                                            <span className="text-xs font-medium text-gray-400 dark:text-slate-500">{catServices.length} Services</span>
                                        </div>
                                        <div className="divide-y divide-gray-100 dark:divide-slate-800">
                                            {catServices.map(service => (
                                                <div key={service._id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
                                                    <div className="flex items-center space-x-4">
                                                        <div className="w-10 h-10 rounded-lg bg-gray-100 dark:bg-slate-800 text-xl flex items-center justify-center border border-gray-200 dark:border-slate-700">
                                                            {service.icon}
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold text-gray-900 dark:text-slate-200">{service.name}</h4>
                                                            <p className="text-sm text-gray-500 dark:text-slate-500">{service.description || 'No description'}</p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center space-x-4">
                                                        <div className="text-right hidden sm:block">
                                                            <div className="text-xs font-bold text-gray-500 dark:text-slate-600">PREFIX</div>
                                                            <div className="font-mono text-gray-900 dark:text-slate-400 bg-gray-100 dark:bg-slate-800 px-2 py-0.5 rounded border border-gray-200 dark:border-slate-700">{service.prefix}</div>
                                                        </div>
                                                        <button
                                                            onClick={() => deleteService(service._id, service.name)}
                                                            className="p-2 text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                                            title="Delete Service"
                                                        >
                                                            <Trash2 className="w-5 h-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                                {services.length === 0 && (
                                    <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-gray-300 dark:border-slate-800">
                                        <Layers className="w-12 h-12 text-gray-300 dark:text-slate-700 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-slate-300">No Services Yet</h3>
                                        <p className="text-gray-500 dark:text-slate-500">Create your first service to get started</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Counters Management Tab */}
                {activeTab === 'counters' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Create Counter Form */}
                        <div className="lg:col-span-1">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 p-6 sticky top-24 transition-colors duration-300">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
                                    <Plus className="w-5 h-5 mr-2 text-indigo-500" />
                                    New Counter
                                </h2>
                                <form onSubmit={createCounter} className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-1">Counter Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Reception Desk 1"
                                            className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-gray-300 dark:border-slate-700 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-slate-500"
                                            value={newCounterName}
                                            onChange={(e) => setNewCounterName(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-500 dark:text-slate-500 uppercase mb-2">Assigned Services</label>
                                        <div className="max-h-60 overflow-y-auto space-y-3 p-3 bg-gray-50 dark:bg-slate-950/50 rounded-lg border border-gray-200 dark:border-slate-800 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-slate-700">
                                            {Object.keys(servicesByCategory).length > 0 ? (
                                                Object.entries(servicesByCategory).map(([category, categoryServices]) => (
                                                    <div key={category}>
                                                        <div className="text-xs font-bold text-gray-400 dark:text-slate-500 uppercase mb-2">{category}</div>
                                                        <div className="grid grid-cols-1 gap-2">
                                                            {categoryServices.map(service => (
                                                                <button
                                                                    key={service._id}
                                                                    type="button"
                                                                    onClick={() => toggleServiceSelection(service._id)}
                                                                    className={`flex items-center px-3 py-2 rounded-md text-sm transition-all ${selectedServiceIds.includes(service._id)
                                                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-900/20'
                                                                            : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-slate-400 border border-gray-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-750'
                                                                        }`}
                                                                >
                                                                    <span className="mr-2 text-base">{service.icon}</span>
                                                                    <span className="truncate">{service.name}</span>
                                                                    {selectedServiceIds.includes(service._id) && <Check className="w-3 h-3 ml-auto" />}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ))
                                            ) : (
                                                <div className="text-center py-4 text-sm text-gray-500 dark:text-slate-600">
                                                    No services available. Create services first.
                                                </div>
                                            )}
                                        </div>
                                        <p className="text-xs text-gray-500 dark:text-slate-500 mt-2">
                                            {selectedServiceIds.length} services selected
                                        </p>
                                    </div>

                                    <button
                                        type="submit"
                                        className="w-full bg-gray-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold py-2.5 rounded-lg hover:bg-black dark:hover:bg-white transition-colors shadow-lg shadow-gray-200 dark:shadow-white/10"
                                    >
                                        Creates Counter
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Counters List */}
                        <div className="lg:col-span-2">
                            <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-gray-200 dark:border-slate-800 overflow-hidden transition-colors duration-300">
                                <div className="px-6 py-4 bg-gray-50 dark:bg-slate-950/30 border-b border-gray-200 dark:border-slate-800">
                                    <h3 className="font-semibold text-gray-900 dark:text-white">Existing Counters</h3>
                                </div>
                                <div className="divide-y divide-gray-100 dark:divide-slate-800">
                                    {counters.map(counter => (
                                        <div key={counter._id} className="p-6 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                            <div className="flex items-start justify-between">
                                                <div className="space-y-1">
                                                    <h4 className="text-lg font-bold text-gray-900 dark:text-slate-200">{counter.name}</h4>
                                                    <div className="flex flex-wrap gap-2 pt-2">
                                                        {counter.services.map(s => (
                                                            <span key={s._id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-slate-300 border border-gray-200 dark:border-slate-700">
                                                                {s.icon} {s.name}
                                                            </span>
                                                        ))}
                                                        {counter.services.length === 0 && (
                                                            <span className="text-xs text-gray-400 dark:text-slate-600 italic">No services assigned</span>
                                                        )}
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={() => deleteCounter(counter._id, counter.name)}
                                                    className="p-2 text-gray-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors"
                                                    title="Delete Counter"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                    {counters.length === 0 && (
                                        <div className="text-center py-12">
                                            <Monitor className="w-12 h-12 text-gray-300 dark:text-slate-700 mx-auto mb-4" />
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-slate-300">No Counters Yet</h3>
                                            <p className="text-gray-500 dark:text-slate-500">Create your first counter to get started</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default AdminDashboard;
