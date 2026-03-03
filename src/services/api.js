// API Configuration
const API_BASE_URL = 'http://127.0.0.1:8000/api';

// Helper function to get auth token from localStorage
const getAuthToken = () => {
    return localStorage.getItem('access_token');
};

// Helper function to handle API responses
const handleResponse = async (response) => {
    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'An error occurred' }));
        throw new Error(error.detail || error.error || 'Request failed');
    }
    return response.json();
};

// Authentication API
export const authAPI = {
    // Register new user
    register: async (userData) => {
        const response = await fetch(`${API_BASE_URL}/auth/register/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(userData),
        });
        const data = await handleResponse(response);
        // Store tokens
        if (data.access) {
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        return data;
    },

    // Login user
    login: async (credentials) => {
        const response = await fetch(`${API_BASE_URL}/auth/login/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(credentials),
        });
        const data = await handleResponse(response);
        // Store tokens
        if (data.access) {
            localStorage.setItem('access_token', data.access);
            localStorage.setItem('refresh_token', data.refresh);
            localStorage.setItem('user', JSON.stringify(data.user));
        }
        return data;
    },

    // Logout user
    logout: () => {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
    },

    // Get current user
    getCurrentUser: () => {
        const userStr = localStorage.getItem('user');
        return userStr ? JSON.parse(userStr) : null;
    },

    // Check if user is authenticated
    isAuthenticated: () => {
        return !!getAuthToken();
    },

    // Refresh access token
    refreshToken: async () => {
        const refresh = localStorage.getItem('refresh_token');
        if (!refresh) throw new Error('No refresh token available');

        const response = await fetch(`${API_BASE_URL}/auth/token/refresh/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ refresh }),
        });
        const data = await handleResponse(response);
        if (data.access) {
            localStorage.setItem('access_token', data.access);
        }
        return data;
    },

    // Get user profile
    getProfile: async () => {
        const response = await fetch(`${API_BASE_URL}/auth/profile/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Update user profile
    updateProfile: async (profileData) => {
        const response = await fetch(`${API_BASE_URL}/auth/profile/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(profileData),
        });
        return handleResponse(response);
    },
};

// Questions API
export const questionsAPI = {
    // Get all questions
    getAll: async (page = 1) => {
        const response = await fetch(`${API_BASE_URL}/questions/?page=${page}`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Get question by ID
    getById: async (id) => {
        const response = await fetch(`${API_BASE_URL}/questions/${id}/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Create new question
    create: async (questionData) => {
        const response = await fetch(`${API_BASE_URL}/questions/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(questionData),
        });
        return handleResponse(response);
    },

    // Update question
    update: async (id, questionData) => {
        const response = await fetch(`${API_BASE_URL}/questions/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(questionData),
        });
        return handleResponse(response);
    },

    // Delete question
    delete: async (id) => {
        const response = await fetch(`${API_BASE_URL}/questions/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        if (response.status === 204) return { success: true };
        return handleResponse(response);
    },

    // Get questions by category
    getByCategory: async (categoryId) => {
        const response = await fetch(
            `${API_BASE_URL}/questions/by_category/?category_id=${categoryId}`,
            {
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );
        return handleResponse(response);
    },

    // Search questions
    search: async (query) => {
        const response = await fetch(
            `${API_BASE_URL}/questions/search/?q=${encodeURIComponent(query)}`,
            {
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );
        return handleResponse(response);
    },

    // Mark question as viewed
    markViewed: async (id) => {
        const response = await fetch(`${API_BASE_URL}/questions/${id}/mark_viewed/`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },
};

// Flashcards API
export const flashcardsAPI = {
    // Get all flashcards
    getAll: async (page = 1) => {
        const response = await fetch(`${API_BASE_URL}/flashcards/?page=${page}`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Get flashcard by ID
    getById: async (id) => {
        const response = await fetch(`${API_BASE_URL}/flashcards/${id}/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Create new flashcard
    create: async (flashcardData) => {
        const response = await fetch(`${API_BASE_URL}/flashcards/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(flashcardData),
        });
        return handleResponse(response);
    },

    // Update flashcard
    update: async (id, flashcardData) => {
        const response = await fetch(`${API_BASE_URL}/flashcards/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(flashcardData),
        });
        return handleResponse(response);
    },

    // Delete flashcard
    delete: async (id) => {
        const response = await fetch(`${API_BASE_URL}/flashcards/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        if (response.status === 204) return { success: true };
        return handleResponse(response);
    },

    // Get flashcards by category
    getByCategory: async (categoryId) => {
        const response = await fetch(
            `${API_BASE_URL}/flashcards/by_category/?category_id=${categoryId}`,
            {
                headers: {
                    'Authorization': `Bearer ${getAuthToken()}`,
                },
            }
        );
        return handleResponse(response);
    },

    // Mark flashcard as reviewed
    markReviewed: async (id, confidenceLevel = null) => {
        const body = confidenceLevel ? { confidence_level: confidenceLevel } : {};
        const response = await fetch(`${API_BASE_URL}/flashcards/${id}/mark_reviewed/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(body),
        });
        return handleResponse(response);
    },
};

// Categories API
export const categoriesAPI = {
    // Get all categories
    getAll: async () => {
        const response = await fetch(`${API_BASE_URL}/categories/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Get category by ID
    getById: async (id) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },

    // Create new category
    create: async (categoryData) => {
        const response = await fetch(`${API_BASE_URL}/categories/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(categoryData),
        });
        return handleResponse(response);
    },

    // Update category
    update: async (id, categoryData) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${getAuthToken()}`,
            },
            body: JSON.stringify(categoryData),
        });
        return handleResponse(response);
    },

    // Delete category
    delete: async (id) => {
        const response = await fetch(`${API_BASE_URL}/categories/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        if (response.status === 204) return { success: true };
        return handleResponse(response);
    },
};

// User Progress API
export const progressAPI = {
    // Get user progress
    get: async () => {
        const response = await fetch(`${API_BASE_URL}/progress/`, {
            headers: {
                'Authorization': `Bearer ${getAuthToken()}`,
            },
        });
        return handleResponse(response);
    },
};

export default {
    auth: authAPI,
    questions: questionsAPI,
    flashcards: flashcardsAPI,
    categories: categoriesAPI,
    progress: progressAPI,
};
