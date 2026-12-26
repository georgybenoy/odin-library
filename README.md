# My Library

A responsive personal library dashboard built with semantic HTML, CSS, and vanilla JavaScript for [The Odin Project](https://www.theodinproject.com/) Library assignment.

![My Library application screenshot](assets/screenshot.png)

## Features

- **Book Data Model**: Uses a `Book` constructor function (`id`, `title`, `author`, `pages`, `read`) with unique IDs generated via `crypto.randomUUID()` and `Book.prototype.toggleRead()` for toggling reading status.
- **Separated Architecture**: Keeps library state and operations (`myLibrary`, `addBookToLibrary`, `removeBookFromLibrary`, `toggleBookReadStatus`, `getLibraryStats`) decoupled from DOM rendering (`displayBooks`, `createBookCard`, `renderStats`).
- **Interactive Book Cards**: Displays reading-status badges and top accent indicators, associates DOM cards with book objects via `data-id`, and provides **Mark as Read / Unread** and **Remove** actions.
- **Modal Book Creation**: Opens a native `<dialog>` modal via the **New Book** button, handles form submission with `event.preventDefault()`, and validates title, author, and page count inline.
- **Live Stats & Empty State**: Tracks total, read, and unread book counts in the header and shows an empty-state call to action when all books are removed.
- **Responsive Design**: Adapts cleanly across desktop, tablet, and mobile viewports with zero external frameworks or libraries.

## Project Structure

```text
.
├── assets/
│   └── screenshot.png
├── index.html
├── script.js
└── style.css
```

## Getting Started

Open `index.html` directly in a browser, or serve the folder locally:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080`.
