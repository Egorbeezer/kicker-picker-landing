const FORMATS = {
  monster: {
    title: 'Monster DYP',
    badge: 'Пары 2×2 · корзины',
    desc: 'Перед каждой новой игрой все меняются напарниками. Программа следит, чтобы вы как можно реже играли с одним и тем же партнёром и против одних и тех же соперников.',
    example:
      'В 1-й игре Ваня играет с Петей, во 2-й с Машей, в 3-й с Олей. Очки идут в личный зачёт каждого игрока.',
    best:
      'Для дружных тусовок и вечерних встреч в баре, где важно пообщаться и выяснить самого универсального игрока.',
  },
  whist: {
    title: 'Whist',
    badge: 'Пары 2×2 · строгий анти-повтор',
    desc: 'Тот же Monster DYP со сменой напарников каждый раунд, но с ещё более жёстким правилом: алгоритм в первую очередь избегает любых повторов напарников и соперников, пока есть несыгранный вариант.',
    example:
      'На 8 игроках за 3 раунда вы поиграете в паре с разными людьми и ни разу не повторитесь.',
    best:
      'Когда за столами 8, 12 или 16 человек и хочется сыграть максимально чистую ротацию без повторов.',
  },
  classic: {
    title: 'Classic DYP',
    badge: 'Пары 2×2 · постоянные команды',
    desc: 'Компьютер один раз перед стартом случайно сводит игроков по двое. Получившиеся команды уже не меняются до конца отборочных раундов.',
    example:
      'Жребий свёл Ваню и Петю перед 1-й игрой: всю квалификацию они защищают одни ворота вдвоём.',
    best:
      'Когда хочется найти одного напарника, сыграться за вечер и выступить одной командой.',
  },
  swiss: {
    title: 'Швейцарка (Swiss)',
    badge: '1×1 или 2×2 · без вылета',
    desc: 'Никто не вылетает после поражения. После каждого раунда таблица смотрит на очки: победители встречаются с победителями, а те, кто пока уступил, с равными себе по таблице.',
    example:
      'У Коли и Димы по 2 победы: в 3-м туре они обязательно встретятся за одним столом.',
    best:
      'Для честных турниров, где каждый матч напряжённый и напрямую решает место в таблице.',
  },
  round_robin: {
    title: 'Круговой (Round Robin)',
    badge: '1×1 или 2×2 · 1 или 2 круга',
    desc: 'Программа заранее составляет календарь так, чтобы каждый игрок или команда встретились с каждым соперником ровно один или два раза.',
    example:
      'Если участвуют 6 игроков в 1 круг, каждый сыграет ровно 5 матчей и проверит себя против всех.',
    best:
      'Когда участников немного и хочется выяснить сильнейшего без случайностей жребия.',
  },
  last_one_standing: {
    title: 'Last One Standing',
    badge: 'На жизни · выбывание',
    desc: 'На старте у каждого игрока есть заданное число сердечек. Проиграл матч: потерял жизнь. Когда жизни закончились, игрок выбывает, а последний оставшийся становится чемпионом.',
    example:
      'У всех по 3 жизни. Когда в игре останутся двое, они сойдутся в решающем матче за титул.',
    best:
      'Очень азартный формат со зрителями, где цена каждой ошибки растёт с каждым туром.',
  },
  elimination: {
    title: 'Сразу Плей-офф',
    badge: 'От Top-4 до Top-32 · 1 игра или Bo3',
    desc: 'Никаких долгих отборочных раундов. Собрали участников, при желании поправили посев вручную и сразу запустили олимпийскую сетку на вылет.',
    example:
      'Добавили 8 или 16 игроков, нажали старт: сразу четвертьфиналы и путь до финала с матчем за 3-е место.',
    best:
      'Быстрый кубок на вылет, когда времени мало или пары уже определены заранее.',
  },
};

const tabs = document.querySelectorAll('.format-tab');
const titleEl = document.getElementById('format-title');
const badgeEl = document.getElementById('format-badge');
const descEl = document.getElementById('format-desc');
const exampleEl = document.getElementById('format-example');
const bestEl = document.getElementById('format-best');

function selectFormat(key) {
  const data = FORMATS[key];
  if (!data) return;

  tabs.forEach((tab) => {
    const isActive = tab.dataset.format === key;
    tab.classList.toggle('is-active', isActive);
    tab.setAttribute('aria-selected', String(isActive));
  });

  if (titleEl) titleEl.textContent = data.title;
  if (badgeEl) badgeEl.textContent = data.badge;
  if (descEl) descEl.textContent = data.desc;
  if (exampleEl) exampleEl.textContent = data.example;
  if (bestEl) bestEl.textContent = data.best;
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.format;
    if (key) selectFormat(key);
  });
});

const heroStage = document.getElementById('hero-stage');
const heroImage = document.getElementById('hero-image');
const heroThumbs = document.querySelectorAll('.hero-thumb');

heroThumbs.forEach((thumb) => {
  thumb.addEventListener('click', () => {
    const src = thumb.dataset.src;
    const alt = thumb.dataset.alt || '';
    const fit = thumb.dataset.fit || 'cover';
    if (!src || !heroImage) return;

    heroImage.setAttribute('src', src);
    heroImage.setAttribute('alt', alt);
    if (heroStage) {
      heroStage.classList.toggle('is-contain', fit === 'contain');
    }

    heroThumbs.forEach((btn) => {
      btn.classList.toggle('is-active', btn === thumb);
    });
  });
});
