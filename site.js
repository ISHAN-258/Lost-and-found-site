// Shared by all four pages. There is no server: reports are kept in this browser (localStorage) and shown next to the samples.
const photo = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=400&q=80`;
const SAMPLES = [
  { name: 'Hostel Keys', location: 'Cafeteria', status: 'Claimed', date: '2026-03-12', image: photo('1584622650111-993a426fbf0a') },
  { name: 'Sony Wireless Headphones', location: 'Cafeteria', status: 'With Admin', date: '2026-03-12', image: photo('1618366712010-f4ae9c647dcb') },
  { name: 'iPhone 13 (Blue)', location: 'Auditorium A1', status: 'Lost', date: '2026-03-11', image: photo('1511707171634-5f897ff02aa9') },
  { name: 'Dell Backpack', location: 'Library Reading Room', status: 'Found', date: '2026-03-10', image: photo('1553062407-98eeb64c6a62') },
  { name: 'Black Leather Wallet', location: 'Central Library', status: 'Lost', date: '2026-03-10', image: photo('1627123424574-724758594e93') },
  { name: 'Silver Flask/Water Bottle', location: 'Main Ground', status: 'Found', date: '2026-03-09', image: photo('1602143407151-7111542de6e8') },
  { name: 'Car Keys with Honda Keychain', location: 'Parking Lot B', status: 'Lost', date: '2026-03-08', image: photo('1564564208-410c59828e6c') },
  { name: 'Casio Wrist Watch', location: 'Computer Lab 3', status: 'Claimed', date: '2026-03-05', image: photo('1524805444758-089113d48a6d') },
];
const BADGE = { Lost: 'bg-danger', Found: 'bg-success', 'With Admin': 'bg-info text-dark', Claimed: 'bg-secondary' };
const KEY = 'lostfound_reports';

const mine = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
const store = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch { return false; } };
const byId = (id) => document.getElementById(id);

/** An element with text set as text, never as HTML: what people type cannot run as code. */
function el(tag, className, ...children) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  e.append(...children);
  return e;
}
const icon = (name) => el('i', `bi ${name}`);
const niceDate = (d) => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });

function card(item, i) {
  const col = el('div', 'col-md-4 col-sm-6 fade-in-up');
  col.style.animationDelay = `${Math.min(i, 8) * 0.1}s`;
  let picture;
  if (item.image) {
    picture = el('img', 'card-img-top');
    Object.assign(picture, { src: item.image, alt: item.name, loading: 'lazy' });
  } else picture = el('div', 'card-img-top bg-light d-flex align-items-center justify-content-center text-muted', 'No photo');
  const meta = el('div', 'text-muted small mb-3',
    el('div', 'mb-1', icon('bi-geo-alt-fill text-danger'), ' ' + item.location),
    el('div', '', icon('bi-calendar-event text-primary'), ' ' + niceDate(item.date)));
  if (item.description) meta.append(el('div', 'mt-1', item.description));
  let action;
  if (item.id) {
    action = el('button', 'btn btn-outline-danger w-100', 'Remove my report');
    action.type = 'button';
    action.onclick = () => { store(mine().filter((x) => x.id !== item.id)); draw(); };
  } else {
    action = el('a', 'btn btn-outline-dark w-100', icon('bi-info-circle'), ' Enquire');
    action.href = 'enquiry.html';
  }
  col.append(el('div', 'card item-card shadow-sm h-100', picture,
    el('div', 'card-body d-flex flex-column',
      el('div', 'd-flex justify-content-between align-items-start gap-2 mb-2',
        el('h5', 'card-title fw-bold mb-0 text-break', item.name), el('span', `badge ${BADGE[item.status]} fs-6`, item.status)),
      meta, el('div', 'mt-auto', action))));
  return col;
}

function draw() {
  const all = [...mine(), ...SAMPLES];
  if (byId('items')) byId('items').replaceChildren(...all.slice(0, 3).map(card));
  if (!byId('itemsContainer')) return;
  const q = byId('searchInput').value.trim().toLowerCase(), status = byId('statusFilter').value;
  const list = all.filter((x) => (x.name + ' ' + x.location).toLowerCase().includes(q) && (status === 'All' || x.status === status));
  byId('itemsContainer').replaceChildren(...list.map(card));
  byId('emptyStateMsg').style.display = list.length ? 'none' : 'block';
}
function clearFilters() { byId('searchInput').value = ''; byId('statusFilter').value = 'All'; draw(); }

/** The photo as a small JPEG, so that several fit in the browser's storage. */
async function smallPhoto(file) {
  if (!file) return '';
  const img = await createImageBitmap(file), k = Math.min(1, 480 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c.toDataURL('image/jpeg', 0.75);
}

function say(kind, title, text, link) {
  const box = el('div', `alert alert-${kind} shadow-sm`, el('strong', '', title), ' ' + text);
  box.setAttribute('role', kind === 'success' ? 'status' : 'alert');
  if (link) { const a = el('a', 'alert-link ms-1', 'Open the gallery'); a.href = 'gallery.html'; box.append(a); }
  byId('alertContainer').replaceChildren(box);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
function onValid(form, done) {
  if (!form) return;
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.checkValidity()) return form.classList.add('was-validated');
    const button = form.querySelector('[type=submit]');
    button.disabled = true;
    if (await done()) { form.reset(); form.classList.remove('was-validated'); }
    button.disabled = false;
  });
}

onValid(byId('lostForm'), async () => {
  let image = '';
  try { image = await smallPhoto(byId('itemImage').files[0]); }
  catch { say('danger', 'This photo could not be read.', 'Choose a JPG, PNG or WebP photo, or save without one.'); return false; }
  const item = {
    id: String(Date.now()), name: byId('itemName').value.trim(), category: byId('itemCategory').value, location: byId('locationLost').value.trim(),
    date: byId('dateLost').value, description: byId('description').value.trim(), status: document.querySelector('[name=status]:checked').value, image,
  };
  if (!store([item, ...mine()])) { say('danger', 'Not saved.', "This browser's storage is full or turned off. Try without a photo."); return false; }
  say('success', 'Saved in this browser.', 'Nobody else can see it, because this demo has no server.', true);
  return true;
});
onValid(byId('enquiryForm'), () => { say('info', 'The form works, but nothing was sent.', 'This is a demo without a server.'); return true; });

if (byId('dateLost')) byId('dateLost').max = new Date().toLocaleDateString('en-CA');
if (byId('searchInput')) { byId('searchInput').addEventListener('input', draw); byId('statusFilter').addEventListener('change', draw); }
draw();
