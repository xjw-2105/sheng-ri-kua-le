(() => {
  const body = document.body;
  const audio = document.querySelector('#bg-music');
  const musicControl = document.querySelector('#music-control');
  const musicLabel = musicControl?.querySelector('.music-label');

  if (audio) audio.volume = 0.28;

  function setMusicState(isPlaying) {
    if (!musicControl || !musicLabel) return;
    musicControl.classList.toggle('is-playing', isPlaying);
    musicControl.setAttribute('aria-pressed', String(isPlaying));
    musicControl.setAttribute('aria-label', isPlaying ? '暂停背景音乐' : '播放背景音乐');
    musicLabel.textContent = isPlaying ? 'MUSIC ON' : 'MUSIC OFF';
  }

  async function playMusic() {
    if (!audio) return;
    try {
      await audio.play();
      setMusicState(true);
    } catch {
      setMusicState(false);
    }
  }

  musicControl?.addEventListener('click', async () => {
    if (!audio) return;
    if (audio.paused) await playMusic();
    else {
      audio.pause();
      setMusicState(false);
    }
  });

  audio?.addEventListener('pause', () => setMusicState(false));
  audio?.addEventListener('play', () => setMusicState(true));

  const opening = document.querySelector('#opening');
  const enterButton = document.querySelector('#enter-film');

  // 从独立章节返回首页时直接回到“四个世界”，避免重复播放片头。
  if (opening && window.location.hash && window.location.hash !== '#protagonist') {
    opening.hidden = true;
    body.classList.add('film-started');
  }

  async function enterFilm() {
    if (!opening) return;
    opening.classList.add('is-leaving');
    body.classList.add('film-started');
    await playMusic();
    window.setTimeout(() => {
      opening.hidden = true;
      document.querySelector('#protagonist')?.focus({ preventScroll: true });
    }, 950);
  }

  enterButton?.addEventListener('click', enterFilm);

  document.querySelector('#replay-film')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (!opening) return;
    window.setTimeout(() => {
      opening.hidden = false;
      opening.classList.remove('is-leaving');
      body.classList.remove('film-started');
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
      }
    }, 500);
  });

  const fortunes = [
    '法条会记住，选择题会顺一点，主观题会写满，努力会有结果。',
    '允许焦虑存在，但不允许它定义你。',
    '你不是在被考试审判，你是在一步一步通过它。',
    '今年生日之后，继续认真准备，也继续认真生活。',
    '愿每一次背诵都有回声，每一道难题都有突破口。',
    '今日裁定：好运立即生效，快乐不设期限。'
  ];
  let lastFortune = -1;
  let fortuneDraws = 0;
  const fortuneText = document.querySelector('#fortune');
  const fortuneCount = document.querySelector('#fortune-count');

  document.querySelector('#fortune-button')?.addEventListener('click', () => {
    let next = Math.floor(Math.random() * fortunes.length);
    if (fortunes.length > 1 && next === lastFortune) next = (next + 1) % fortunes.length;
    lastFortune = next;
    fortuneDraws += 1;
    if (fortuneText) {
      fortuneText.classList.remove('is-changing');
      void fortuneText.offsetWidth;
      fortuneText.textContent = fortunes[next];
      fortuneText.classList.add('is-changing');
    }
    if (fortuneCount) fortuneCount.textContent = `LUCK NOTE · ${String(fortuneDraws).padStart(2, '0')}`;
  });

  const revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const progressBar = document.querySelector('#reading-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? window.scrollY / max : 0;
      progressBar.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio))})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
  }
})();
