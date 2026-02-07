import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import io from 'socket.io-client';

const QueueDisplay = () => {
    const { serviceId } = useParams();
    const [status, setStatus] = useState(null);

    useEffect(() => {
        const socket = io('http://localhost:5000');

        socket.on('connect', () => {
            console.log('Display connected to socket');
        });

        socket.on('queue_update', (data) => {
            // If no serviceId (show all) or matches serviceId
            if (!serviceId || data.serviceId === serviceId) {
                fetchStatus();
            }
        });

        fetchStatus();

        return () => socket.disconnect();
    }, [serviceId]);

    const fetchStatus = async () => {
        try {
            if (serviceId) {
                const { data } = await api.get(`/queue/status/${serviceId}`);
                setStatus(data);
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (!status) return <div className="text-white text-center mt-20">Loading Display...</div>;

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
            <h1 className="text-4xl font-light mb-8 uppercase tracking-widest">Now Serving</h1>

            <div className="bg-gray-800 rounded-2xl shadow-2xl p-16 text-center border-4 border-blue-500 animate-pulse-slow">
                <span className="block text-2xl text-gray-400 mb-4 uppercase">Ticket Number</span>
                <span className="block text-9xl font-bold font-mono text-blue-400">
                    {status.currentlyServing || "---"}
                </span>
            </div>

            <div className="mt-12 grid grid-cols-2 gap-12 text-center">
                <div>
                    <span className="block text-xl text-gray-500">Waiting</span>
                    <span className="block text-4xl font-bold">{status.pendingCount}</span>
                </div>
                <div>
                    <span className="block text-xl text-gray-500">Est. Wait Time</span>
                    <span className="block text-4xl font-bold">{status.estimatedWaitTime} <span className="text-xl">min</span></span>
                </div>
            </div>
            <div className="fixed bottom-4 right-4 text-gray-700 text-sm">
                Live Socket Connection
            </div>
        </div>
    );
};

export default QueueDisplay;
