(() => {
  'use strict';
  const chapterNav = document.querySelector('.section-nav');
  const chapters = [...chapterNav.querySelectorAll('a')].map(link => ({
    link,
    section: document.querySelector(link.getAttribute('href')),
  }));
  let activeChapter;
  let scrollPending = false;
  function updateChapter() {
    scrollPending = false;
    const threshold = chapterNav.offsetHeight + 80;
    const current = [...chapters].reverse().find(({section}) => section.getBoundingClientRect().top <= threshold) || chapters[0];
    if (current === activeChapter) return;
    activeChapter = current;
    chapters.forEach(({link}) => {
      if (link === current.link) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    if (chapterNav.scrollWidth > chapterNav.clientWidth) {
      chapterNav.scrollTo({left: current.link.offsetLeft - chapterNav.clientWidth / 2 + current.link.offsetWidth / 2});
    }
  }
  window.addEventListener('scroll', () => {
    if (!scrollPending) {
      scrollPending = true;
      requestAnimationFrame(updateChapter);
    }
  }, {passive: true});
  window.addEventListener('resize', updateChapter);
  updateChapter();

  const overview = document.querySelector('.hero-media video');
  const overviewPlay = document.querySelector('[data-overview-play]');
  if (overview && overviewPlay) {
    overview.controls = false;
    overviewPlay.hidden = false;
    overviewPlay.addEventListener('click', () => {
      overview.controls = true;
      overview.play().catch(() => { overviewPlay.hidden = false; });
    });
    overview.addEventListener('play', () => { overviewPlay.hidden = true; });
    overview.addEventListener('ended', () => { overviewPlay.hidden = false; });
  }
  const tasks = JSON.parse(document.querySelector('#task-data').textContent);
  const video = document.querySelector('#task-player');
  const title = document.querySelector('#task-name');
  const description = document.querySelector('#task-description');
  const viewButtons = [...document.querySelectorAll('[data-view]')];
  const viewGroup = document.querySelector('#view-switch');
  let task = tasks[1], view = 'global';
  function update(autoplay = false) {
    if (!task.media[view]) view = Object.keys(task.media)[0];
    const id = task.media[view];
    video.pause();
    video.src = `assets/${id}.mp4`;
    video.poster = `assets/${id}-poster.webp`;
    video.setAttribute('aria-label', `${task.name} insertion — ${view === 'global' ? 'Global' : 'Wrist'} view`);
    video.load();
    title.textContent = task.name;
    description.textContent = task.description;
    document.querySelector('#task-view-label').textContent = `${view === 'global' ? 'Global' : 'Wrist'} view · Idle intervals shortened`;
    viewGroup.hidden = Object.keys(task.media).length < 2;
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.view === view)));
    document.querySelectorAll('[data-task]').forEach(button => button.setAttribute('aria-pressed',String(button.dataset.task === task.name)));
    if (autoplay) video.play().catch(() => {});
  }
  document.querySelectorAll('[data-task]').forEach(button => button.addEventListener('click', () => {
    const playing = !video.paused;
    task = tasks.find(item => item.name === button.dataset.task);
    update(playing);
  }));
  viewButtons.forEach(button => button.addEventListener('click', () => {
    const playing = !video.paused;
    view = button.dataset.view;
    update(playing);
  }));
  document.querySelector('#replay-task').addEventListener('click', () => {
    video.currentTime = 0;
    video.play().catch(() => {});
  });
})();
