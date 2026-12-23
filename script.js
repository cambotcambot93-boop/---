const BOOKS = [
  {
    id: 1,
    title: "សូផាត (អក្សរសាស្ត្រខ្មែរ)",
    category: "history",
    categoryLabel: "ប្រវត្តិសាស្ត្រ & អក្សរសាស្ត្រ",
    price: "$7.50",
    desc: "ស្នាដៃរឿងអក្សរសាស្ត្រខ្មែរល្បីលើឆានែល សុបិន | ភូមិសាស្រ្តសៀវភៅចាស់ (#សូផាត #ស្នេហាក្រោមដើមឈើក្រអូប)។"
  },
  {
    id: 2,
    title: "ខ្លុយប្រាក់ (រឿងនិទាន & វប្បធម៌)",
    category: "mystery",
    categoryLabel: "អាថ៌កំបាំង & ជំនឿ",
    price: "$7.00",
    desc: "រឿងនិទាន និងអត្ថបទអក្សរសាស្ត្របុរាណសម្រាប់អ្នកស្រឡាញ់វប្បធម៌ និងប្រវត្តិសាស្ត្រ (#ខ្លុយប្រាក់)។"
  },
  {
    id: 3,
    title: "អ្នកថែសួនក្រោមស្បៃរាត្រី",
    category: "mystery",
    categoryLabel: "អាថ៌កំបាំង & ជំនឿ",
    price: "$6.50",
    desc: "រឿងពេញដែលផ្សារភ្ជាប់នឹងជំនឿ និងបរិយាកាសរាត្រី (#អ្នកថែសួនក្រោមស្បៃរាត្រី #បូរមុី)។"
  },
  {
    id: 4,
    title: "បូរមុី",
    category: "romance",
    categoryLabel: "មនោសញ្ចេតនា",
    price: "$7.50",
    desc: "សាច់រឿងពេញដ៏ពេញនិយមលើឆានែល (#បូរមុី #ស្នេហាកាលវ័យវិទ្យាល័យ #ភ្នក់ភ្លើងទាំង៣)។"
  },
  {
    id: 5,
    title: "កុលាបប៉ៃលិន",
    category: "romance",
    categoryLabel: "មនោសញ្ចេតនា",
    price: "$8.00",
    desc: "រឿងមនោសញ្ចេតនាបុរាណដែលមានអ្នកតាមដានច្រើន (#កុលាបប៉ៃលិន #បន្ទុំចិត្ត #ជុំនោរនារតី)។"
  },
  {
    id: 6,
    title: "ជុំនោរនារតី និងបន្ទុំចិត្ត",
    category: "history",
    categoryLabel: "ប្រវត្តិសាស្ត្រ & អក្សរសាស្ត្រ",
    price: "$7.00",
    desc: "កម្រងអត្ថបទអក្សរសាស្ត្របុរាណ និងរឿងនិទានខ្មែរ (#ជុំនោរនារតី #បន្ទុំចិត្ត)។"
  }
];

const STORAGE_KEY = "sievphov_chas_orders_v1";

const state = {
  category: "all",
  searchQuery: "",
  selectedBook: null
};

const bookGrid = document.getElementById("bookGrid");
const bookCount = document.getElementById("bookCount");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll(".filter-btn");
const modal = document.getElementById("orderModal");
const modalTitle = document.getElementById("modalBookTitle");
const modalPrice = document.getElementById("modalBookPrice");
const closeModalBtn = document.getElementById("closeModalBtn");
const orderForm = document.getElementById("orderForm");
const orderConfirm = document.getElementById("orderConfirm");

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getFilteredBooks() {
  const query = state.searchQuery.trim().toLowerCase();

  return BOOKS.filter((book) => {
    const matchesCategory =
      state.category === "all" || book.category === state.category;
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.desc.toLowerCase().includes(query) ||
      book.categoryLabel.toLowerCase().includes(query);

    return matchesCategory && matchesQuery;
  });
}

function renderBooks() {
  const filtered = getFilteredBooks();

  if (bookCount) {
    bookCount.textContent = `បង្ហាញ ${filtered.length} សៀវភៅ`;
  }

  if (filtered.length === 0) {
    bookGrid.innerHTML = `
      <div class="empty-state">
        រកមិនឃើញសៀវភៅដែលត្រូវនឹងពាក្យស្វែងរក «${escapeHtml(state.searchQuery)}» ទេ។
      </div>
    `;
    return;
  }

  bookGrid.innerHTML = filtered
    .map(
      (book) => `
      <article class="book-card">
        <div>
          <span class="book-tag">${escapeHtml(book.categoryLabel)}</span>
          <h3 class="book-title">${escapeHtml(book.title)}</h3>
          <p class="book-desc">${escapeHtml(book.desc)}</p>
        </div>
        <div class="book-meta">
          <span class="price">${escapeHtml(book.price)}</span>
          <button type="button" class="btn btn-primary" data-book-id="${book.id}">
            កម្ម៉ង់ទិញ
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function saveOrderToStorage(order) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    existing.push(order);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing));
  } catch (err) {
    console.warn("Could not save order to localStorage:", err);
  }
}

function openOrderModal(bookId) {
  const book = BOOKS.find((b) => b.id === Number(bookId));
  if (!book) return;

  state.selectedBook = book;
  modalTitle.textContent = `កម្ម៉ង់៖ ${book.title}`;
  modalPrice.textContent = `តម្លៃប៉ាន់ស្មាន៖ ${book.price} • ទំនាក់ទំនង៖ 069 781 621`;
  orderConfirm.style.display = "none";
  orderConfirm.innerHTML = "";
  orderForm.reset();
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeOrderModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

bookGrid.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-book-id]");
  if (!button) return;
  openOrderModal(button.dataset.bookId);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.category = btn.dataset.category;
    renderBooks();
  });
});

if (searchInput) {
  searchInput.addEventListener("input", (event) => {
    state.searchQuery = event.target.value;
    renderBooks();
  });
}

closeModalBtn.addEventListener("click", closeOrderModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) closeOrderModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("open")) {
    closeOrderModal();
  }
});

orderForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!state.selectedBook) return;

  const name = document.getElementById("customerName").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const format = document.getElementById("bookFormat").value;

  const newOrder = {
    bookId: state.selectedBook.id,
    bookTitle: state.selectedBook.title,
    price: state.selectedBook.price,
    name,
    phone,
    format,
    createdAt: new Date().toISOString()
  };

  saveOrderToStorage(newOrder);

  orderConfirm.style.display = "block";
  orderConfirm.innerHTML = `
    អរគុណ <strong>${escapeHtml(name)}</strong>! បានកត់ត្រាការកម្ម៉ង់
    <strong>${escapeHtml(state.selectedBook.title)}</strong> (${escapeHtml(format)})។
    សូមទាក់ទងបញ្ជាក់បន្ថែមតាមលេខ <strong>${escapeHtml(phone)}</strong> ឬខលទៅ <strong>069 781 621</strong>។
  `;
});

renderBooks();