// scraper/scraper.js
// Usage: node scraper.js
const axios = require('axios');
const cheerio = require('cheerio');
const fs = require('fs');
const path = require('path');

const BASE = 'https://books.toscrape.com/';

async function fetchPage(url){
  const res = await axios.get(url);
  return res.data;
}

function ratingFromClass(className){
  // className example: "star-rating Three"
  const parts = className.split(' ');
  const word = parts[1] || '';
  const map = {One:1, Two:2, Three:3, Four:4, Five:5};
  return map[word] || 0;
}

async function scrape(){
  let pageUrl = BASE;
  let books = [];
  while(true){
    console.log('Fetching', pageUrl);
    const html = await fetchPage(pageUrl);
    const $ = cheerio.load(html);
    $('.product_pod').each((i, el) => {
      const title = $(el).find('h3 a').attr('title') || '';
      const rel = $(el).find('h3 a').attr('href') || '';
      const detail = new URL(rel, pageUrl).href;
      const priceText = $(el).find('.price_color').text().trim(); // like '£53.74'
      const price = parseFloat(priceText.replace('£','')) || 0;
      const availability = $(el).find('.availability').text().trim();
      const ratingClass = $(el).find('.star-rating').attr('class') || '';
      const rating = ratingFromClass(ratingClass);
      const thumbRel = $(el).find('.thumbnail').attr('src') || '';
      const thumbnail = new URL(thumbRel, pageUrl).href;
      books.push({
        id: books.length + 1,
        title, price, availability, rating, detail, thumbnail
      });
    });
    const next = $('.next a').attr('href');
    if(next){
      pageUrl = new URL(next, pageUrl).href;
    } else break;
    // be polite
    await new Promise(r => setTimeout(r, 300));
  }
  // write to backend data path
  const outDir = path.join(__dirname, '..', 'backend', 'data');
  fs.mkdirSync(outDir, {recursive:true});
  const outPath = path.join(outDir, 'books.json');
  fs.writeFileSync(outPath, JSON.stringify(books, null, 2));
  console.log('Saved', books.length, 'books to', outPath);
}

scrape().catch(err => {
  console.error('Scrape failed:', err);
  process.exit(1);
});
