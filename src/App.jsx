import { useState, useEffect } from 'react';

import Header from './components/Header';
import Tabs from './components/Tabs';
import TodoInput from './components/TodoInput';
import TodoList from './components/TodoList';
import ConfirmationModal from './components/ConfirmationModal';
import RewardGame from './components/RewardGame';
import Auth from './components/Auth';
import { useAuth } from './contexts/AuthContext';
import * as api from './lib/api';
import { topPosition, withIdAndPosition } from './lib/todos';

function App() {
    const { signedIn, loading } = useAuth();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [todos, setTodos] = useState([]);

    const [selectedTab, setSelectedTab] = useState('Open');
    const [editingId, setEditingId] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [todoToDelete, setTodoToDelete] = useState(null);
    const [showGame, setShowGame] = useState(false);

    const handleShowAuth = () => {
        setShowAuthModal(true);
    };

    const handleCloseAuth = () => {
        setShowAuthModal(false);
    };

    // Fetch todos from the server or localStorage
    useEffect(() => {
        if (signedIn) {
            // Move localStorage todos if they exist, then fetch from the server
            moveLocalTodosToServer();
        } else {
            // Load from localStorage for non-authenticated users
            if (!localStorage || !localStorage.getItem('todo-app')) return;
            let db = JSON.parse(localStorage.getItem('todo-app'));
            const localTodos = withIdAndPosition(db.todos || []);
            setTodos(localTodos);
            handleSaveToLocalStorage(localTodos);
        }
    }, [signedIn]);

    async function moveLocalTodosToServer() {
        // Check if there are todos in localStorage
        const localData = localStorage.getItem('todo-app');

        if (localData) {
            try {
                const parsedData = JSON.parse(localData);
                const localTodos = withIdAndPosition(parsedData.todos || []);

                if (localTodos.length > 0) {
                    console.log(`Moving ${localTodos.length} todos from localStorage to the server...`);

                    await api.addTodos(
                        localTodos.map((todo) => ({
                            input: todo.input,
                            complete: todo.complete || false,
                            favorite: todo.favorite || false,
                            position: todo.position,
                        }))
                    );

                    console.log('Move successful! Clearing localStorage...');
                    // Clear localStorage after a successful move
                    localStorage.removeItem('todo-app');
                }
            } catch (error) {
                console.error('Error moving todos:', error);
            }
        }

        // Fetch todos from the server (including newly moved ones)
        fetchTodosFromServer();
    }

    async function fetchTodosFromServer() {
        try {
            setTodos(await api.fetchTodos());
        } catch (error) {
            console.error('Error fetching todos:', error);
        }
    }

    async function handleAddTodo(newTodo, isStarred = false) {
        const position = topPosition(todos);

        if (signedIn) {
            try {
                const [savedTodo] = await api.addTodos({
                    input: newTodo,
                    complete: false,
                    favorite: isStarred,
                    position,
                });
                setTodos((currentTodos) => [savedTodo, ...currentTodos]);
            } catch (error) {
                console.error('Error adding todo:', error);
            }
        } else {
            // Add to localStorage
            const newTodoList = [
                ...todos,
                {
                    id: crypto.randomUUID(),
                    input: newTodo,
                    complete: false,
                    favorite: isStarred,
                    position,
                },
            ];
            setTodos(newTodoList);
            handleSaveToLocalStorage(newTodoList);
        }
    }

    // Apply changes straight away, undo them if the server rejects the update
    async function updateTodo(id, changes) {
        const previousTodos = todos;
        const newTodoList = todos.map((todo) =>
            todo.id === id ? { ...todo, ...changes } : todo
        );
        setTodos(newTodoList);

        if (!signedIn) {
            handleSaveToLocalStorage(newTodoList);
            return;
        }

        try {
            await api.updateTodo(id, changes);
        } catch (error) {
            console.error('Error updating todo:', error);
            setTodos(previousTodos);
        }
    }

    function handleCompleteTodo(id) {
        const todo = todos.find((val) => val.id === id);
        updateTodo(id, { complete: !todo.complete });
    }

    function handleDeleteTodo(id) {
        const todo = todos.find((val) => val.id === id);
        setTodoToDelete({ id, text: todo.input });
        setShowDeleteModal(true);
    }

    async function confirmDeleteTodo() {
        if (todoToDelete) {
            const newTodoList = todos.filter(
                (val) => val.id !== todoToDelete.id
            );

            if (signedIn) {
                try {
                    await api.deleteTodo(todoToDelete.id);
                    setTodos(newTodoList);
                } catch (error) {
                    console.error('Error deleting todo:', error);
                }
            } else {
                // Delete from localStorage
                setTodos(newTodoList);
                handleSaveToLocalStorage(newTodoList);
            }
        }
        setShowDeleteModal(false);
        setTodoToDelete(null);
    }

    function cancelDeleteTodo() {
        setShowDeleteModal(false);
        setTodoToDelete(null);
    }

    function handleEditTodo(id, newInput) {
        updateTodo(id, { input: newInput });
        setEditingId(null);
    }

    function handleStartEdit(id) {
        setEditingId(id);
    }

    function handleCancelEdit() {
        setEditingId(null);
    }

    function handleToggleFavorite(id) {
        const todo = todos.find((val) => val.id === id);
        // Joins the top of the group it moves into
        updateTodo(id, {
            favorite: !todo.favorite,
            position: topPosition(todos),
        });
    }

    function handleReorderTodo(id, position) {
        updateTodo(id, { position });
    }

    function handleToggleGame() {
        setShowGame(!showGame);
    }

    function handleSaveToLocalStorage(currTodos) {
        const existingData = localStorage.getItem('todo-app');
        let data = existingData ? JSON.parse(existingData) : {};
        data.todos = currTodos;
        localStorage.setItem('todo-app', JSON.stringify(data));
    }

    const allTasksComplete =
        todos.length > 0 && todos.every((todo) => todo.complete);
    const shouldShowGame = showGame || allTasksComplete;

    // Show loading state while checking authentication
    if (loading) {
        return (
            <div className="app-loading">
                Loading...
            </div>
        );
    }

    // Always show main app
    return (
        <>
            <Header
                todos={todos}
                showGame={showGame}
                onToggleGame={handleToggleGame}
                onShowAuth={handleShowAuth}
            />
            <Tabs
                selectedTab={selectedTab}
                setSelectedTab={setSelectedTab}
                todos={todos}
            />
            <TodoInput handleAddTodo={handleAddTodo} />
            {shouldShowGame && <RewardGame allDone={allTasksComplete} />}
            <TodoList
                todos={todos}
                selectedTab={selectedTab}
                handleDeleteTodo={handleDeleteTodo}
                handleCompleteTodo={handleCompleteTodo}
                editingId={editingId}
                handleEditTodo={handleEditTodo}
                handleStartEdit={handleStartEdit}
                handleCancelEdit={handleCancelEdit}
                handleToggleFavorite={handleToggleFavorite}
                handleReorderTodo={handleReorderTodo}
            />
            <ConfirmationModal
                isOpen={showDeleteModal}
                todoText={todoToDelete?.text || ''}
                onConfirm={confirmDeleteTodo}
                onCancel={cancelDeleteTodo}
            />
            {showAuthModal && (
                <Auth onClose={handleCloseAuth} />
            )}
        </>
    );
}

export default App;
