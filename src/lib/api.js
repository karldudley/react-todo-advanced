// Calls the Netlify functions, throws if the response is not ok
const request = async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`/api/${path}`, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined,
    });
    // Plain vite dev has no functions and answers with index.html, so this is null
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.error ?? `Request failed (${response.status})`);
    }
    return data;
};

export const getSession = () => request('auth');

export const signIn = (password) =>
    request('auth', { method: 'POST', body: { password } });

export const signOut = () => request('auth', { method: 'DELETE' });

export const fetchTodos = () => request('todos');

// Takes one todo or a list, resolves to the saved todos
export const addTodos = (todos) =>
    request('todos', { method: 'POST', body: todos });

export const updateTodo = (id, changes) =>
    request(`todos/${id}`, { method: 'PATCH', body: changes });

export const deleteTodo = (id) =>
    request(`todos/${id}`, { method: 'DELETE' });
