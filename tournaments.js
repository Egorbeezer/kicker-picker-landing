const ARCHIVE_ENDPOINT = 'https://textdb.dev/api/data/kp_tournaments_archive_v1';

/**
 * Дополнительные турниры, добавленные вручную (объединяются с автоматическим архивом).
 */
const MANUAL_TOURNAMENTS = [];

let allTournaments = [...MANUAL_TOURNAMENTS];
let isLoading = true;

const searchEl = document.getElementById('archive-search');
const cityEl = document.getElementById('archive-city');
const venueEl = document.getElementById('archive-venue');
const listEl = document.getElementById('archive-list');

function formatDateRu(isoDate) {
  if (!isoDate) return '';
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
}

function uniqueSorted(values) {
  return Array.from(new Set(values.filter(Boolean))).sort((a, b) => a.localeCompare(b, 'ru'));
}

function populateFilters() {
  if (!cityEl || !venueEl) return;

  const prevCity = cityEl.value;
  const cities = uniqueSorted(allTournaments.map((t) => t.city));
  cityEl.innerHTML = '<option value="">Все города</option>';
  cities.forEach((city) => {
    const opt = document.createElement('option');
    opt.value = city;
    opt.textContent = city;
    cityEl.appendChild(opt);
  });

  if (cities.includes(prevCity)) {
    cityEl.value = prevCity;
  }

  updateVenueOptions();
}

function updateVenueOptions() {
  if (!cityEl || !venueEl) return;
  const selectedCity = cityEl.value;
  const prevVenue = venueEl.value;

  const venues = uniqueSorted(
    allTournaments.filter((t) => !selectedCity || t.city === selectedCity).map((t) => t.venue)
  );

  venueEl.innerHTML = '<option value="">Все площадки</option>';
  venues.forEach((venue) => {
    const opt = document.createElement('option');
    opt.value = venue;
    opt.textContent = venue;
    venueEl.appendChild(opt);
  });

  if (venues.includes(prevVenue)) {
    venueEl.value = prevVenue;
  }
}

function renderEmpty(title, message) {
  if (!listEl) return;
  listEl.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'archive-empty';

  const h2 = document.createElement('h2');
  h2.textContent = title;
  wrap.appendChild(h2);

  const p = document.createElement('p');
  p.textContent = message;
  wrap.appendChild(p);

  const link = document.createElement('a');
  link.href = 'https://t.me/kickerpickerbot';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'btn btn-primary';
  link.textContent = 'Открыть @kickerpickerbot';
  wrap.appendChild(link);

  listEl.appendChild(wrap);
}

function renderList() {
  if (!listEl) return;

  if (isLoading) {
    listEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'archive-empty';
    const p = document.createElement('p');
    p.style.marginBottom = '0';
    p.textContent = 'Загружаем список прошедших турниров...';
    box.appendChild(p);
    listEl.appendChild(box);
    return;
  }

  if (allTournaments.length === 0) {
    renderEmpty(
      'Пока нет завершённых турниров',
      'Как только организатор завершит турнир с включённой Live-трансляцией, ссылка автоматически появится здесь.'
    );
    return;
  }

  const query = (searchEl?.value || '').trim().toLowerCase();
  const cityFilter = cityEl?.value || '';
  const venueFilter = venueEl?.value || '';

  const filtered = allTournaments.filter((item) => {
    if (cityFilter && item.city !== cityFilter) return false;
    if (venueFilter && item.venue !== venueFilter) return false;
    if (query) {
      const hay = `${item.title} ${item.venue} ${item.city} ${item.format}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    renderEmpty(
      'Ничего не найдено',
      'По выбранным фильтрам турниров не нашлось. Попробуйте сбросить город или поиск.'
    );
    return;
  }

  const byCity = new Map();
  for (const item of filtered) {
    const city = item.city || 'Без города';
    const venue = item.venue || 'Без площадки';
    if (!byCity.has(city)) byCity.set(city, new Map());
    const byVenue = byCity.get(city);
    if (!byVenue.has(venue)) byVenue.set(venue, []);
    byVenue.get(venue).push(item);
  }

  listEl.innerHTML = '';

  for (const [city, venuesMap] of byCity.entries()) {
    const citySection = document.createElement('section');
    citySection.className = 'city-group';

    const cityTitle = document.createElement('h2');
    cityTitle.className = 'city-title';
    cityTitle.textContent = city;
    citySection.appendChild(cityTitle);

    for (const [venue, items] of venuesMap.entries()) {
      const venueBlock = document.createElement('div');
      venueBlock.className = 'venue-group';

      const venueHead = document.createElement('div');
      venueHead.className = 'venue-head';
      const venueName = document.createElement('h3');
      venueName.textContent = venue;
      venueHead.appendChild(venueName);

      const address = items.find((i) => i.address)?.address;
      if (address) {
        const addrEl = document.createElement('span');
        addrEl.className = 'venue-address';
        addrEl.textContent = address;
        venueHead.appendChild(addrEl);
      }

      venueBlock.appendChild(venueHead);

      const grid = document.createElement('div');
      grid.className = 'cards-grid cards-2';

      items
        .slice()
        .sort((a, b) => (Number(b.finishedAt) || 0) - (Number(a.finishedAt) || 0))
        .forEach((t) => {
          const card = document.createElement('article');
          card.className = 'card archive-card';

          const body = document.createElement('div');
          body.className = 'archive-card-body';

          const metaEl = document.createElement('div');
          metaEl.className = 'archive-meta';
          metaEl.textContent = [
            formatDateRu(t.date),
            t.format,
            t.playersCount ? `${t.playersCount} участн.` : '',
          ]
            .filter(Boolean)
            .join(' · ');

          const titleEl = document.createElement('h3');
          titleEl.textContent = t.title || 'Турнир';

          body.appendChild(metaEl);
          body.appendChild(titleEl);

          const btn = document.createElement('a');
          btn.href = t.liveUrl;
          btn.target = '_blank';
          btn.rel = 'noopener noreferrer';
          btn.className = 'btn btn-secondary btn-sm';
          btn.textContent = 'Открыть Live';

          card.appendChild(body);
          card.appendChild(btn);
          grid.appendChild(card);
        });

      venueBlock.appendChild(grid);
      citySection.appendChild(venueBlock);
    }

    listEl.appendChild(citySection);
  }
}

async function loadArchive() {
  renderList();
  try {
    const res = await fetch(ARCHIVE_ENDPOINT, { cache: 'no-store' });
    if (res.ok) {
      const text = await res.text();
      if (text && text.trim()) {
        const parsed = JSON.parse(text);
        const remote = Array.isArray(parsed?.tournaments) ? parsed.tournaments : [];
        const seen = new Set();
        const merged = [];
        for (const item of [...remote, ...MANUAL_TOURNAMENTS]) {
          if (!item || !item.liveUrl || seen.has(item.liveUrl)) continue;
          seen.add(item.liveUrl);
          merged.push(item);
        }
        allTournaments = merged;
      }
    }
  } catch (err) {
    console.warn('Archive load failed:', err);
  } finally {
    isLoading = false;
    populateFilters();
    renderList();
  }
}

loadArchive();

if (cityEl) {
  cityEl.addEventListener('change', () => {
    updateVenueOptions();
    renderList();
  });
}

if (venueEl) {
  venueEl.addEventListener('change', renderList);
}

if (searchEl) {
  searchEl.addEventListener('input', renderList);
}
