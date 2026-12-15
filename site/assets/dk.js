(() => {
  const $ = (id) => document.getElementById(id);
  const stage = $('stage'), cover = $('cover'), art = $('cover-art'), inside = $('inside'), pull = $('pull');

  /* ---- folding cover: split the artwork into four hinged strips ---- */
  let prev = null, first = null;
  for (let i = 0; i < 4; i++) {
    const seg = document.createElement('div');
    seg.className = 'seg s' + i;
    const front = document.createElement('div');
    front.className = 'face front';
    const clone = art.cloneNode(true);
    clone.removeAttribute('id');
    clone.style.left = (-100 * i) + '%';
    front.appendChild(clone);
    const back = document.createElement('div');
    back.className = 'face back';
    back.innerHTML = '<span>DK</span>';
    seg.append(front, back);
    if (prev) prev.appendChild(seg); else first = seg;
    prev = seg;
  }
  prev.appendChild(pull);          /* tab rides on the last strip */
  cover.replaceChildren(first);

  /* ---- projects ---- */
  const DATA = {
    bananalens: {
      name: 'BananaLens', en: '画风提示词 · Nano Banana',
      desc: '把笔触、排线和留白写进提示词。下面是这套方法的 JOJO 试画。',
      url: 'https://github.com/ToTXoX/BananaLens', action: '看项目', host: 'GitHub',
      previews: [
        { src: 'comics/jojo-before', label: '前期试画', alt: '蓝色西装的褶皱带有柔和的明暗过渡' },
        { src: 'comics/jojo-after', label: '后续试画', alt: '手指与袖口周围增加了浓黑的阴影' }
      ]
    },
    'manga-pen': {
      name: 'Manga Pen', en: 'AGENT-MANGA-TOOLS · MyPaint',
      desc: '用代码控制笔压和倾角，从草稿画到黑白线稿，还能逐笔回放。',
      url: 'https://github.com/ToTXoX/agent-manga-tools', action: '看项目', host: 'GitHub',
      previews: [
        { src: 'tools/pause.png', label: '片刻', alt: '长发女孩坐在长椅上，一手托着热饮' },
        { src: 'tools/writing.png', label: '握笔', alt: '握着铅笔在纸上画线的手部练习' }
      ]
    },
    'nano-flow': {
      name: 'Nano Flow', en: 'NANO-FLOW-CLI · Chrome / Edge',
      desc: '连接已登录的 Google Flow 项目，让本机 Agent 生图并保存为 PNG。',
      url: 'https://github.com/ToTXoX/nano-flow-cli', action: '看项目', host: 'GitHub'
    },
    zuzu: {
      name: '庭院日和', en: 'ZUZU · GARDEN DAYS',
      desc: '水跃鱼的庭院小游戏，消磨时光。',
      chips: ['3D', '小游戏'], url: 'https://zuzu.usdts.de', host: 'zuzu.usdts.de'
    },
    x: {
      name: '冒冒', en: 'PEEKALA · 𝕏 SIDEBAR',
      desc: '提供侧栏、点赞特效、快速跳转，帮你更高效地刷 X。',
      chips: ['书签工具', '开源'], url: 'https://x.usdts.de', host: 'x.usdts.de'
    },
    '2w': {
      name: '二呜兄弟', en: 'RACING · 赛道竞速',
      desc: '法天象地版四驱车。',
      chips: ['竞速', '小游戏'], url: 'https://2w.usdts.de', host: '2w.usdts.de'
    },
    jujutsu: {
      name: '咒术回战', en: '最强之战「逆转」 · 同人分镜',
      desc: '里梅问：“向南，还是向北？”宿傩的回答，改成了一个笑。',
      url: 'https://x.com/yygqdkqk/status/2130616614420930905', action: '看分镜原帖',
      previews: [
        { label: '初稿', alt: '宿傩开口回答里梅，随后转身离开' },
        { label: '改稿', alt: '宿傩微笑，背影在大幅留白中远去' }
      ]
    },
    jojo: {
      name: 'JOJO 画风', en: 'NANO BANANA 3 · 画风研究',
      desc: '同一身蓝西装，试了五版提示词。看看袖口的阴影怎么变了。',
      url: 'https://x.com/yygqdkqk/status/2131000495733190666', action: '看教程原帖',
      previews: [
        { label: '前期试画', alt: '蓝西装人物全身像，衣褶有细腻的明暗过渡' },
        { label: '后续试画', alt: '蓝西装人物近景，手指和袖口用大片黑墨勾出阴影' }
      ]
    },
    lookback: {
      name: '蓦然回首', en: '重庆篇 · 同人动画原稿',
      desc: '一碗重庆小面，辣得藤野直掉眼泪。那句“挺香的”，留到翻页再说。',
      url: 'https://x.com/yygqdkqk/status/2132344631866393035', action: '看动画原帖',
      previews: [
        { label: '初稿', alt: '六格等分，藤野流着眼泪说小面挺香的' },
        { label: '改稿', alt: '镜头切到吃面的京本，再停在藤野忍辣的表情上' }
      ]
    }
  };
  const picks = [...document.querySelectorAll('.pick')];
  const switches = [...document.querySelectorAll('.switcher button')];
  const detail = $('detail'), idle = $('idle'), info = $('info'), back = $('back');
  let current = picks[0].dataset.key;

  const previews = $('previews'), viewer = $('viewer');
  let page = 0;
  function imagePath(key, index, size = '') {
    const src = DATA[key].previews[index].src || 'comics/' + key + (index ? '-after' : '-before');
    return 'assets/' + (src.endsWith('.png') ? src : src + size + '.webp');
  }
  function view(index) {
    const work = DATA[current];
    const count = work.previews.length;
    page = (index + count) % count;
    const { label, alt } = work.previews[page];
    $('viewer-title').textContent = work.name + ' · 素材预览';
    $('full-image').src = imagePath(current, page);
    $('full-image').alt = alt;
    $('caption').textContent = label + '　' + (page + 1) + ' / ' + count;
    if (!viewer.open) viewer.showModal();
  }
  $('close-viewer').addEventListener('click', () => viewer.close());
  $('previous').addEventListener('click', () => view(page - 1));
  $('next').addEventListener('click', () => view(page + 1));
  viewer.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') view(page - 1);
    if (e.key === 'ArrowRight') view(page + 1);
  });
  viewer.addEventListener('click', (e) => {
    if (e.target === viewer) viewer.close();
  });

  function renderPreviews(key, images = []) {
    previews.hidden = !images.length;
    previews.replaceChildren(...images.map(({ label, alt }, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('aria-label', '放大查看' + label);
      button.setAttribute('aria-haspopup', 'dialog');
      const img = new Image();
      img.src = imagePath(key, index, '-sm');
      img.alt = alt;
      button.append(img, label);
      button.addEventListener('click', () => view(index));
      return button;
    }));
  }

  /* phones: the info block lives inside the pad screen (list ⇄ detail); desktop: beside the pad */
  const small = matchMedia('(max-width: 820px)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let fold = [];

  function resetFold() {
    fold.forEach((animation) => animation.cancel());
    fold = [];
    cover.classList.remove('folding');
  }
  small.addEventListener('change', resetFold);
  reducedMotion.addEventListener('change', resetFold);

  function moveCover(open) {
    if (!small.matches || reducedMotion.matches || !cover.animate) return;
    if (!fold.length) {
      const duration = 850;
      const edges = [1, 0, -1];
      const front = (edge) => Math.max(0, edge);
      const back = (edge) => Math.max(0, -edge);
      const layers = [
        ['.s1 > .front', (edge) => `translateX(100%) scaleX(${front(edge)})`],
        ['.s1 > .back', (edge) => `scaleX(${back(edge)})`],
        ['.s2 > .front', (edge) => `translateX(${100 * (1 + edge)}%)`],
        ['.s3 > .front', (edge) => `translateX(${100 * (2 + edge)}%) scaleX(${front(edge)})`],
        ['.s3 > .back', (edge) => `translateX(${100 * (1 + edge)}%) scaleX(${back(edge)})`],
        ['.pull', (edge) => `translateX(calc(${50 * (1 + edge)}cqw - ${100 * back(edge)}%)) scaleX(${Math.abs(edge)})`]
      ];
      const timing = { duration, easing: 'cubic-bezier(.65,.02,.25,1)', fill: 'both' };
      fold = layers.map(([selector, project]) =>
        cover.querySelector(selector).animate(edges.map((edge) => ({ transform: project(edge) })), timing));
      for (const [selector, closed, opened] of [['.pf', 1, 0], ['.pb', 0, 1]]) {
        fold.push(pull.querySelector(selector).animate([
          { opacity: closed, offset: 0, easing: 'steps(1, end)' },
          { opacity: opened, offset: .5 },
          { opacity: opened, offset: 1 }
        ], timing));
      }
      const first = fold[0];
      first.onfinish = () => {
        if (first.playState === 'finished' && fold[0] === first) resetFold();
      };
      fold.forEach((animation) => { animation.currentTime = open ? 0 : duration; });
    }
    cover.classList.add('folding');
    fold.forEach((animation) => {
      animation.updatePlaybackRate(open ? 1 : -1);
      animation.play();
    });
  }

  const place = () => {
    if (small.matches) inside.appendChild(detail);
    else { info.insertBefore(detail, info.querySelector('noscript')); inside.classList.remove('reading'); }
  };
  place();
  small.addEventListener('change', place);

  function show(key) {
    const d = DATA[key];
    const pick = picks.find((b) => b.dataset.key === key);
    if (!pick) return;
    if (viewer.open) viewer.close();
    current = key;
    const shelf = pick.closest('ol');
    switches.forEach((b) => {
      const list = $(b.getAttribute('aria-controls'));
      list.hidden = list !== shelf;
      b.setAttribute('aria-pressed', String(list === shelf));
    });
    picks.forEach((b) => b.setAttribute('aria-pressed', String(b === pick)));
    const number = pick.closest('li').value;
    const pad = (n) => String(n).padStart(2, '0');
    $('i-no').textContent = 'No.' + pad(number) + ' / ' + pad(picks.length);
    $('i-name').textContent = d.name;
    $('i-en').textContent = d.en;
    $('i-desc').textContent = d.desc;
    detail.classList.toggle('tool', shelf.id === 'tools');
    $('flow-demo').hidden = $('release').hidden = key !== 'nano-flow';
    renderPreviews(key, d.previews);
    $('i-chips').replaceChildren(...(d.chips || []).map((c) => Object.assign(document.createElement('li'), { textContent: c })));
    $('i-link').href = d.url;
    $('i-action').textContent = d.action || '开封';
    $('i-host').textContent = (d.host || 'X') + ' ↗';
    detail.classList.remove('in'); void detail.offsetWidth; detail.classList.add('in');
  }
  const setHash = (key) => history.replaceState(null, '', key ? '#' + key : location.pathname + location.search);

  /* open an item: desktop just updates the side; phones flip the screen to the detail page */
  function select(key) {
    current = key;
    if (stage.classList.contains('open')) show(key);
    else setOpen(true);
    setHash(key);
    if (small.matches) { inside.classList.add('reading'); back.focus({ preventScroll: true }); }
  }

  function setOpen(open) {
    moveCover(open);
    stage.classList.toggle('open', open);
    inside.inert = !open;
    pull.setAttribute('aria-label', open ? '合上' : '掀开');
    pull.setAttribute('aria-expanded', String(open));
    idle.hidden = open;
    detail.hidden = !open;
    inside.classList.remove('reading');
    if (open) { show(current); if (!small.matches) setHash(current); }
    else setHash(null);
  }

  cover.addEventListener('click', () => setOpen(!stage.classList.contains('open')));
  switches.forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') === 'true') return;
    const key = $(b.getAttribute('aria-controls')).querySelector('.pick').dataset.key;
    show(key);
    if (!small.matches) setHash(key);
  }));
  /* a shelf row opens from its price card or its plank; the product standing on it is just for show */
  picks.forEach((b) => b.closest('li').addEventListener('click', (e) => {
    if (!e.target.closest('.ico')) select(b.dataset.key);
  }));
  back.addEventListener('click', () => {
    inside.classList.remove('reading');
    setHash(null);
    picks.find((b) => b.dataset.key === current)?.focus({ preventScroll: true });
  });

  /* Deep links open the matching shelf and item. */
  const fromHash = () => {
    const key = location.hash.slice(1);
    if (Object.hasOwn(DATA, key)) select(key);
  };
  fromHash();
  window.addEventListener('hashchange', fromHash);
})();
