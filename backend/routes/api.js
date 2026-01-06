const express = require('express');
const router = express.Router();
const db = require('../database');

// Get all books
router.get('/books', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM books ORDER BY title');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get book by ID
router.get('/books/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM books WHERE book_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a new book
router.post('/books', async (req, res) => {
    try {
        const { title, author, category, quantity } = req.body;
        const [result] = await db.query(
            'INSERT INTO books (title, author, category, quantity) VALUES (?, ?, ?, ?)',
            [title, author, category, quantity]
        );
        res.json({ 
            success: true,
            message: 'Book added successfully', 
            bookId: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update a book
router.put('/books/:id', async (req, res) => {
    try {
        const { title, author, category, quantity } = req.body;
        const [result] = await db.query(
            'UPDATE books SET title = ?, author = ?, category = ?, quantity = ? WHERE book_id = ?',
            [title, author, category, quantity, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        res.json({ 
            success: true,
            message: 'Book updated successfully' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== DELETE BOOK (SIMPLIFIED) ==========
router.delete('/books/:id', async (req, res) => {
    console.log(`📚 Deleting book ID: ${req.params.id}`);
    
    try {
        // Get a connection from pool
        const connection = await db.getConnection();
        
        try {
            // Start transaction
            await connection.beginTransaction();
            
            console.log('Transaction started');
            
            // First delete borrow records for this book
            const [borrowDelete] = await connection.query(
                'DELETE FROM borrow WHERE book_id = ?',
                [req.params.id]
            );
            console.log(`Deleted ${borrowDelete.affectedRows} borrow records`);
            
            // Then delete the book
            const [bookDelete] = await connection.query(
                'DELETE FROM books WHERE book_id = ?',
                [req.params.id]
            );
            
            if (bookDelete.affectedRows === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({ 
                    success: false,
                    error: 'Book not found' 
                });
            }
            
            // Commit transaction
            await connection.commit();
            connection.release();
            
            console.log(`✅ Book ${req.params.id} deleted successfully`);
            
            res.json({ 
                success: true,
                message: 'Book deleted successfully' 
            });
            
        } catch (transactionError) {
            await connection.rollback();
            connection.release();
            throw transactionError;
        }
        
    } catch (error) {
        console.error('❌ Delete book error:', error.message);
        
        // Check for specific error types
        if (error.code === 'ER_NO_REFERENCED_ROW_2') {
            return res.status(400).json({
                success: false,
                error: 'Foreign key constraint error. Please delete borrow records first.'
            });
        }
        
        res.status(500).json({ 
            success: false,
            error: 'Database error: ' + error.message,
            code: error.code
        });
    }
});

// Get all members
router.get('/members', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM members ORDER BY name');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get member by ID
router.get('/members/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM members WHERE member_id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Member not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Add a new member
router.post('/members', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        const [result] = await db.query(
            'INSERT INTO members (name, phone, email, address) VALUES (?, ?, ?, ?)',
            [name, phone, email, address]
        );
        res.json({ 
            success: true,
            message: 'Member added successfully', 
            memberId: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update a member
router.put('/members/:id', async (req, res) => {
    try {
        const { name, phone, email, address } = req.body;
        const [result] = await db.query(
            'UPDATE members SET name = ?, phone = ?, email = ?, address = ? WHERE member_id = ?',
            [name, phone, email, address, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Member not found' });
        }
        
        res.json({ 
            success: true,
            message: 'Member updated successfully' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ========== DELETE MEMBER (SIMPLIFIED) ==========
router.delete('/members/:id', async (req, res) => {
    console.log(`👤 Deleting member ID: ${req.params.id}`);
    
    try {
        // Get a connection from pool
        const connection = await db.getConnection();
        
        try {
            // Start transaction
            await connection.beginTransaction();
            console.log('Transaction started for member delete');
            
            // First delete borrow records for this member
            const [borrowDelete] = await connection.query(
                'DELETE FROM borrow WHERE member_id = ?',
                [req.params.id]
            );
            console.log(`Deleted ${borrowDelete.affectedRows} borrow records for member`);
            
            // Then delete the member
            const [memberDelete] = await connection.query(
                'DELETE FROM members WHERE member_id = ?',
                [req.params.id]
            );
            
            if (memberDelete.affectedRows === 0) {
                await connection.rollback();
                connection.release();
                return res.status(404).json({ 
                    success: false,
                    error: 'Member not found' 
                });
            }
            
            // Commit transaction
            await connection.commit();
            connection.release();
            
            console.log(`✅ Member ${req.params.id} deleted successfully`);
            
            res.json({ 
                success: true,
                message: 'Member deleted successfully' 
            });
            
        } catch (transactionError) {
            await connection.rollback();
            connection.release();
            throw transactionError;
        }
        
    } catch (error) {
        console.error('❌ Delete member error:', error.message);
        
        res.status(500).json({ 
            success: false,
            error: 'Error: ' + error.message,
            code: error.code
        });
    }
});


// Get all librarians
router.get('/librarians', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM librarians ORDER BY name');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all borrowing records with member and book details
router.get('/borrow', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT 
                br.borrow_id,
                br.book_id,
                br.member_id,
                br.librarian_id,
                b.title,
                b.author,
                b.category,
                m.name as member_name,
                m.phone as member_phone,
                l.name as librarian_name,
                br.borrow_date,
                br.return_date,
                CASE 
                    WHEN br.return_date < CURDATE() THEN 'Overdue'
                    ELSE 'Active'
                END as status
            FROM borrow br
            JOIN books b ON br.book_id = b.book_id
            JOIN members m ON br.member_id = m.member_id
            JOIN librarians l ON br.librarian_id = l.librarian_id
            ORDER BY br.borrow_date DESC
        `);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get borrow record by ID
router.get('/borrow/:id', async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT * FROM borrow WHERE borrow_id = ?
        `, [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Borrow record not found' });
        }
        res.json(rows[0]);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Create a borrowing record
router.post('/borrow', async (req, res) => {
    try {
        const { book_id, member_id, librarian_id, borrow_date, return_date } = req.body;
        
        // Check if book exists and has available copies
        const [bookCheck] = await db.query(
            'SELECT quantity FROM books WHERE book_id = ?',
            [book_id]
        );
        
        if (bookCheck.length === 0) {
            return res.status(404).json({ error: 'Book not found' });
        }
        
        const totalCopies = bookCheck[0].quantity;
        
        // Count currently borrowed copies
        const [borrowedCopies] = await db.query(
            'SELECT COUNT(*) as count FROM borrow WHERE book_id = ? AND return_date > CURDATE()',
            [book_id]
        );
        
        const availableCopies = totalCopies - borrowedCopies[0].count;
        
        if (availableCopies <= 0) {
            return res.status(400).json({ error: 'No copies available for borrowing' });
        }
        
        const [result] = await db.query(
            'INSERT INTO borrow (book_id, member_id, librarian_id, borrow_date, return_date) VALUES (?, ?, ?, ?, ?)',
            [book_id, member_id, librarian_id, borrow_date, return_date]
        );
        
        res.json({ 
            success: true,
            message: 'Borrowing record created successfully', 
            borrowId: result.insertId 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Update a borrowing record
router.put('/borrow/:id', async (req, res) => {
    try {
        const { book_id, member_id, librarian_id, borrow_date, return_date } = req.body;
        const [result] = await db.query(
            'UPDATE borrow SET book_id = ?, member_id = ?, librarian_id = ?, borrow_date = ?, return_date = ? WHERE borrow_id = ?',
            [book_id, member_id, librarian_id, borrow_date, return_date, req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Borrow record not found' });
        }
        
        res.json({ 
            success: true,
            message: 'Borrow record updated successfully' 
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a borrowing record
router.delete('/borrow/:id', async (req, res) => {
    try {
        const [result] = await db.query(
            'DELETE FROM borrow WHERE borrow_id = ?',
            [req.params.id]
        );
        
        if (result.affectedRows === 0) {
            return res.status(404).json({ 
                success: false,
                error: 'Borrow record not found' 
            });
        }
        
        res.json({ 
            success: true,
            message: 'Borrow record deleted successfully' 
        });
    } catch (error) {
        console.error('Delete borrow error:', error);
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// Get books by category
router.get('/books/category/:category', async (req, res) => {
    try {
        const { category } = req.params;
        const [rows] = await db.query('SELECT * FROM books WHERE category = ?', [category]);
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get all categories with book counts
router.get('/categories', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT category, COUNT(*) as total_books FROM books GROUP BY category');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get statistics
router.get('/stats', async (req, res) => {
    try {
        const [booksCount] = await db.query('SELECT COUNT(*) as total FROM books');
        const [membersCount] = await db.query('SELECT COUNT(*) as total FROM members');
        const [librariansCount] = await db.query('SELECT COUNT(*) as total FROM librarians');
        const [borrowingsCount] = await db.query('SELECT COUNT(*) as total FROM borrow');
        
        res.json({
            totalBooks: booksCount[0].total,
            totalMembers: membersCount[0].total,
            totalLibrarians: librariansCount[0].total,
            totalBorrowings: borrowingsCount[0].total
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Dashboard data
router.get('/dashboard', async (req, res) => {
    try {
        // Get counts
        const [booksCount] = await db.query('SELECT COUNT(*) as total FROM books');
        const [membersCount] = await db.query('SELECT COUNT(*) as total FROM members');
        const [librariansCount] = await db.query('SELECT COUNT(*) as total FROM librarians');
        const [borrowingsCount] = await db.query('SELECT COUNT(*) as total FROM borrow');
        
        // Get books by category
        const [categories] = await db.query(`
            SELECT category, SUM(quantity) as total 
            FROM books 
            GROUP BY category
        `);
        
        // Get recent borrows
        const [recentBorrows] = await db.query(`
            SELECT 
                br.borrow_id,
                br.borrow_date,
                br.return_date,
                b.title as book_title,
                m.name as member_name,
                l.name as librarian_name
            FROM borrow br
            JOIN books b ON br.book_id = b.book_id
            JOIN members m ON br.member_id = m.member_id
            JOIN librarians l ON br.librarian_id = l.librarian_id
            ORDER BY br.borrow_date DESC
            LIMIT 5
        `);
        
        res.json({
            counts: {
                books: booksCount[0].total,
                members: membersCount[0].total,
                librarians: librariansCount[0].total,
                borrow: borrowingsCount[0].total
            },
            categories: categories,
            recentBorrows: recentBorrows
        });
    } catch (error) {
        console.error('Dashboard data error:', error);
        res.status(500).json({ error: 'Failed to load dashboard data' });
    }
});

module.exports = router;