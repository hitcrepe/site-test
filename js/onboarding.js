const overlay = document.getElementById('onboarding');
const openBtn = document.getElementById('make-shelf-btn');

if (overlay && openBtn) {
  const steps = [...overlay.querySelectorAll('.step')];
  const thankYouIndex = steps.findIndex((s) => s.hasAttribute('data-final'));
  const REDIRECT_DELAY = 15000;          // thank-you screen: 15 seconds, in milliseconds
  const answers = {};
  let current = 0;
  let timer = null;

  // needs js/storage.js loaded first
  function save(skipped) {
    Store.set('onboarding', { skipped: skipped, answers: answers, completedAt: Date.now() });
    Store.set('first_visit', true);      // lets My Shelf show its welcome once
  }

  function goToShelf() {
    clearTimeout(timer);
    window.location.replace('myshelf.html');   // replace: Back won't return to this page
  }

  function showStep(i) {
    current = i;
    steps.forEach((s, idx) => { s.hidden = idx !== i; });
    const firstBtn = steps[i].querySelector('.option');
    if (firstBtn) firstBtn.focus();
  }

  function closeOverlay() {
    clearTimeout(timer);                 // cancels the auto-redirect if they back out
    overlay.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();
    overlay.hidden = false;
    document.body.classList.add('no-scroll');
    showStep(0);
  });

  overlay.addEventListener('click', (e) => {
    const btn = e.target.closest('.option');
    if (!btn) return;

    // "No" on prompt 1: skip everything
    if (btn.dataset.action === 'skip') {
      save(true);
      return goToShelf();
    }

    // "Go to my shelf" on the thank-you screen
    if (btn.dataset.action === 'go') return goToShelf();

    if (btn.dataset.key) answers[btn.dataset.key] = btn.dataset.value;

    const next = current + 1;

    if (next === thankYouIndex) {
      save(false);                       // save now, in case they close the tab during the wait
      showStep(next);
      timer = setTimeout(goToShelf, REDIRECT_DELAY);
    } else if (next >= steps.length) {   // no thank-you step: go straight to the shelf
      save(false);
      goToShelf();
    } else {
      showStep(next);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeOverlay();
  });
}
