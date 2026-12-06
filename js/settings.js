/* Settings page: loads saved values into the form and saves them back. */
(function () {
  const $ = function (id) { return document.getElementById(id); };
  const saveBtn = $('save-settings');
  if (!saveBtn || !window.Store) return;

  const msg = $('saved-msg');
  let msgTimer = null;

  function say(text) {
    msg.textContent = text;
    clearTimeout(msgTimer);
    msgTimer = setTimeout(function () { msg.textContent = ''; }, 3000);
  }

  // ----- fill the form from storage -----
  const profile = Store.get('profile');
  const settings = Store.get('settings');

  $('display-name').value = profile.displayName;
  $('bio').value = profile.bio;
  $('email').value = profile.email;

  $('notify-comments').checked = settings.notifyComments;
  $('notify-friends').checked = settings.notifyFriends;
  $('notify-news').checked = settings.notifyNews;
  $('shelf-visibility').value = settings.shelfVisibility;
  $('allow-comments').checked = settings.allowComments;

  function updateCount() { $('bio-count').textContent = $('bio').value.length; }
  $('bio').addEventListener('input', updateCount);
  updateCount();

  // ----- save -----
  saveBtn.addEventListener('click', function () {
    const okProfile = Store.set('profile', {
      displayName: $('display-name').value.trim(),
      bio: $('bio').value.trim(),
      email: $('email').value.trim()
    });

    const okSettings = Store.set('settings', {
      notifyComments: $('notify-comments').checked,
      notifyFriends: $('notify-friends').checked,
      notifyNews: $('notify-news').checked,
      shelfVisibility: $('shelf-visibility').value,
      allowComments: $('allow-comments').checked
    });

    say(okProfile && okSettings ? 'Saved ✓' : 'Could not save: browser storage is blocked.');
  });

  // ----- clear shelf -----
  $('reset-shelf').addEventListener('click', function () {
    if (!confirm('Remove every item from your shelf?')) return;
    Store.set('shelf', Store.get('shelf').map(function () { return null; }));
    say('Shelf cleared');
  });
})();
