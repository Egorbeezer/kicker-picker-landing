const ARCHIVE_ENDPOINT = 'https://textdb.dev/api/data/kp_tournaments_archive_v1';
const MANUAL_TOURNAMENTS = [];

let allTournaments = [...MANUAL_TOURNAMENTS];
let isLoading = true;
let selectedCity = '';
let selectedVenue = '';
let selectedSort = 'newest';

const searchEl = document.getElementById('archive-search');
const searchClearEl = document.getElementById('archive-search-clear');
const facetsEl = document.getElementById('archive-facets');
const cityChipsEl = document.getElementById('archive-city-chips');
const venueRowEl = document.getElementById('archive-venue-row');
const venueChipsEl = document.getElementById('archive-venue-chips');
const statusBarEl = document.getElementById('archive-status-bar');
const countEl = document.getElementById('archive-count');
const resetEl = document.getElementById('archive-reset');
const sortBtns = document.querySelectorAll('.sort-btn');
const listEl = document.getElementById('archive-list');

const DEFAULT_UTC_OFFSET_MIN = 180;
const RU_MONTHS_SHORT = ['янв.', 'февр.', 'мар.', 'апр.', 'мая', 'июн.', 'июл.', 'авг.', 'сент.', 'окт.', 'нояб.', 'дек.'];

function shiftToOffset(ms, offsetMin) {
  const off = Number.isFinite(Number(offsetMin)) ? Number(offsetMin) : DEFAULT_UTC_OFFSET_MIN;
  return new Date(Number(ms) + off * 60000);
}

function formatDateRu(isoDate) {
  if (!isoDate) return '';
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate).trim());
  if (m) {
    return `${Number(m[3])} ${RU_MONTHS_SHORT[Number(m[2]) - 1] || m[2]} ${m[1]} г.`;
  }
  const dt = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return isoDate;
  return dt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short', year: 'numeric' });
}

function formatTournamentDate(item) {
  const ms = Number(item.scheduledAt);
  if (ms) {
    const dt = shiftToOffset(ms, item.tzOffsetMin);
    const d = `${dt.getUTCDate()} ${RU_MONTHS_SHORT[dt.getUTCMonth()]} ${dt.getUTCFullYear()} г.`;
    const hh = String(dt.getUTCHours()).padStart(2, '0');
    const mm = String(dt.getUTCMinutes()).padStart(2, '0');
    return `${d}, ${hh}:${mm}`;
  }
  return formatDateRu(item.date);
}

function classifyTournament(item) {
  if (!item.status || item.status === 'FINISHED') return 'finished';
  const ms = Number(item.scheduledAt);
  if (item.status === 'REGISTRATION' && ms) {
    const off = Number.isFinite(Number(item.tzOffsetMin)) ? Number(item.tzOffsetMin) : DEFAULT_UTC_OFFSET_MIN;
    const itemDay = Math.floor((ms + off * 60000) / 86400000);
    const today = Math.floor((Date.now() + off * 60000) / 86400000);
    if (itemDay > today) return 'upcoming';
  }
  return 'live';
}

function pluralTournaments(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return `${n} турнир`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${n} турнира`;
  return `${n} турниров`;
}

function countBy(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!key) continue;
    map.set(key, (map.get(key) || 0) + 1);
  }
  return Array.from(map.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return a[0].localeCompare(b[0], 'ru');
  });
}

function createChip({ label, count, active, onClick }) {
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = `filter-chip${active ? ' is-active' : ''}`;
  btn.setAttribute('aria-pressed', String(active));

  const labelSpan = document.createElement('span');
  labelSpan.textContent = label;
  btn.appendChild(labelSpan);

  if (typeof count === 'number') {
    const countSpan = document.createElement('span');
    countSpan.className = 'chip-count';
    countSpan.textContent = String(count);
    btn.appendChild(countSpan);
  }

  btn.addEventListener('click', onClick);
  return btn;
}

function renderFacets() {
  if (!facetsEl || !cityChipsEl || !venueRowEl || !venueChipsEl) return;

  if (allTournaments.length === 0) {
    facetsEl.hidden = true;
    return;
  }

  facetsEl.hidden = false;
  cityChipsEl.innerHTML = '';

  const cityEntries = countBy(allTournaments, (t) => t.city);
  cityChipsEl.appendChild(
    createChip({
      label: 'Все города',
      count: allTournaments.length,
      active: selectedCity === '',
      onClick: () => {
        selectedCity = '';
        selectedVenue = '';
        renderAll();
      },
    })
  );

  for (const [city, count] of cityEntries) {
    cityChipsEl.appendChild(
      createChip({
        label: city,
        count,
        active: selectedCity === city,
        onClick: () => {
          selectedCity = selectedCity === city ? '' : city;
          selectedVenue = '';
          renderAll();
        },
      })
    );
  }

  const cityScoped = selectedCity
    ? allTournaments.filter((t) => t.city === selectedCity)
    : allTournaments;
  const venueEntries = countBy(cityScoped, (t) => t.venue);

  if (venueEntries.length <= 1) {
    venueRowEl.hidden = true;
    venueChipsEl.innerHTML = '';
    return;
  }

  venueRowEl.hidden = false;
  venueChipsEl.innerHTML = '';

  venueChipsEl.appendChild(
    createChip({
      label: 'Все площадки',
      count: cityScoped.length,
      active: selectedVenue === '',
      onClick: () => {
        selectedVenue = '';
        renderAll();
      },
    })
  );

  for (const [venue, count] of venueEntries) {
    venueChipsEl.appendChild(
      createChip({
        label: venue,
        count,
        active: selectedVenue === venue,
        onClick: () => {
          selectedVenue = selectedVenue === venue ? '' : venue;
          renderAll();
        },
      })
    );
  }
}

function getFiltered() {
  const query = (searchEl?.value || '').trim().toLowerCase();
  return allTournaments
    .filter((item) => {
      if (selectedCity && item.city !== selectedCity) return false;
      if (selectedVenue && item.venue !== selectedVenue) return false;
      if (query) {
        const hay = `${item.title} ${item.venue} ${item.city} ${item.format} ${item.address || ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    })
    .slice()
    .sort((a, b) => {
      if (selectedSort === 'players') {
        const diff = (Number(b.playersCount) || 0) - (Number(a.playersCount) || 0);
        if (diff !== 0) return diff;
      }
      return (Number(b.finishedAt) || 0) - (Number(a.finishedAt) || 0);
    });
}

function renderStatusBar(filteredCount) {
  if (!statusBarEl || !countEl || !resetEl) return;

  const hasFilters = Boolean(selectedCity || selectedVenue || (searchEl?.value || '').trim());
  if (allTournaments.length === 0 || isLoading) {
    statusBarEl.hidden = true;
    return;
  }

  statusBarEl.hidden = false;
  countEl.textContent = `Найдено: ${pluralTournaments(filteredCount)}`;
  resetEl.hidden = !hasFilters;
}

function renderSkeleton() {
  if (!listEl) return;
  listEl.innerHTML = '';
  const grid = document.createElement('div');
  grid.className = 'cards-grid cards-2';
  for (let i = 0; i < 4; i++) {
    const sk = document.createElement('div');
    sk.className = 'card skeleton-card';
    sk.setAttribute('aria-hidden', 'true');
    sk.innerHTML = `
      <div class="skeleton-line skeleton-sm"></div>
      <div class="skeleton-line skeleton-lg"></div>
      <div class="skeleton-line skeleton-md"></div>
    `;
    grid.appendChild(sk);
  }
  listEl.appendChild(grid);
}

function renderEmpty(title, message, showReset = false) {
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

  const actions = document.createElement('div');
  actions.className = 'archive-empty-actions';

  if (showReset) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-secondary';
    btn.textContent = 'Сбросить фильтры';
    btn.addEventListener('click', resetFilters);
    actions.appendChild(btn);
  }

  const link = document.createElement('a');
  link.href = 'https://t.me/kickerpickerbot';
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.className = 'btn btn-primary';
  link.textContent = 'Открыть @kickerpickerbot';
  actions.appendChild(link);

  wrap.appendChild(actions);
  listEl.appendChild(wrap);
}

function renderList() {
  if (!listEl) return;

  if (isLoading) {
    renderSkeleton();
    renderStatusBar(0);
    return;
  }

  if (allTournaments.length === 0) {
    renderStatusBar(0);
    renderEmpty(
      'Пока нет турниров',
      'Как только организатор создаст турнир с включённой Live-трансляцией, он автоматически появится здесь.'
    );
    return;
  }

  const filtered = getFiltered();
  renderStatusBar(filtered.length);

  if (filtered.length === 0) {
    renderEmpty(
      'Ничего не найдено',
      'По выбранным фильтрам турниров не нашлось. Попробуйте сбросить город, площадку или поиск.',
      true
    );
    return;
  }

  const rank = { live: 0, upcoming: 1, finished: 2 };
  const sorted = filtered.slice().sort((x, y) => {
    const kx = classifyTournament(x);
    const ky = classifyTournament(y);
    if (kx !== ky) return rank[kx] - rank[ky];
    if (kx === 'upcoming') return (Number(x.scheduledAt) || 0) - (Number(y.scheduledAt) || 0);
    return 0;
  });
  listEl.innerHTML = '';
  renderCityGroups(sorted, listEl);
}

function renderCityGroups(filtered, container) {
  const byCity = new Map();
  for (const item of filtered) {
    const city = item.city || 'Без города';
    const venue = item.venue || 'Без площадки';
    if (!byCity.has(city)) byCity.set(city, new Map());
    const byVenue = byCity.get(city);
    if (!byVenue.has(venue)) byVenue.set(venue, []);
    byVenue.get(venue).push(item);
  }

  for (const [city, venuesMap] of byCity.entries()) {
    const citySection = document.createElement('section');
    citySection.className = 'city-group';

    const cityHead = document.createElement('div');
    cityHead.className = 'city-head';

    const cityTitle = document.createElement('h2');
    cityTitle.className = 'city-title';
    cityTitle.textContent = city;
    cityHead.appendChild(cityTitle);

    let totalInCity = 0;
    for (const arr of venuesMap.values()) totalInCity += arr.length;
    const cityCounter = document.createElement('span');
    cityCounter.className = 'city-counter';
    cityCounter.textContent = pluralTournaments(totalInCity);
    cityHead.appendChild(cityCounter);

    citySection.appendChild(cityHead);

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

      items.forEach((t) => {
        const card = document.createElement('article');
        card.className = 'card archive-card';

        const topRow = document.createElement('div');
        topRow.className = 'archive-card-top';

        const formatChip = document.createElement('span');
        formatChip.className = 'archive-format-chip';
        formatChip.textContent = t.format || 'Monster DYP';
        topRow.appendChild(formatChip);

        const dateEl = document.createElement('span');
        dateEl.className = 'archive-date';
        dateEl.textContent = formatTournamentDate(t);
        const kind = classifyTournament(t);
        {
          const badge = document.createElement('span');
          badge.className = `archive-status-chip is-${kind}`;
          badge.textContent = kind === 'live' ? 'Идёт сейчас' : kind === 'upcoming' ? 'Скоро' : 'Завершён';
          topRow.appendChild(badge);
        }
        topRow.appendChild(dateEl);

        const titleEl = document.createElement('h3');
        titleEl.className = 'archive-title';
        titleEl.textContent = t.title || 'Турнир';

        const bottomRow = document.createElement('div');
        bottomRow.className = 'archive-card-bottom';

        const playersEl = document.createElement('span');
        playersEl.className = 'archive-players';
        playersEl.textContent = t.playersCount ? `${t.playersCount} участн.` : kind === 'finished' ? 'Итоги' : 'Регистрация';
        bottomRow.appendChild(playersEl);

        const btn = document.createElement('a');
        btn.href = t.liveUrl;
        btn.target = '_blank';
        btn.rel = 'noopener noreferrer';
        btn.className = 'btn btn-secondary btn-sm';
        btn.textContent = 'Открыть Live ↗';
        const actions = document.createElement('div');
        actions.className = 'archive-actions';
        if (kind !== 'finished' && t.status !== 'PLAYOFF' && t.id) {
          const joinBtn = document.createElement('a');
          joinBtn.href = `https://t.me/kickerpickerbot?start=${encodeURIComponent(t.id)}`;
          joinBtn.target = '_blank';
          joinBtn.rel = 'noopener noreferrer';
          joinBtn.className = 'btn btn-primary btn-sm';
          joinBtn.textContent = 'Присоединиться';
          actions.appendChild(joinBtn);
        }
        actions.appendChild(btn);
        bottomRow.appendChild(actions);

        card.appendChild(topRow);
        card.appendChild(titleEl);
        card.appendChild(bottomRow);
        grid.appendChild(card);
      });

      venueBlock.appendChild(grid);
      citySection.appendChild(venueBlock);
    }

    container.appendChild(citySection);
  }
}

function renderAll() {
  renderFacets();
  renderList();
  if (searchClearEl) {
    searchClearEl.hidden = !(searchEl?.value || '').length;
  }
}

function resetFilters() {
  selectedCity = '';
  selectedVenue = '';
  if (searchEl) searchEl.value = '';
  renderAll();
}

const LIVE_ORIGIN = 'https://live.xn--e1aahbhbc2bie.xn--p1ai';

function normalizeLiveUrl(url) {
  if (!url) return '';
  return String(url).replace(/^https?:\/\/live\.djbeezer\.su(?=\/|$)/i, LIVE_ORIGIN);
}

async function loadArchive() {
  renderAll();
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
          if (!item || !item.liveUrl) continue;
          const liveUrl = normalizeLiveUrl(item.liveUrl);
          if (seen.has(liveUrl)) continue;
          seen.add(liveUrl);
          merged.push({ ...item, liveUrl });
        }
        allTournaments = merged;
      }
    }
  } catch (err) {
    console.warn('Archive load failed:', err);
  } finally {
    isLoading = false;
    renderAll();
  }
}

loadArchive();

if (searchEl) {
  searchEl.addEventListener('input', renderAll);
}

if (searchClearEl) {
  searchClearEl.addEventListener('click', () => {
    if (searchEl) {
      searchEl.value = '';
      searchEl.focus();
    }
    renderAll();
  });
}

if (resetEl) {
  resetEl.addEventListener('click', resetFilters);
}

sortBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.sort;
    if (!mode) return;
    selectedSort = mode;
    sortBtns.forEach((b) => {
      const active = b === btn;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', String(active));
    });
    renderList();
  });
});

document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    document.activeElement !== searchEl &&
    !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName || '')
  ) {
    e.preventDefault();
    searchEl?.focus();
  }
});
