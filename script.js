"use strict";

/* ==========================================================================
   Application Logic & Data Model (Separate from DOM Rendering)
   ========================================================================== */

const myLibrary = [];

/**
 * Constructor for a Book object.
 * @param {string} title
 * @param {string} author
 * @param {number|string} pages
 * @param {boolean} read
 */
function Book(title, author, pages, read) {
  if (!new.target) {
    throw new Error("Book constructor must be called with 'new'.");
  }

  this.id = crypto.randomUUID();
  this.title = String(title).trim();
  this.author = String(author).trim();
  this.pages = Number(pages);
  this.read = Boolean(read);
}

/**
 * Toggles the reading status of a Book instance.
 */
Book.prototype.toggleRead = function () {
  this.read = !this.read;
};

/**
 * Creates a new Book instance and adds it to myLibrary.
 * @param {string} title
 * @param {string} author
 * @param {number|string} pages
 * @param {boolean} read
 * @returns {Book}
 */
function addBookToLibrary(title, author, pages, read) {
  const book = new Book(title, author, pages, read);
  myLibrary.push(book);
  return book;
}

/**
 * Removes a book from myLibrary by its unique ID.
 * @param {string} bookId
 * @returns {boolean}
 */
function removeBookFromLibrary(bookId) {
  const bookIndex = myLibrary.findIndex((book) => book.id === bookId);
  if (bookIndex === -1) {
    return false;
  }

  myLibrary.splice(bookIndex, 1);
  return true;
}

/**
 * Finds a book by ID and toggles its read status via Book.prototype.toggleRead.
 * @param {string} bookId
 * @returns {Book|null}
 */
function toggleBookReadStatus(bookId) {
  const book = myLibrary.find((item) => item.id === bookId);
  if (!book) {
    return null;
  }

  book.toggleRead();
  return book;
}

/**
 * Computes summary counts from myLibrary.
 * @returns {{ total: number, read: number, unread: number }}
 */
function getLibraryStats() {
  const total = myLibrary.length;
  const read = myLibrary.filter((book) => book.read).length;
  const unread = total - read;

  return { total, read, unread };
}

/**
 * Seeds initial sample books so the library has content on first load.
 */
function seedInitialBooks() {
  addBookToLibrary("The Hobbit", "J.R.R. Tolkien", 310, true);
  addBookToLibrary("Dune", "Frank Herbert", 688, false);
  addBookToLibrary("Clean Code", "Robert C. Martin", 464, true);
  addBookToLibrary("The Left Hand of Darkness", "Ursula K. Le Guin", 304, false);
}

/* ==========================================================================
   DOM Rendering & Event Handling
   ========================================================================== */

const booksGrid = document.getElementById("books-grid");
const emptyState = document.getElementById("empty-state");
const totalBooksEl = document.getElementById("total-books");
const readBooksEl = document.getElementById("read-books");
const unreadBooksEl = document.getElementById("unread-books");
const collectionSummaryEl = document.getElementById("collection-summary");

const newBookBtn = document.getElementById("new-book-btn");
const emptyAddBtn = document.getElementById("empty-add-btn");
const bookModal = document.getElementById("book-modal");
const bookForm = document.getElementById("book-form");
const closeModalBtn = document.getElementById("close-modal-btn");
const cancelModalBtn = document.getElementById("cancel-modal-btn");

const titleInput = document.getElementById("book-title");
const authorInput = document.getElementById("book-author");
const pagesInput = document.getElementById("book-pages");
const readInput = document.getElementById("book-read");

const titleErrorEl = document.getElementById("title-error");
const authorErrorEl = document.getElementById("author-error");
const pagesErrorEl = document.getElementById("pages-error");

/**
 * Updates the header counters and collection summary text.
 */
function renderStats() {
  const { total, read, unread } = getLibraryStats();

  totalBooksEl.textContent = String(total);
  readBooksEl.textContent = String(read);
  unreadBooksEl.textContent = String(unread);

  if (total === 0) {
    collectionSummaryEl.textContent = "0 books";
  } else {
    const bookLabel = total === 1 ? "book" : "books";
    collectionSummaryEl.textContent = `${total} ${bookLabel} • ${read} read`;
  }
}

/**
 * Builds a DOM card element for a single Book instance.
 * @param {Book} book
 * @returns {HTMLElement}
 */
function createBookCard(book) {
  const card = document.createElement("article");
  card.className = `book-card ${book.read ? "is-read" : "is-unread"}`;
  card.dataset.id = book.id;

  // Top metadata row
  const topRow = document.createElement("div");
  topRow.className = "book-card-top";

  const statusBadge = document.createElement("span");
  statusBadge.className = "status-badge";

  const statusDot = document.createElement("span");
  statusDot.className = "status-dot";
  statusDot.setAttribute("aria-hidden", "true");

  const statusText = document.createElement("span");
  statusText.textContent = book.read ? "Read" : "Unread";

  statusBadge.append(statusDot, statusText);

  const pagesEl = document.createElement("span");
  pagesEl.className = "book-pages";
  pagesEl.textContent = `${book.pages.toLocaleString()} ${book.pages === 1 ? "page" : "pages"}`;

  topRow.append(statusBadge, pagesEl);

  // Book title and author
  const body = document.createElement("div");
  body.className = "book-card-body";

  const titleEl = document.createElement("h3");
  titleEl.className = "book-title";
  titleEl.textContent = book.title;

  const authorEl = document.createElement("p");
  authorEl.className = "book-author";
  authorEl.textContent = `by ${book.author}`;

  body.append(titleEl, authorEl);

  // Action buttons
  const actions = document.createElement("div");
  actions.className = "book-card-actions";

  const toggleBtn = document.createElement("button");
  toggleBtn.type = "button";
  toggleBtn.className = "card-btn card-btn--toggle";
  toggleBtn.dataset.action = "toggle";
  toggleBtn.dataset.id = book.id;
  toggleBtn.textContent = book.read ? "Mark as Unread" : "Mark as Read";
  toggleBtn.setAttribute(
    "aria-label",
    `${book.read ? "Mark as unread" : "Mark as read"}: ${book.title}`
  );

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "card-btn card-btn--remove";
  removeBtn.dataset.action = "remove";
  removeBtn.dataset.id = book.id;
  removeBtn.textContent = "Remove";
  removeBtn.setAttribute("aria-label", `Remove ${book.title} from library`);

  actions.append(toggleBtn, removeBtn);
  card.append(topRow, body, actions);

  return card;
}

/**
 * Dynamically renders all books in myLibrary and toggles the empty state.
 */
function displayBooks() {
  renderStats();

  if (myLibrary.length === 0) {
    booksGrid.replaceChildren();
    booksGrid.hidden = true;
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  booksGrid.hidden = false;

  const fragment = document.createDocumentFragment();
  for (const book of myLibrary) {
    fragment.appendChild(createBookCard(book));
  }

  booksGrid.replaceChildren(fragment);
}

/**
 * Clears inline validation messages and styles in the book form.
 */
function clearFormErrors() {
  const fields = [
    { input: titleInput, errorEl: titleErrorEl },
    { input: authorInput, errorEl: authorErrorEl },
    { input: pagesInput, errorEl: pagesErrorEl },
  ];

  for (const { input, errorEl } of fields) {
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }
}

/**
 * Validates form inputs and displays inline feedback where needed.
 * @returns {boolean}
 */
function validateBookForm() {
  clearFormErrors();
  let firstInvalidInput = null;

  const titleValue = titleInput.value.trim();
  const authorValue = authorInput.value.trim();
  const pagesRaw = pagesInput.value.trim();
  const pagesNumber = Number(pagesRaw);

  if (!titleValue) {
    titleInput.classList.add("is-invalid");
    titleInput.setAttribute("aria-invalid", "true");
    titleErrorEl.textContent = "Please enter the book title.";
    firstInvalidInput = firstInvalidInput || titleInput;
  }

  if (!authorValue) {
    authorInput.classList.add("is-invalid");
    authorInput.setAttribute("aria-invalid", "true");
    authorErrorEl.textContent = "Please enter the author's name.";
    firstInvalidInput = firstInvalidInput || authorInput;
  }

  if (!pagesRaw || !Number.isInteger(pagesNumber) || pagesNumber < 1) {
    pagesInput.classList.add("is-invalid");
    pagesInput.setAttribute("aria-invalid", "true");
    pagesErrorEl.textContent = "Please enter a valid whole number of pages (at least 1).";
    firstInvalidInput = firstInvalidInput || pagesInput;
  } else if (pagesNumber > 50000) {
    pagesInput.classList.add("is-invalid");
    pagesInput.setAttribute("aria-invalid", "true");
    pagesErrorEl.textContent = "Page count must be 50,000 or fewer.";
    firstInvalidInput = firstInvalidInput || pagesInput;
  }

  if (firstInvalidInput) {
    firstInvalidInput.focus();
    return false;
  }

  return true;
}

function openBookModal() {
  bookForm.reset();
  clearFormErrors();
  bookModal.showModal();
  titleInput.focus();
}

function closeBookModal() {
  bookModal.close();
  bookForm.reset();
  clearFormErrors();
}

function handleFormSubmit(event) {
  event.preventDefault();

  if (!validateBookForm()) {
    return;
  }

  addBookToLibrary(
    titleInput.value,
    authorInput.value,
    pagesInput.value,
    readInput.checked
  );

  closeBookModal();
  displayBooks();
}

function handleGridClick(event) {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) {
    return;
  }

  const card = actionButton.closest("[data-id]");
  const bookId = actionButton.dataset.id || (card ? card.dataset.id : "");
  if (!bookId) {
    return;
  }

  const { action } = actionButton.dataset;
  if (action === "toggle") {
    toggleBookReadStatus(bookId);
    displayBooks();
  } else if (action === "remove") {
    removeBookFromLibrary(bookId);
    displayBooks();
  }
}

function handleFieldInput(inputEl, errorEl) {
  if (inputEl.classList.contains("is-invalid")) {
    inputEl.classList.remove("is-invalid");
    inputEl.removeAttribute("aria-invalid");
    errorEl.textContent = "";
  }
}

// Event Wiring
newBookBtn.addEventListener("click", openBookModal);
emptyAddBtn.addEventListener("click", openBookModal);
closeModalBtn.addEventListener("click", closeBookModal);
cancelModalBtn.addEventListener("click", closeBookModal);

bookModal.addEventListener("click", (event) => {
  if (event.target === bookModal) {
    closeBookModal();
  }
});

bookForm.addEventListener("submit", handleFormSubmit);
booksGrid.addEventListener("click", handleGridClick);

titleInput.addEventListener("input", () => handleFieldInput(titleInput, titleErrorEl));
authorInput.addEventListener("input", () => handleFieldInput(authorInput, authorErrorEl));
pagesInput.addEventListener("input", () => handleFieldInput(pagesInput, pagesErrorEl));

// Initial Render
seedInitialBooks();
displayBooks();
