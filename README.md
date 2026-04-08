# 💰 SpendSmart – Smart Expense Tracker

A professional, data-first expense tracker built with vanilla HTML, CSS, and JavaScript.  
All data lives in **localStorage** — no backend or database required.

## ✨ Features
- Add, edit & delete expenses (AJAX-style, no page reload)
- Category system with custom categories
- Analytics dashboard — charts, trends, predictions
- AI-powered insights engine
- Dark / Light mode
- Animated, expense-themed canvas background
- Fully responsive
- Optional PHP backend for server-side JSON backup (not required)

## 🚀 Live Demo
[https://Siddheshh21.github.io/smart-expense-tracker/](https://Siddheshh21.github.io/smart-expense-tracker/)

## 🗂️ Project Structure
```
/
├── index.html          ← Landing page
├── dashboard.html      ← Main app dashboard
├── css/
│   ├── style.css       ← Global design system
│   ├── landing.css     ← Landing page styles
│   └── dashboard.css   ← Dashboard styles
├── js/
│   ├── landing.js      ← Landing page canvas animation
│   ├── script.js       ← Dashboard controller (CRUD, UI, navigation)
│   ├── storage.js      ← localStorage + optional PHP AJAX layer
│   └── insights.js     ← AI insights engine
└── api/                ← Optional PHP endpoints (skipped on GitHub Pages)
```

## 🛠️ Running Locally
Open `index.html` with **VS Code Live Server** — everything works via localStorage.  
PHP endpoints are optional and gracefully skipped when unavailable.

## 📦 Tech Stack
- HTML5 · CSS3 (custom design tokens) · Vanilla JS (ES6+)
- Chart.js (CDN) for analytics charts
- No frameworks, no dependencies, no build step
