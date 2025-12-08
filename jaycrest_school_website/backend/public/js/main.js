// main.js - small frontend helpers
document.addEventListener('DOMContentLoaded', () => {
  const n = document.getElementById('news');
  if(n) n.innerText = 'No news configured. Admin can edit public/index.html to add news.';
});