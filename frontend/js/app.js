// Base URL for backend API
const API_BASE_URL = 'http://localhost:3000/api';

// DOM Elements
const navButtons = document.querySelectorAll('.nav-btn');
const contentSections = document.querySelectorAll('.content-section');
const modalElements = document.querySelectorAll('.modal');
const closeModalButtons = document.querySelectorAll('.close-modal');
const notificationElement = document.getElementById('notification');

// Current state
let currentSection = 'dashboard';
let books = [];
let members = [];
let librarians = [];
let borrowRecords = [];

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initModals();
    initEventListeners();
    loadDashboardData();
    loadAllData();
});

// Navigation
function initNavigation() {
    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');
            switchSection(sectionId);
        });
    });
}

function switchSection(sectionId) {
    // Update active navigation button
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('data-section') === sectionId) {
            btn.classList.add('active');
        }
    });

    // Show selected section
    contentSections.forEach(section => {
        section.classList.remove('active');
        if (section.id === sectionId) {
            section.classList.add('active');
        }
    });

    currentSection = sectionId;

    // Load section-specific data
    switch(sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'books':
            loadBooks();
            break;
        case 'members':
            loadMembers();
            break;
        case 'borrow':
            loadBorrowRecords();
            break;
        case 'librarians':
            loadLibrarians();
            break;
        case 'reports':
            loadReports();
            break;
    }
}

// Modals
function initModals() {
    // Close modal buttons
    closeModalButtons.forEach(button => {
        button.addEventListener('click', function() {
            closeAllModals();
        });
    });

    // Close modal when clicking outside
    modalElements.forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeAllModals();
            }
        });
    });

    // Add book button
    document.getElementById('add-book-btn').addEventListener('click', function() {
        openBookModal();
    });

    // Add member button
    document.getElementById('add-member-btn').addEventListener('click', function() {
        openMemberModal();
    });

    // Add borrow button
    document.getElementById('add-borrow-btn').addEventListener('click', function() {
        openBorrowModal();
    });

    // Form submissions
    document.getElementById('book-form').addEventListener('submit', handleBookSubmit);
    document.getElementById('member-form').addEventListener('submit', handleMemberSubmit);
    document.getElementById('borrow-form').addEventListener('submit', handleBorrowSubmit);
}

function openBookModal(bookId = null) {
    const modal = document.getElementById('book-modal');
    const title = document.getElementById('book-modal-title');
    const form = document.getElementById('book-form');
    
    form.reset();
    document.getElementById('book-id').value = '';
    
    if (bookId) {
        title.textContent = 'Edit Book';
        // Load book data for editing
        const book = books.find(b => b.book_id == bookId);
        if (book) {
            document.getElementById('book-id').value = book.book_id;
            document.getElementById('title').value = book.title;
            document.getElementById('author').value = book.author;
            document.getElementById('category').value = book.category;
            document.getElementById('quantity').value = book.quantity;
        }
    } else {
        title.textContent = 'Add New Book';
    }
    
    modal.classList.add('active');
}

function openMemberModal(memberId = null) {
    const modal = document.getElementById('member-modal');
    const title = document.getElementById('member-modal-title');
    const form = document.getElementById('member-form');
    
    form.reset();
    document.getElementById('member-id').value = '';
    
    if (memberId) {
        title.textContent = 'Edit Member';
        // Load member data for editing
        const member = members.find(m => m.member_id == memberId);
        if (member) {
            document.getElementById('member-id').value = member.member_id;
            document.getElementById('member-name').value = member.name;
            document.getElementById('member-phone').value = member.phone;
            document.getElementById('member-email').value = member.email;
            document.getElementById('member-address').value = member.address;
        }
    } else {
        title.textContent = 'Add New Member';
    }
    
    modal.classList.add('active');
}

function openBorrowModal(borrowId = null) {
    const modal = document.getElementById('borrow-modal');
    const title = document.getElementById('borrow-modal-title');
    const form = document.getElementById('borrow-form');
    
    form.reset();
    document.getElementById('borrow-id').value = '';
    
    // Populate dropdowns
    populateBookDropdown();
    populateMemberDropdown();
    populateLibrarianDropdown();
    
    // Set default dates
    const today = new Date().toISOString().split('T')[0];
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const nextWeekFormatted = nextWeek.toISOString().split('T')[0];
    
    document.getElementById('borrow-date').value = today;
    document.getElementById('return-date').value = nextWeekFormatted;
    
    if (borrowId) {
        title.textContent = 'Edit Borrow Record';
        // Load borrow data for editing
        const borrow = borrowRecords.find(b => b.borrow_id == borrowId);
        if (borrow) {
            document.getElementById('borrow-id').value = borrow.borrow_id;
            document.getElementById('borrow-book').value = borrow.book_id;
            document.getElementById('borrow-member').value = borrow.member_id;
            document.getElementById('borrow-librarian').value = borrow.librarian_id;
            document.getElementById('borrow-date').value = borrow.borrow_date;
            document.getElementById('return-date').value = borrow.return_date;
        }
    } else {
        title.textContent = 'New Borrow Record';
    }
    
    modal.classList.add('active');
}

function closeAllModals() {
    modalElements.forEach(modal => {
        modal.classList.remove('active');
    });
}

// Event Listeners
function initEventListeners() {
    // Search functionality
    document.getElementById('book-search').addEventListener('input', filterBooks);
    document.getElementById('member-search').addEventListener('input', filterMembers);
    document.getElementById('borrow-search').addEventListener('input', filterBorrowRecords);
    document.getElementById('librarian-search').addEventListener('input', filterLibrarians);
    
    // Category filter
    document.getElementById('category-filter').addEventListener('change', filterBooks);
    
    // Date filters
    document.getElementById('borrow-date-from').addEventListener('change', filterBorrowRecords);
    document.getElementById('borrow-date-to').addEventListener('change', filterBorrowRecords);
}

// API Functions
async function fetchData(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error('Error fetching data:', error);
        showNotification('Error loading data. Please check console for details.', 'error');
        return null;
    }
}

async function postData(endpoint, data) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(data)
        });
        return await response.json();
    } catch (error) {
        console.error('Error posting data:', error);
        return null;
    }
}

async function deleteData(endpoint) {
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: 'DELETE'
        });
        return await response.json();
    } catch (error) {
        console.error('Error deleting data:', error);
        return null;
    }
}

// Load all data
async function loadAllData() {
    books = await fetchData('books') || [];
    members = await fetchData('members') || [];
    librarians = await fetchData('librarians') || [];
    borrowRecords = await fetchData('borrow') || [];
}

// Dashboard Functions
async function loadDashboardData() {
    // Load counts
    const booksCount = books.length;
    const membersCount = members.length;
    const librariansCount = librarians.length;
    const activeBorrows = borrowRecords.length;
    
    document.getElementById('total-books').textContent = booksCount;
    document.getElementById('total-members').textContent = membersCount;
    document.getElementById('total-librarians').textContent = librariansCount;
    document.getElementById('active-borrows').textContent = activeBorrows;
    
    // Load category chart
    renderCategoryChart();
    
    // Load recent borrows
    renderRecentBorrows();
}

function renderCategoryChart() {
    const container = document.getElementById('category-chart');
    if (!books.length) {
        container.innerHTML = '<p class="empty-state">No book data available</p>';
        return;
    }
    
    // Calculate books by category
    const categories = {};
    books.forEach(book => {
        categories[book.category] = (categories[book.category] || 0) + book.quantity;
    });
    
    // Create simple HTML chart
    let html = '<div class="simple-chart">';
    const colors = ['#4CAF50', '#2196F3', '#FF9800', '#9C27B0', '#F44336', '#607D8B'];
    let colorIndex = 0;
    
    for (const [category, count] of Object.entries(categories)) {
        const percentage = (count / books.reduce((sum, b) => sum + b.quantity, 0)) * 100;
        const color = colors[colorIndex % colors.length];
        colorIndex++;
        
        html += `
            <div class="chart-item" style="margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                    <span style="font-weight: 600;">${category}</span>
                    <span>${count} books (${percentage.toFixed(1)}%)</span>
                </div>
                <div style="height: 20px; background: #eee; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: 10px;"></div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function renderRecentBorrows() {
    const container = document.getElementById('recent-borrows');
    if (!borrowRecords.length) {
        container.innerHTML = '<p class="empty-state">No borrow records available</p>';
        return;
    }
    
    // Get recent borrows (last 5)
    const recent = [...borrowRecords].sort((a, b) => 
        new Date(b.borrow_date) - new Date(a.borrow_date)
    ).slice(0, 5);
    
    let html = '<div class="recent-list">';
    recent.forEach(record => {
        const book = books.find(b => b.book_id == record.book_id);
        const member = members.find(m => m.member_id == record.member_id);
        const librarian = librarians.find(l => l.librarian_id == record.librarian_id);
        
        html += `
            <div class="recent-item" style="padding: 15px; border-bottom: 1px solid #eee; display: flex; justify-content: space-between; align-items: center;">
                <div>
                    <strong>${member ? member.name : 'Unknown Member'}</strong>
                    <div style="color: #666; font-size: 0.9rem;">
                        Borrowed "${book ? book.title : 'Unknown Book'}" 
                        on ${formatDate(record.borrow_date)}
                    </div>
                </div>
                <div style="color: #666; font-size: 0.9rem;">
                    Due: ${formatDate(record.return_date)}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Books Functions
async function loadBooks() {
    const tbody = document.getElementById('books-table-body');
    tbody.innerHTML = '<tr><td colspan="7" class="loading"><i class="fas fa-spinner fa-spin"></i> Loading books...</td></tr>';
    
    books = await fetchData('books') || [];
    renderBooksTable();
}

function renderBooksTable(booksToRender = books) {
    const tbody = document.getElementById('books-table-body');
    
    if (!booksToRender.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><i class="fas fa-book"></i> No books found</td></tr>';
        return;
    }
    
    let html = '';
    booksToRender.forEach(book => {
        // Calculate available books (simplified)
        const borrowedCount = borrowRecords.filter(b => b.book_id == book.book_id).length;
        const available = Math.max(0, book.quantity - borrowedCount);
        
        html += `
            <tr>
                <td>${book.book_id}</td>
                <td><strong>${book.title}</strong></td>
                <td>${book.author}</td>
                <td><span class="status-badge" style="background: #e3f2fd; color: #2196F3; padding: 3px 8px; border-radius: 12px;">${book.category}</span></td>
                <td>${book.quantity}</td>
                <td>
                    <span class="${available > 0 ? 'status-active' : 'status-overdue'} status-badge">
                        ${available} available
                    </span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="openBookModal(${book.book_id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="deleteBook(${book.book_id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function filterBooks() {
    const searchTerm = document.getElementById('book-search').value.toLowerCase();
    const categoryFilter = document.getElementById('category-filter').value;
    
    const filtered = books.filter(book => {
        const matchesSearch = !searchTerm || 
            book.title.toLowerCase().includes(searchTerm) ||
            book.author.toLowerCase().includes(searchTerm) ||
            book.category.toLowerCase().includes(searchTerm);
        
        const matchesCategory = !categoryFilter || book.category === categoryFilter;
        
        return matchesSearch && matchesCategory;
    });
    
    renderBooksTable(filtered);
}

async function handleBookSubmit(e) {
    e.preventDefault();
    
    const bookId = document.getElementById('book-id').value;
    const bookData = {
        title: document.getElementById('title').value,
        author: document.getElementById('author').value,
        category: document.getElementById('category').value,
        quantity: parseInt(document.getElementById('quantity').value)
    };
    
    const endpoint = bookId ? `books/${bookId}` : 'books';
    const method = bookId ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(bookData)
        });
        
        if (response.ok) {
            showNotification(`Book ${bookId ? 'updated' : 'added'} successfully!`, 'success');
            closeAllModals();
            await loadBooks();
            await loadDashboardData(); // Refresh dashboard stats
        } else {
            throw new Error('Failed to save book');
        }
    } catch (error) {
        console.error('Error saving book:', error);
        showNotification('Error saving book. Please try again.', 'error');
    }
}

async function deleteBook(bookId) {
    if (!confirm('Are you sure you want to delete this book?')) return;
    
    const result = await deleteData(`books/${bookId}`);
    if (result && result.success) {
        showNotification('Book deleted successfully!', 'success');
        await loadBooks();
        await loadDashboardData();
    } else {
        showNotification('Error deleting book. Please try again.', 'error');
    }
}

// Members Functions
async function loadMembers() {
    const tbody = document.getElementById('members-table-body');
    tbody.innerHTML = '<tr><td colspan="7" class="loading"><i class="fas fa-spinner fa-spin"></i> Loading members...</td></tr>';
    
    members = await fetchData('members') || [];
    renderMembersTable();
}

function renderMembersTable(membersToRender = members) {
    const tbody = document.getElementById('members-table-body');
    
    if (!membersToRender.length) {
        tbody.innerHTML = '<tr><td colspan="7" class="empty-state"><i class="fas fa-users"></i> No members found</td></tr>';
        return;
    }
    
    let html = '';
    membersToRender.forEach(member => {
        const borrowedBooks = borrowRecords.filter(b => b.member_id == member.member_id).length;
        
        html += `
            <tr>
                <td>${member.member_id}</td>
                <td><strong>${member.name}</strong></td>
                <td>${member.phone}</td>
                <td>${member.email}</td>
                <td>${member.address}</td>
                <td>
                    <span class="${borrowedBooks > 0 ? 'status-active' : ''} status-badge">
                        ${borrowedBooks} book${borrowedBooks !== 1 ? 's' : ''}
                    </span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="openMemberModal(${member.member_id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="deleteMember(${member.member_id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function filterMembers() {
    const searchTerm = document.getElementById('member-search').value.toLowerCase();
    
    const filtered = members.filter(member => {
        return !searchTerm || 
            member.name.toLowerCase().includes(searchTerm) ||
            member.email.toLowerCase().includes(searchTerm) ||
            member.phone.includes(searchTerm);
    });
    
    renderMembersTable(filtered);
}

async function handleMemberSubmit(e) {
    e.preventDefault();
    
    const memberId = document.getElementById('member-id').value;
    const memberData = {
        name: document.getElementById('member-name').value,
        phone: document.getElementById('member-phone').value,
        email: document.getElementById('member-email').value,
        address: document.getElementById('member-address').value
    };
    
    const endpoint = memberId ? `members/${memberId}` : 'members';
    const method = memberId ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(memberData)
        });
        
        if (response.ok) {
            showNotification(`Member ${memberId ? 'updated' : 'added'} successfully!`, 'success');
            closeAllModals();
            await loadMembers();
            await loadDashboardData();
        } else {
            throw new Error('Failed to save member');
        }
    } catch (error) {
        console.error('Error saving member:', error);
        showNotification('Error saving member. Please try again.', 'error');
    }
}

async function deleteMember(memberId) {
    if (!confirm('Are you sure you want to delete this member?')) return;
    
    const result = await deleteData(`members/${memberId}`);
    if (result && result.success) {
        showNotification('Member deleted successfully!', 'success');
        await loadMembers();
        await loadDashboardData();
    } else {
        showNotification('Error deleting member. Please try again.', 'error');
    }
}

// Borrow Functions
async function loadBorrowRecords() {
    const tbody = document.getElementById('borrow-table-body');
    tbody.innerHTML = '<tr><td colspan="8" class="loading"><i class="fas fa-spinner fa-spin"></i> Loading borrow records...</td></tr>';
    
    borrowRecords = await fetchData('borrow') || [];
    renderBorrowTable();
}

function renderBorrowTable(recordsToRender = borrowRecords) {
    const tbody = document.getElementById('borrow-table-body');
    
    if (!recordsToRender.length) {
        tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><i class="fas fa-exchange-alt"></i> No borrow records found</td></tr>';
        return;
    }
    
    let html = '';
    recordsToRender.forEach(record => {
        const book = books.find(b => b.book_id == record.book_id);
        const member = members.find(m => m.member_id == record.member_id);
        const librarian = librarians.find(l => l.librarian_id == record.librarian_id);
        
        const today = new Date();
        const returnDate = new Date(record.return_date);
        const isOverdue = returnDate < today;
        const status = isOverdue ? 'Overdue' : 'Active';
        const statusClass = isOverdue ? 'status-overdue' : 'status-active';
        
        html += `
            <tr>
                <td>${record.borrow_id}</td>
                <td><strong>${book ? book.title : 'Unknown Book'}</strong></td>
                <td>${member ? member.name : 'Unknown Member'}</td>
                <td>${librarian ? librarian.name : 'Unknown Librarian'}</td>
                <td>${formatDate(record.borrow_date)}</td>
                <td>${formatDate(record.return_date)}</td>
                <td>
                    <span class="${statusClass} status-badge">${status}</span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn-edit" onclick="openBorrowModal(${record.borrow_id})">
                            <i class="fas fa-edit"></i> Edit
                        </button>
                        <button class="btn-delete" onclick="deleteBorrowRecord(${record.borrow_id})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function filterBorrowRecords() {
    const searchTerm = document.getElementById('borrow-search').value.toLowerCase();
    const dateFrom = document.getElementById('borrow-date-from').value;
    const dateTo = document.getElementById('borrow-date-to').value;
    
    const filtered = borrowRecords.filter(record => {
        const book = books.find(b => b.book_id == record.book_id);
        const member = members.find(m => m.member_id == record.member_id);
        const librarian = librarians.find(l => l.librarian_id == record.librarian_id);
        
        const matchesSearch = !searchTerm || 
            (book && book.title.toLowerCase().includes(searchTerm)) ||
            (member && member.name.toLowerCase().includes(searchTerm)) ||
            (librarian && librarian.name.toLowerCase().includes(searchTerm));
        
        const recordDate = new Date(record.borrow_date);
        const fromDate = dateFrom ? new Date(dateFrom) : null;
        const toDate = dateTo ? new Date(dateTo) : null;
        
        const matchesDateFrom = !fromDate || recordDate >= fromDate;
        const matchesDateTo = !toDate || recordDate <= toDate;
        
        return matchesSearch && matchesDateFrom && matchesDateTo;
    });
    
    renderBorrowTable(filtered);
}

function populateBookDropdown() {
    const select = document.getElementById('borrow-book');
    select.innerHTML = '<option value="">Select Book</option>';
    
    books.forEach(book => {
        const borrowedCount = borrowRecords.filter(b => b.book_id == book.book_id).length;
        const available = book.quantity - borrowedCount;
        
        if (available > 0) {
            const option = document.createElement('option');
            option.value = book.book_id;
            option.textContent = `${book.title} (${available} available)`;
            select.appendChild(option);
        }
    });
}

function populateMemberDropdown() {
    const select = document.getElementById('borrow-member');
    select.innerHTML = '<option value="">Select Member</option>';
    
    members.forEach(member => {
        const option = document.createElement('option');
        option.value = member.member_id;
        option.textContent = member.name;
        select.appendChild(option);
    });
}

function populateLibrarianDropdown() {
    const select = document.getElementById('borrow-librarian');
    select.innerHTML = '<option value="">Select Librarian</option>';
    
    librarians.forEach(librarian => {
        const option = document.createElement('option');
        option.value = librarian.librarian_id;
        option.textContent = librarian.name;
        select.appendChild(option);
    });
}

async function handleBorrowSubmit(e) {
    e.preventDefault();
    
    const borrowId = document.getElementById('borrow-id').value;
    const borrowData = {
        book_id: parseInt(document.getElementById('borrow-book').value),
        member_id: parseInt(document.getElementById('borrow-member').value),
        librarian_id: parseInt(document.getElementById('borrow-librarian').value),
        borrow_date: document.getElementById('borrow-date').value,
        return_date: document.getElementById('return-date').value
    };
    
    const endpoint = borrowId ? `borrow/${borrowId}` : 'borrow';
    const method = borrowId ? 'PUT' : 'POST';
    
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(borrowData)
        });
        
        if (response.ok) {
            showNotification(`Borrow record ${borrowId ? 'updated' : 'added'} successfully!`, 'success');
            closeAllModals();
            await loadBorrowRecords();
            await loadDashboardData();
        } else {
            throw new Error('Failed to save borrow record');
        }
    } catch (error) {
        console.error('Error saving borrow record:', error);
        showNotification('Error saving borrow record. Please try again.', 'error');
    }
}

async function deleteBorrowRecord(borrowId) {
    if (!confirm('Are you sure you want to delete this borrow record?')) return;
    
    const result = await deleteData(`borrow/${borrowId}`);
    if (result && result.success) {
        showNotification('Borrow record deleted successfully!', 'success');
        await loadBorrowRecords();
        await loadDashboardData();
    } else {
        showNotification('Error deleting borrow record. Please try again.', 'error');
    }
}

// Librarians Functions
async function loadLibrarians() {
    const tbody = document.getElementById('librarians-table-body');
    tbody.innerHTML = '<tr><td colspan="5" class="loading"><i class="fas fa-spinner fa-spin"></i> Loading librarians...</td></tr>';
    
    librarians = await fetchData('librarians') || [];
    renderLibrariansTable();
}

function renderLibrariansTable(librariansToRender = librarians) {
    const tbody = document.getElementById('librarians-table-body');
    
    if (!librariansToRender.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><i class="fas fa-user-tie"></i> No librarians found</td></tr>';
        return;
    }
    
    let html = '';
    librariansToRender.forEach(librarian => {
        const processedBorrows = borrowRecords.filter(b => b.librarian_id == librarian.librarian_id).length;
        
        html += `
            <tr>
                <td>${librarian.librarian_id}</td>
                <td><strong>${librarian.name}</strong></td>
                <td>${librarian.phone}</td>
                <td>${librarian.email}</td>
                <td>
                    <div class="action-btns">
                        <button class="btn-view">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

function filterLibrarians() {
    const searchTerm = document.getElementById('librarian-search').value.toLowerCase();
    
    const filtered = librarians.filter(librarian => {
        return !searchTerm || 
            librarian.name.toLowerCase().includes(searchTerm) ||
            librarian.email.toLowerCase().includes(searchTerm) ||
            librarian.phone.includes(searchTerm);
    });
    
    renderLibrariansTable(filtered);
}

// Reports Functions
async function loadReports() {
    // Load category chart for reports
    renderReportCategoryChart();
    
    // Load borrow trend chart
    renderBorrowTrendChart();
    
    // Load detailed borrow table
    renderReportBorrowTable();
}

function renderReportCategoryChart() {
    const container = document.getElementById('report-category-chart');
    
    if (!books.length) {
        container.innerHTML = '<p class="empty-state">No book data available</p>';
        return;
    }
    
    // Group books by category
    const categories = {};
    books.forEach(book => {
        if (!categories[book.category]) {
            categories[book.category] = 0;
        }
        categories[book.category] += book.quantity;
    });
    
    // Create a bar chart visualization
    let html = '<div class="bar-chart">';
    const maxCount = Math.max(...Object.values(categories));
    
    for (const [category, count] of Object.entries(categories)) {
        const percentage = (count / maxCount) * 100;
        const color = getCategoryColor(category);
        
        html += `
            <div style="margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 0.9rem;">${category}</span>
                    <span style="font-size: 0.9rem; font-weight: 600;">${count}</span>
                </div>
                <div style="height: 20px; background: #eee; border-radius: 10px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background: ${color}; border-radius: 10px;"></div>
                </div>
            </div>
        `;
    }
    
    html += '</div>';
    container.innerHTML = html;
}

function renderBorrowTrendChart() {
    const container = document.getElementById('borrow-trend-chart');
    
    if (!borrowRecords.length) {
        container.innerHTML = '<p class="empty-state">No borrow data available</p>';
        return;
    }
    
    // Group borrows by month
    const monthlyData = {};
    borrowRecords.forEach(record => {
        const date = new Date(record.borrow_date);
        const monthYear = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
        
        if (!monthlyData[monthYear]) {
            monthlyData[monthYear] = 0;
        }
        monthlyData[monthYear]++;
    });
    
    // Sort by date
    const sortedMonths = Object.keys(monthlyData).sort();
    const monthNames = sortedMonths.map(m => {
        const [year, month] = m.split('-');
        return `${getMonthName(parseInt(month))} ${year}`;
    });
    const counts = sortedMonths.map(m => monthlyData[m]);
    
    // Create a simple bar chart
    let html = '<div class="trend-chart">';
    const maxCount = Math.max(...counts);
    
    counts.forEach((count, index) => {
        const percentage = maxCount > 0 ? (count / maxCount) * 100 : 0;
        
        html += `
            <div style="margin-bottom: 15px;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
                    <span style="font-size: 0.85rem;">${monthNames[index]}</span>
                    <span style="font-size: 0.85rem; font-weight: 600;">${count}</span>
                </div>
                <div style="height: 15px; background: #e3f2fd; border-radius: 7px; overflow: hidden;">
                    <div style="width: ${percentage}%; height: 100%; background: #2196F3; border-radius: 7px;"></div>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

function renderReportBorrowTable() {
    const tbody = document.getElementById('report-borrow-table-body');
    
    if (!borrowRecords.length) {
        tbody.innerHTML = '<tr><td colspan="5" class="empty-state"><i class="fas fa-exchange-alt"></i> No borrow records found</td></tr>';
        return;
    }
    
    let html = '';
    borrowRecords.forEach(record => {
        const book = books.find(b => b.book_id == record.book_id);
        const member = members.find(m => m.member_id == record.member_id);
        const librarian = librarians.find(l => l.librarian_id == record.librarian_id);
        
        html += `
            <tr>
                <td>${member ? member.name : 'Unknown Member'}</td>
                <td>${book ? book.title : 'Unknown Book'}</td>
                <td>${formatDate(record.borrow_date)}</td>
                <td>${formatDate(record.return_date)}</td>
                <td>${librarian ? librarian.name : 'Unknown Librarian'}</td>
            </tr>
        `;
    });
    
    tbody.innerHTML = html;
}

// Utility Functions
function showNotification(message, type = 'info') {
    notificationElement.textContent = message;
    notificationElement.className = `notification ${type}`;
    notificationElement.style.display = 'block';
    
    setTimeout(() => {
        notificationElement.style.display = 'none';
    }, 3000);
}

function formatDate(dateString) {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getCategoryColor(category) {
    const colors = {
        'Math': '#4CAF50',
        'Science': '#2196F3',
        'Technology': '#FF9800',
        'Language': '#9C27B0',
        'History': '#F44336',
        'Fiction': '#607D8B'
    };
    
    return colors[category] || '#7f8c8d';
}

function getMonthName(month) {
    const months = [
        'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
        'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
    ];
    return months[month - 1] || 'Unknown';
}

// Make functions available globally for onclick handlers
window.openBookModal = openBookModal;
window.openMemberModal = openMemberModal;
window.openBorrowModal = openBorrowModal;
window.deleteBook = deleteBook;
window.deleteMember = deleteMember;
window.deleteBorrowRecord = deleteBorrowRecord;