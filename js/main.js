const profileBtn = document.getElementById("profile-btn");
const sidebar = document.getElementById("sidebar");
const closeBtn = document.getElementById("close-btn");
const friendsLink = document.getElementById("friends-link");
const friendsBack = document.getElementById("friends-back");

function openSidebar() {
  sidebar.classList.add("open");
  profileBtn.classList.add("active");
  profileBtn.setAttribute("aria-expanded", "true");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  profileBtn.classList.remove("active");
  profileBtn.setAttribute("aria-expanded", "false");
  showMenu();   // next time it opens, it starts on the normal menu
}

function showFriends() {
  sidebar.classList.add("show-friends");
}

function showMenu() {
  sidebar.classList.remove("show-friends");
}

if (profileBtn && sidebar) {
  // EB click: toggle the sidebar
  profileBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
  });

  // X button: close
  if (closeBtn) closeBtn.addEventListener("click", closeSidebar);

  // Click anywhere outside the sidebar: close
  document.addEventListener("click", (e) => {
    if (!sidebar.contains(e.target) && !profileBtn.contains(e.target)) {
      closeSidebar();
    }
  });

  // Escape key: close
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSidebar();
  });

  // Friends link: show the friends list instead of leaving the page
  if (friendsLink) {
    friendsLink.addEventListener("click", (e) => {
      e.preventDefault();
      showFriends();
    });
  }

  // Back button: return to the normal menu
  if (friendsBack) friendsBack.addEventListener("click", showMenu);
}

// ---------- FRIENDS DATA (edit this list) ----------
const friends = [
  { name: "Momo",       online: true,  status: "Online" },
  { name: "DANK",       online: true,  status: "Away" },
  { name: "Kilomatter", online: true,  status: "Away" },
  { name: "Brew",       online: false, status: "Last online 5 days ago" },
  { name: "Dropdiddy",  online: false, status: "Last online 49 minutes ago" },
  { name: "Juliet",     online: false, status: "Last online 1 year ago" }
];

function buildFriend(friend) {
  const li = document.createElement("li");
  li.className = "friend " + (friend.online ? "online" : "offline");

  const avatar = document.createElement("div");
  avatar.className = "friend-avatar";
  avatar.textContent = friend.name.slice(0, 2).toUpperCase();

  const info = document.createElement("div");
  info.className = "friend-info";

  const name = document.createElement("span");
  name.className = "friend-name";
  name.textContent = friend.name;

  const status = document.createElement("span");
  status.className = "friend-status";
  status.textContent = friend.status;

  info.appendChild(name);
  info.appendChild(status);
  li.appendChild(avatar);
  li.appendChild(info);
  return li;
}

function renderFriends() {
  const onlineList = document.getElementById("friends-online");
  const offlineList = document.getElementById("friends-offline");
  if (!onlineList || !offlineList) return;

  const online = friends.filter((f) => f.online);
  const offline = friends.filter((f) => !f.online);

  online.forEach((f) => onlineList.appendChild(buildFriend(f)));
  offline.forEach((f) => offlineList.appendChild(buildFriend(f)));

  document.getElementById("online-count").textContent = "(" + online.length + ")";
  document.getElementById("offline-count").textContent = "(" + offline.length + ")";
}

renderFriends();