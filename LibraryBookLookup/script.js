'use strict';
const KEY = 'libraryBooks';
const CATEGORIES = ['Computer Science','Artificial Intelligence','Database Management','Mathematics','Science','Literature','History'];
// id, title, author, isbn, category index, year, total copies, available, description
const SEED = [
 [1,'Clean Code','Robert C. Martin','9780132350884',0,2008,5,3,'Practical principles for writing readable, maintainable code.'],
 [2,'The Pragmatic Programmer','David Thomas, Andrew Hunt','9780135957059',0,2019,4,2,'Habits and techniques for effective software developers.'],
 [3,'Introduction to Algorithms','Cormen, Leiserson, Rivest, Stein','9780262046305',0,2022,6,4,'A comprehensive text on the design and analysis of algorithms.'],
 [4,'Artificial Intelligence: A Modern Approach','Stuart Russell, Peter Norvig','9780134610993',1,2020,5,1,'The standard introduction to search, reasoning, learning and agents.'],
 [5,'Database System Concepts','Silberschatz, Korth, Sudarshan','9780078022159',2,2019,6,5,'Relational models, SQL, storage, indexing and transactions.'],
 [6,'Operating System Concepts','Silberschatz, Galvin, Gagne','9781119320913',0,2018,5,0,'Processes, memory, file systems and security.'],
 [7,'Deep Learning','Goodfellow, Bengio, Courville','9780262035613',1,2016,3,2,'Foundations and methods of deep neural networks.'],
 [8,'Fundamentals of Database Systems','Ramez Elmasri, Shamkant Navathe','9780133970777',2,2015,4,4,'Database modelling, design and implementation.'],
 [9,'Discrete Mathematics and Its Applications','Kenneth Rosen','9781259676512',3,2018,5,3,'Logic, sets, counting, graphs and proofs.'],
 [10,'Introduction to Linear Algebra','Gilbert Strang','9780980232776',3,2016,4,0,'Vectors, matrices, eigenvalues and their uses.'],
 [11,'A Brief History of Time','Stephen Hawking','9780553380163',4,1998,3,2,'Cosmology, black holes and the nature of time.'],
 [12,'The Selfish Gene','Richard Dawkins','9780198788607',4,2016,2,1,'Evolution viewed from the level of the gene.'],
 [13,'Pride and Prejudice','Jane Austen','9780141439518',5,2002,4,4,'A novel of manners, marriage and first impressions.'],
 [14,'To Kill a Mockingbird','Harper Lee','9780061120084',5,2006,3,1,'A child in Alabama witnesses a trial that tests her town.'],
 [15,'Sapiens','Yuval Noah Harari','9780062316097',6,2015,5,2,'A short history of humankind.'],
 [16,'Guns, Germs, and Steel','Jared Diamond','9780393317558',6,1999,3,3,'Why societies developed at different rates.']
].map(([id,title,author,isbn,c,year,total,available,description]) =>
 ({id,title,author,isbn,category:CATEGORIES[c],year,total,available,description,cover:`assets/images/book${id}.svg`}));

const $ = s => document.querySelector(s);
const view = $('#view'), modal = $('#modal'), search = $('#search');
const esc = v => String(v).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let books, category = 'All';
try { books = JSON.parse(localStorage.getItem(KEY)); } catch { books = null; }
if (!Array.isArray(books)) { books = SEED; save(); }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(books)); }
  catch { alert('Changes could not be saved. Browser storage is full or blocked.'); }
}

const status = b => `<span class="pill ${b.available ? '' : 'no'}">${b.available ? 'Available' : 'Borrowed'} · ${b.available}/${b.total}</span>`;
const card = b => `<button class="card" data-view="${b.id}"><img src="${esc(b.cover)}" alt="Cover of ${esc(b.title)}"><h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>${status(b)}</button>`;
const grid = list => list.length ? `<div class="grid">${list.map(card).join('')}</div>` : '<p>No books found. Try another search or category.</p>';

function matches() {
  const q = search.value.trim().toLowerCase(), digits = q.replace(/[-\s]/g, '');
  return books.filter(b => (category === 'All' || b.category === category) &&
    ([b.title,b.author,b.category].some(v => v.toLowerCase().includes(q)) || (/^\d+x?$/.test(digits) && b.isbn.replace(/-/g,'').includes(digits))));
}

const pages = {
  dashboard() {
    const total = books.reduce((n,b) => n + b.total, 0), avail = books.reduce((n,b) => n + b.available, 0);
    const stats = [['Total books (titles)',books.length],['Available copies',avail],['Borrowed copies',total-avail],['Categories',new Set(books.map(b=>b.category)).size]];
    return `<h1>Library dashboard</h1><div class="stats">${stats.map(([l,n]) => `<div class="stat"><b>${n}</b>${l}</div>`).join('')}</div>
      <h2>Recently added</h2>${grid([...books].sort((a,b) => b.id - a.id).slice(0,5))}`;
  },
  books() {
    return `<h1>Browse books</h1><div class="chips">${['All',...CATEGORIES].map(c => `<button data-cat="${c}" class="${c===category?'on':''}">${c}</button>`).join('')}</div>${grid(matches())}`;
  },
  availability() {
    const list = matches();
    return `<h1>Availability</h1>${category!=='All' ? `<p>Category: ${category}</p>` : ''}<div class="table"><table><tr><th>Title</th><th>Category</th><th>Status</th><th></th></tr>
      ${list.map(b => `<tr><td>${esc(b.title)}</td><td>${b.category}</td><td>${status(b)}</td><td><button class="btn alt" data-view="${b.id}">View</button></td></tr>`).join('') || '<tr><td colspan="4">No books found.</td></tr>'}</table></div>`;
  },
  admin() {
    return `<h1>Manage books</h1><p><button class="btn" data-edit="0">+ Add book</button></p><div class="table"><table><tr><th>Title</th><th>Available copies</th><th>Actions</th></tr>
      ${matches().map(b => `<tr><td>${esc(b.title)}</td><td><button class="btn alt" data-step="-1" data-id="${b.id}" aria-label="One less copy">−</button> ${b.available} of ${b.total} <button class="btn alt" data-step="1" data-id="${b.id}" aria-label="One more copy">+</button></td>
      <td><button class="btn" data-edit="${b.id}">Edit</button><button class="btn danger" data-delete="${b.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="3">No books found.</td></tr>'}</table></div>`;
  }
};

function render() {
  const page = pages[location.hash.slice(1)] ? location.hash.slice(1) : 'dashboard';
  view.innerHTML = pages[page]();
  document.querySelectorAll('nav a').forEach(a => a.classList.toggle('active', a.hash === '#' + page));
}

function open(html) { modal.innerHTML = html; if (!modal.open) modal.showModal(); }

function details(b) {
  open(`<div class="detail"><img src="${esc(b.cover)}" alt="Book cover"><div><h2>${esc(b.title)}</h2>${status(b)}
    <dl><dt>Author</dt><dd>${esc(b.author)}</dd><dt>ISBN</dt><dd>${esc(b.isbn)}</dd><dt>Category</dt><dd>${b.category}</dd><dt>Year</dt><dd>${b.year}</dd><dt>Copies</dt><dd>${b.available} available, ${b.total-b.available} borrowed</dd></dl>
    <p>${esc(b.description)}</p><button class="btn" data-close>Close</button></div></div>`);
}

function editor(b) {
  const f = (label,name,type='text',extra='') => `<label>${label}<input name="${name}" type="${type}" value="${esc(b?.[name] ?? '')}" ${extra} required></label>`;
  open(`<h2>${b ? 'Edit book' : 'Add book'}</h2><form data-id="${b?.id || 0}">
    ${f('Title','title')}${f('Author','author')}${f('ISBN','isbn','text','pattern="[0-9Xx \\-]{10,17}" title="10 to 17 digits or hyphens"')}
    <label>Category<select name="category">${CATEGORIES.map(c => `<option ${c===b?.category?'selected':''}>${c}</option>`).join('')}</select></label>
    ${f('Publication year','year','number','min="1000" max="2100"')}${f('Total copies','total','number','min="0"')}${f('Available copies','available','number','min="0"')}
    <label class="wide">Description<textarea name="description" rows="3" required>${esc(b?.description ?? '')}</textarea></label>
    <p class="wide"><button class="btn">Save book</button> <button type="button" class="btn alt" data-close>Cancel</button></p></form>`);
}

document.addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  const d = t.dataset, find = id => books.find(b => b.id === +id);
  if (d.view) details(find(d.view));
  else if (d.cat) { category = d.cat; render(); }
  else if (d.edit) editor(find(d.edit));
  else if ('close' in d) modal.close();
  else if (d.delete) {
    if (confirm(`Delete "${find(d.delete).title}"?`)) { books = books.filter(b => b.id !== +d.delete); save(); render(); }
  } else if (d.step) {
    const b = find(d.id); b.available = Math.min(b.total, Math.max(0, b.available + +d.step)); save(); render();
  }
});

document.addEventListener('submit', e => {
  e.preventDefault();
  const form = e.target, data = Object.fromEntries(new FormData(form));
  for (const k in data) data[k] = data[k].trim();
  ['year','total','available'].forEach(k => data[k] = Number(data[k]));
  const invalid = form.elements.available;
  invalid.setCustomValidity(data.available > data.total ? 'Available copies cannot exceed total copies.' : '');
  if (!form.reportValidity()) return;
  const id = +form.dataset.id;
  if (id) Object.assign(books.find(b => b.id === id), data);
  else books.push({ ...data, id: Date.now(), cover: 'assets/images/placeholder.svg' });
  save(); modal.close(); render();
});
document.addEventListener('input', e => { if (e.target.name === 'available' || e.target.name === 'total') e.target.form.elements.available.setCustomValidity(''); });

search.addEventListener('input', () => {
  if (location.hash === '' || location.hash === '#dashboard') { history.replaceState(null, '', '#books'); }
  render();
});
addEventListener('hashchange', () => { modal.close(); render(); });

let installEvent;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; });
addEventListener('appinstalled', () => $('#install').hidden = true);
$('#install').addEventListener('click', async () => {
  if (installEvent) { installEvent.prompt(); await installEvent.userChoice; installEvent = null; }
  else open('<h2>Install this app</h2><p><b>Chrome or Edge:</b> use the install icon in the address bar, or the menu, then “Install app”.</p><p><b>Android:</b> menu, then “Add to Home screen”.</p><p><b>iPhone or iPad:</b> Share, then “Add to Home Screen”.</p><p>If it is already installed, open it from your apps.</p><button class="btn" data-close>Close</button>');
});

const network = () => $('#offline').hidden = navigator.onLine;
addEventListener('online', network); addEventListener('offline', network);
network(); render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('service-worker.js').catch(err => console.error('Service worker failed:', err));
