// backend/index.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const {exec} = require('child_process');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, '..', 'frontend')));

const DATA_PATH = path.join(__dirname, 'data', 'books.json');

function loadBooks(){
  if(!fs.existsSync(DATA_PATH)) return [];
  const raw = fs.readFileSync(DATA_PATH);
  return JSON.parse(raw);
}

app.get('/api/books', (req, res) => {
  const q = req.query.q || '';
  const minPrice = parseFloat(req.query.minPrice) || 0;
  const maxPrice = parseFloat(req.query.maxPrice) || Number.MAX_SAFE_INTEGER;
  const rating = parseInt(req.query.rating) || 0;
  const inStock = req.query.inStock; // 'true' or 'false' or undefined
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;

  let books = loadBooks();

  if(q) books = books.filter(b => b.title.toLowerCase().includes(q.toLowerCase()));
  books = books.filter(b => b.price >= minPrice && b.price <= maxPrice);
  if(rating) books = books.filter(b => b.rating === rating);
  if(inStock === 'true') books = books.filter(b => /in stock/i.test(b.availability));
  if(inStock === 'false') books = books.filter(b => !/in stock/i.test(b.availability));

  const total = books.length;
  const start = (page-1)*limit;
  const paged = books.slice(start, start+limit);

  res.json({page, limit, total, data: paged});
});

app.get('/api/books/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const books = loadBooks();
  const book = books.find(b => b.id === id);
  if(!book) return res.status(404).json({error:'Not found'});
  res.json(book);
});

// Trigger scraper (calls node ../scraper/scraper.js)
app.post('/api/refresh', (req, res) => {
  const cmd = 'node ../scraper/scraper.js';
  exec(cmd, {cwd: __dirname}, (err, stdout, stderr) => {
    if(err) {
      console.error(stderr);
      return res.status(500).json({error: 'Scraper failed', details: stderr});
    }
    res.json({message:'Scraper finished', output: stdout});
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Backend running on port', PORT));
