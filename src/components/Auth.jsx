import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Auth({ onClose }) {
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const { signIn } = useAuth();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const { error } = await signIn(password);
            if (error) throw error;
            setMessage('Successfully signed in!');
            // Close modal after successful signin
            setTimeout(() => onClose(), 1000);
        } catch (error) {
            setMessage(error.message || 'An error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-modal-overlay" onClick={onClose}>
            <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
                <button className="auth-close-btn" onClick={onClose} title="Close" aria-label="Close">
                    <i className="fa-solid fa-xmark" aria-hidden="true"></i>
                </button>
                <h1 className="auth-brand">Funky To Do</h1>
                <div className="auth-card">
                    <h2>Sign In</h2>
                    <p className="auth-subtitle">
                        Sign in to sync your todos across devices
                    </p>

                    <form onSubmit={handleSubmit} className="auth-form">
                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                autoComplete="current-password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        {message && (
                            <div className={`auth-message ${message.includes('Success') ? 'success' : 'error'}`}>
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="auth-submit-btn"
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'Sign In'}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
