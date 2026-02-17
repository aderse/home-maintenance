---
description: How to run and manage the HomeSync Maintenance Tracker
---

# HomeSync Maintenance Tracker Workflow

Follow these steps to run and manage your home maintenance tracker.

## 🚀 Getting Started

1. **Start the development server**
// turbo
```bash
npm run dev:full
```
2. **Open the application**
   Navigate to [http://localhost:5173](http://localhost:5173) in your web browser.

## 🛠 Features

- **Dashboard**: Get a quick overview of your total maintenance investment and recent tasks.
- **History**: View a searchable and filterable list of all completed maintenance tasks.
- **Add Records**: Click "New Record" or navigate to the "Add Record" tab to log new maintenance work.
- **Edit/Delete**: Use the action buttons in the History table to modify or remove existing records.

## 💾 Data Persistence

The application uses your browser's **Local Storage** to save your data. This means your records will stay on your computer even if you refresh the page or close your browser.

> **Note**: If you clear your browser's site data or use a different browser/computer, you will not see your previously entered data.

## 🔧 Project Structure

- `src/App.jsx`: Main application logic, including the state management and UI components.
- `src/index.css`: Design system and global styles.
- `src/main.jsx`: Application entry point.
- `index.html`: Base HTML structure with Google Fonts and meta tags.
