/**
 * Список завершённых турниров для страницы tournaments.html.
 * Формат записи:
 * {
 *   title: 'Пятничный Monster DYP',
 *   date: '2026-12-04',
 *   city: 'Москва',
 *   venue: 'Бар "Летучая мышь"',
 *   address: 'м. Красные ворота',
 *   format: 'Monster DYP',
 *   playersCount: 16,
 *   liveUrl: 'https://live.djbeezer.su/?live=...'
 * }
 */
const TOURNAMENTS = [];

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

  const cities = uniqueSorted(TOURNAMENTS.map((t) => t.city));
  cities.forEach((city) => {
    const opt = document.createElement('option');
    opt.value = city;
    opt.textContent = city;
    cityEl.appendChild(opt);
  });

  updateVenueOptions();
}

function updateVenueOptions() {
  if (!cityEl || !venueEl) return;
  const selectedCity = cityEl.value;
  const prevVenue = venueEl.value;

  const venues = uniqueSorted(
    TOURNAMENTS.filter((t) => !selectedCity || t.city === selectedCity).map((t) => t.venue)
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

function renderEmpty(message) {
  if (!listEl) return;
  listEl.innerHTML = `
    <div class="archive-empty">
      <h2>Пока нет добавленных турниров</h2>
      <p>${message}</p>
      <a href="https://t.me/kickerpickerbot" target="_blank" rel="noopener noreferrer" class="btn btn-primary">
        Открыть @kickerpickerbot
      </a>
    </div>
  `;
}

function renderList() {
  if (!listEl) return;

  if (TOURNAMENTS.length === 0) {
    renderEmpty(
      'Здесь появятся Live-ссылки на завершённые турниры с делением по городам и площадкам.'
    );
    return;
  }

  const query = (searchEl?.value || '').trim().toLowerCase();
  const cityFilter = cityEl?.value || '';
  const venueFilter = venueEl?.value || '';

  const filtered = TOURNAMENTS.filter((item) => {
    if (cityFilter && item.city !== cityFilter) return false;
    if (venueFilter && item.venue !== venueFilter) return false;
    if (query) {
      const hay = `${item.title} ${item.venue} ${item.city} ${item.format}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  if (filtered.length === 0) {
    renderEmpty('По выбранным фильтрам турниров не нашлось. Попробуйте сбросить город или поиск.');
    return;
  }

  const byCity = new Map();
  for (const item of filtered) {
    const city = item.city || 'Другой город';
    const venue = item.venue || 'Площадка не указана';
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
        .sort((a, b) => String(b.date).localeCompare(String(a.date)))
        .forEach((t) => {
          const card = document.createElement('article');
          card.className = 'card archive-card';

          const meta = [formatDateRu(t.date), t.format, t.playersCount ? `${t.playersCount} участн.` : '']
            .filter(Boolean)
            .join(' · ');

          card.innerHTML = `
            <div class="archive-card-body">
              <div class="archive-meta">${meta}</div>
              <h3>${t.title}</h3>
            </div>
            <a
              href="${t.liveUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-secondary btn-sm"
            >
              Открыть Live
            </a>
          `;
          grid.appendChild(card);
        });

      venueBlock.appendChild(grid);
      citySection.appendChild(venueBlock);
    }

    listEl.appendChild(citySection);
  }
}

populateFilters();
renderList();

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
