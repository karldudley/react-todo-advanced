import { getStore } from '@netlify/blobs';
import { isSignedIn } from '../lib/session.js';

// The whole list is saved as one JSON blob under this key
const KEY = 'todos';
const MAX_ATTEMPTS = 8;

// Fields a request may set, with the type each must have
const FIELDS = { input: 'string', complete: 'boolean', favorite: 'boolean', position: 'number' };

const store = () => getStore({ name: 'todo-app', consistency: 'strong' });

const pickFields = (body) =>
    Object.fromEntries(
        Object.entries(FIELDS)
            .filter(([field, type]) => typeof body?.[field] === type)
            .map(([field]) => [field, body[field]])
    );

const error = (message, status) => Response.json({ error: message }, { status });

// Saves only if nobody else saved since the read, otherwise reads again and retries
const changeTodos = async (change) => {
    const todos = store();
    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const entry = await todos.getWithMetadata(KEY, { type: 'json' });
        const newTodos = change(entry?.data ?? []);
        const { modified } = await todos.setJSON(
            KEY,
            newTodos,
            entry ? { onlyIfMatch: entry.etag } : { onlyIfNew: true }
        );
        if (modified) return newTodos;
        // A random wait stops clashing requests retrying in lockstep
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 * (attempt + 1)));
    }
    throw new Error('Todos kept changing during the save');
};

export default async (req, context) => {
    if (!isSignedIn(context)) return error('Not signed in', 401);

    const { id } = context.params;

    if (req.method === 'GET' && !id) {
        return Response.json((await store().get(KEY, { type: 'json' })) ?? []);
    }

    if (req.method === 'POST' && !id) {
        const body = await req.json().catch(() => null);
        // A list comes from moving todos saved on a device before sign in
        const items = Array.isArray(body) ? body : [body];
        if (!items.every((item) => typeof item?.input === 'string')) {
            return error('Each todo needs an input', 400);
        }
        const created = items.map((item) => ({
            complete: false,
            favorite: false,
            position: 0,
            ...pickFields(item),
            id: crypto.randomUUID(),
        }));
        await changeTodos((todos) => [...created, ...todos]);
        return Response.json(created, { status: 201 });
    }

    if (req.method === 'PATCH' && id) {
        const changes = pickFields(await req.json().catch(() => null));
        const todos = await changeTodos((todos) =>
            todos.map((todo) => (todo.id === id ? { ...todo, ...changes } : todo))
        );
        const todo = todos.find((todo) => todo.id === id);
        return todo ? Response.json(todo) : error('Todo not found', 404);
    }

    if (req.method === 'DELETE' && id) {
        await changeTodos((todos) => todos.filter((todo) => todo.id !== id));
        return new Response(null, { status: 204 });
    }

    return error('Not found', 404);
};

export const config = {
    path: ['/api/todos', '/api/todos/:id'],
};
