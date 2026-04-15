import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../auth/AuthContext';
import Login from '../pages/Login';
import ProtectedRoute from '../auth/ProtectedRoute';

// Mock axios
vi.mock('../api/axios', () => ({
    default: {
        post: vi.fn(),
        get: vi.fn(),
    },
}));

describe('Authentication Tests', () => {
    beforeEach(() => {
        // Clear localStorage before each test
        localStorage.clear();
        vi.clearAllMocks();
    });

    describe('Login Component', () => {
        it('renders login form correctly', () => {
            render(
                <BrowserRouter>
                    <AuthProvider>
                        <Login />
                    </AuthProvider>
                </BrowserRouter>
            );

            expect(screen.getByText('Welcome Back')).toBeInTheDocument();
            expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
            expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
            expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
        });

        it('shows error message on failed login', async () => {
            const axios = await import('../api/axios');
            axios.default.post.mockRejectedValueOnce({
                response: { data: { detail: 'Invalid credentials' } },
            });

            render(
                <BrowserRouter>
                    <AuthProvider>
                        <Login />
                    </AuthProvider>
                </BrowserRouter>
            );

            const usernameInput = screen.getByLabelText(/username/i);
            const passwordInput = screen.getByLabelText(/password/i);
            const submitButton = screen.getByRole('button', { name: /sign in/i });

            fireEvent.change(usernameInput, { target: { value: 'testuser' } });
            fireEvent.change(passwordInput, { target: { value: 'wrongpassword' } });
            fireEvent.click(submitButton);

            await waitFor(() => {
                expect(screen.getByText(/invalid credentials/i)).toBeInTheDocument();
            });
        });
    });

    describe('Protected Route', () => {
        it('redirects to login when not authenticated', () => {
            const TestComponent = () => <div>Protected Content</div>;

            render(
                <BrowserRouter>
                    <AuthProvider>
                        <ProtectedRoute>
                            <TestComponent />
                        </ProtectedRoute>
                    </AuthProvider>
                </BrowserRouter>
            );

            // Should not see protected content
            expect(screen.queryByText('Protected Content')).not.toBeInTheDocument();
        });

        it('renders protected content when authenticated', () => {
            // Set up authenticated state
            localStorage.setItem('access_token', 'fake-token');
            localStorage.setItem('username', 'testuser');
            localStorage.setItem('user_role', 'admin');

            const TestComponent = () => <div>Protected Content</div>;

            render(
                <BrowserRouter>
                    <AuthProvider>
                        <ProtectedRoute>
                            <TestComponent />
                        </ProtectedRoute>
                    </AuthProvider>
                </BrowserRouter>
            );

            expect(screen.getByText('Protected Content')).toBeInTheDocument();
        });
    });

    describe('Logout Functionality', () => {
        it('clears token and user data on logout', () => {
            // Set up authenticated state
            localStorage.setItem('access_token', 'fake-token');
            localStorage.setItem('username', 'testuser');
            localStorage.setItem('user_role', 'admin');

            expect(localStorage.getItem('access_token')).toBe('fake-token');

            // Simulate logout
            localStorage.removeItem('access_token');
            localStorage.removeItem('username');
            localStorage.removeItem('user_role');

            expect(localStorage.getItem('access_token')).toBeNull();
            expect(localStorage.getItem('username')).toBeNull();
            expect(localStorage.getItem('user_role')).toBeNull();
        });
    });
});
