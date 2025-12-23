import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const LoginPage: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();
    const { login } = useAuth();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const success = await login(username, password);
        if (success) {
            navigate('/dashboard');
        } else {
            setError('Invalid username or password');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-dark-bg text-white font-sans relative overflow-hidden">
            {/* Background effects similar to other pages */}
            {/* Gaming Background with Overlay */}
            <div className="absolute inset-0 z-0">
                <img
                    src="https://images.unsplash.com/photo-1542751371-adc38448a05e?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80"
                    alt="Gaming Background"
                    className="w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-dark-bg/95 via-dark-bg/80 to-dark-bg/95"></div>
            </div>

            <div className="relative z-10 w-full max-w-md p-8 bg-gray-800/50 backdrop-blur-md rounded-lg shadow-2xl border border-gray-700">
                <h2 className="text-3xl font-orbitron font-bold text-center mb-6 text-accent-pink tracking-wider uppercase">
                    Login
                </h2>

                {error && (
                    <div className="mb-4 p-3 bg-red-500/20 border border-red-500 text-red-200 rounded text-sm text-center">
                        {error}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label htmlFor="username" className="block text-sm font-medium text-gray-300 mb-1">
                            Username
                        </label>
                        <input
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-3 bg-dark-bg border border-gray-600 rounded focus:outline-none focus:border-accent-pink focus:ring-1 focus:ring-accent-pink transition-colors text-white"
                            placeholder="Enter username"
                        />
                    </div>

                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
                            Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 bg-dark-bg border border-gray-600 rounded focus:outline-none focus:border-accent-pink focus:ring-1 focus:ring-accent-pink transition-colors text-white"
                            placeholder="Enter password"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-3 px-4 bg-accent-pink hover:bg-pink-600 text-white font-bold rounded shadow-lg transform transition hover:scale-[1.02] duration-200 uppercase tracking-wide font-orbitron"
                    >
                        Login
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
