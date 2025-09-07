-- Diabolical Scroll 0000
-- This incantation summons the 'osint_results' table into existence,
-- a vessel to hold the fruits of our dark labors.

CREATE TABLE IF NOT EXISTS osint_results (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    target TEXT NOT NULL,
    module TEXT NOT NULL,
    results TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
);
