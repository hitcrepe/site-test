const overlay = document.getElementById('onboarding');
const openBtn = document.getElementById('make-shelf-btn');

if (overlay && openBtn) {
  const steps = [...overlay.querySelectorAll('.step')];
  const answers = {};
  let current = 0;

  function showStep(i) {
    current = i;
    steps.forEach((s, idx) => { s.hidden = idx !== i; });
    steps[i].querySelector('.option').focus();     // keyboard users land on the first choice
  }

  function closeOverlay() {
    overlay.hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function finish(skipped) {
    try {
      localStorage.setItem('displayd_onboarding', JSON.stringify({ skipped, answers }));
      localStorage.setItem('displayd_first_visit', 'true');
    } catch (err) { /* storage blocked: still continue */ }
    window.location.href = 'myshelf.html';
  }

  openBtn.addEventListener('click', (e) => {
    e.preventDefault();                            // stop the plain link
    overlay.hidden = false;
    document.body.classList.add('no-scroll');      // no scrolling behind the overlay
    showStep(0);
  });

  overlay.addEventListener('click', (e) => {
    const btn = e.target.closest('.option');
    if (!btn) return;

    if (btn.dataset.action === 'skip') return finish(true);      // "No" on prompt 1

    if (btn.dataset.key) answers[btn.dataset.key] = btn.dataset.value;

    if (current === steps.length - 1) finish(false);             // last prompt answered
    else showStep(current + 1);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !overlay.hidden) closeOverlay();
  });
}