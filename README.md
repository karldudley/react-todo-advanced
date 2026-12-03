# 🎯 Advanced Todo App

**Live Demo:** [https://funkytodoapp.netlify.app/](https://funkytodoapp.netlify.app/)

Welcome to the most unnecessarily advanced todo app you never knew you needed! 🚀 Because why settle for boring checkboxes when you can have a full-featured task management experience that makes organizing your life feel like playing a video game?

This isn't your grandmother's todo list (though she'd probably love the dark mode toggle). We've packed more features into this bad boy than most enterprise applications, and we're oddly proud of that.

## ✨ Features

- ✅ Add, edit, and delete todos (the classics never go out of style)
- ⭐ Star your favorite tasks (because some todos are more special than others)
- 🌙 Dark/Light mode toggle (for those late-night productivity sessions)
- 🎨 Smooth animations and modern UI
- 📱 Responsive design that works everywhere

## 🛠️ Technologies Used

This project is built with a carefully curated stack of modern web technologies:

- **React 18** - The UI library that makes everything possible
- **Vite** - Lightning-fast build tool and dev server
- **CSS3** - Custom styling with modern features
- **ESLint** - Code quality and consistency
- **Netlify** - Deployment and hosting

## 🚀 Getting Started

```bash
# Clone this masterpiece
git clone [your-repo-url]

# Install dependencies
npm install

# Fire up the dev server
npm run dev

# Build for production
npm run build
```

## 🎨 Development

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Sync

Signed in todos are stored in Netlify Blobs through the functions in `netlify/functions`. Signing in uses a single password, set with these environment variables in Netlify:

- `APP_PASSWORD` - the password for the Sign In button
- `SESSION_SECRET` - a long random string for signing the session cookie (`openssl rand -base64 32`), change it to sign out every device

`npm run dev` runs the app without sync. To run it with the functions and Blobs, put the same variables in `.env.local` and use `npx netlify dev`.

---

*Made with ❤️ and probably too much caffeine*
