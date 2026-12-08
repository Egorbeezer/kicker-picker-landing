const FORMATS = {
  monster: {
    title: 'Monster DYP',
    badge: 'Пары (2×2) · баланс по рангу и позиции',
    desc: 'Перед каждой новой игрой все меняются напарниками. Программа следит, чтобы вы как можно реже играли с одним и тем же партнёром и против одних и тех же соперников.',
    example:
      'В 1-й игре Ваня играет с Петей, во 2-й — с Машей, в 3-й — с Олей. Очки идут в личный зачёт каждого игрока.',
    best:
      'Для дружных тусовок и вечерних встреч в баре, где побеждает самый универсальный игрок.',
  },
  whist: {
    title: 'Whist',
    badge: 'Пары (2×2) · строгий DYP',
    desc: 'Тот же Monster DYP со сменой напарников каждый раунд, но с ещё более жёстким правилом: алгоритм в первую очередь избегает любых повторов напарников и соперников, пока есть несыгранный вариант.',
    example:
      'При 8 игроках за 3 раунда вы сыграете в паре с разными людьми и ни разу не повторитесь.',
    best:
      'Когда за столами 8, 12 или 16 человек и хочется сыграть идеальную ротацию без повторов.',
  },
  classic: {
    title: 'Classic DYP',
    badge: 'Пары (2×2) · постоянные пары',
    desc: 'Компьютер один раз перед стартом случайно соединяет игроков по двое. Получившиеся команды уже не меняются до конца отбора.',
    example:
      'Жребий свёл Ваню и Петю перед 1-й игрой: всю квалификацию они защищают одни ворота вдвоём.',
    best:
      'Когда хочется найти одного напарника, сыграться за вечер и стать командой мечты.',
  },
  swiss: {
    title: 'Швейцарка (Swiss)',
    badge: '1×1 или 2×2 · без вылета',
    desc: 'Никто не вылетает после поражения. После каждого раунда таблица смотрит, кто сколько побед набрал: победители играют с победителями, а те, кто пока уступил, — с равными по очкам.',
    example:
      'У Коли и Димы по 2 победы: в 3-м туре они обязательно встретятся за одним столом.',
    best:
      'Для честных турниров, где каждый матч напряжённый и решает место в таблице.',
  },
  round_robin: {
    title: 'Круговой (Round Robin)',
    badge: '1×1 или 2×2 · 1 или 2 круга',
    desc: 'Компьютер заранее составляет календарь так, чтобы каждый игрок или команда сыграли против каждого соперника ровно один или два раза.',
    example:
      'Если участвуют 6 игроков в 1 круг, каждый сыграет ровно 5 матчей и встретится со всеми.',
    best:
      'Когда участников немного и важно выяснить сильнейшего без случайностей жребия.',
  },
  last_one_standing: {
    title: 'Last One Standing',
    badge: 'На жизни · выбывание',
    desc: 'На старте у каждого игрока есть заданное число сердечек. Проиграл матч — потерял 1 сердечко. Когда жизни кончились, игрок выбывает, а последний оставшийся становится чемпионом.',
    example:
      'У всех по 3 жизни. Когда в живых останутся двое, они сойдутся в дуэли за титул.',
    best:
      'Азартный режим на выбывание со зрителями, где важен каждый матч.',
  },
  elimination: {
    title: 'Сразу плей-офф',
    badge: 'От топ-2 до топ-32 · 1 сет, Best of 3 или Best of 5',
    desc: 'Никаких долгих отборочных раундов. Собрали участников, при желании выставили порядок посева вручную и сразу запустили олимпийскую сетку на вылет.',
    example:
      'Добавили 8 или 16 игроков, нажали старт: сразу четвертьфиналы, путь до финала и матч за 3-е место.',
    best:
      'Быстрый кубок на вылет, когда времени мало или сетка уже определена заранее.',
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

const SCREENS = {
  match: {
    src: 'assets/screen-match.png',
    alt: 'Экран текущего матча в Кикер Пикере: ввод счёта и бросок монетки',
  },
  table: {
    src: 'assets/screen-table.png',
    alt: 'Турнирная таблица с приоритетом сортировки и таймингами турнира',
  },
  playoff: {
    src: 'assets/screen-playoff.png',
    alt: 'Сетка плей-офф с полуфиналами, финалом и матчем за 3-е место',
  },
  admin: {
    src: 'assets/screen-admin.png',
    alt: 'Панель организатора: матчи раунда, столы и быстрый ввод счёта',
  },
};

const screenTabs = document.querySelectorAll('.screen-tab');
const heroScreenImg = document.getElementById('hero-screen-img');

screenTabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    const key = tab.dataset.screen;
    const item = key ? SCREENS[key] : null;
    if (!item || !heroScreenImg) return;

    heroScreenImg.setAttribute('src', item.src);
    heroScreenImg.setAttribute('alt', item.alt);

    screenTabs.forEach((btn) => {
      const active = btn === tab;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  });
});
