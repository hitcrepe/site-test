(function () {

  // ---------- WORK OUT WHERE THE PAGE LIVES ----------
  const inHtmlFolder = window.location.pathname.includes("/html/");
  const root = inHtmlFolder ? "../" : "";      // path back to the site root
  const pages = inHtmlFolder ? "" : "html/";   // path to the pages folder

  // the name comes from Settings (saved by settings.js); escaped because it goes into innerHTML
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const USER_NAME = esc((window.Store && Store.get("profile").displayName) || "User101");
  const USER_ROLE = "";

  // ---------- SIDEBAR MARKUP (edit here, shows on every page) ----------
  const sidebarHTML = `
<aside class="sidebar" id="sidebar">
    <header>
        <div class="image-text">
            <span class="image">
                <img class="water" src="${root}images/logos/noma.png" alt="noma">
            </span>
            <div class="text">
                <span class="name">${USER_NAME}</span>
                <span class="profession">${USER_ROLE}</span>
            </div>
        </div>

        <button class="close-btn" id="close-btn" aria-label="Close side menu">&times;</button>
    </header>

    <div class="menu-bar">

        <!-- NORMAL MENU -->
        <div class="menu">
            <ul class="menu-links">
                <li class="navmenu-links">
                    <a href="${pages}settings.html"><span class="text nav-text">Settings</span></a>
                </li>
                <li class="navmenu-links">
                    <a href="${pages}profile.html"><span class="text nav-text">Profile</span></a>
                </li>
                <li class="navmenu-links">
                    <a href="${pages}friends.html" id="friends-link"><span class="text nav-text">Friends</span></a>
                </li>
                <li class="navmenu-links">
                    <a href="${pages}myshelf.html"><span class="text nav-text">My Collection</span></a>
                </li>
                <li class="navmenu-links">
                    <a href="${pages}help.html"><span class="text nav-text">Help &amp; Support</span></a>
                </li>
                <li class="navmenu-links">
                    <a href="${pages}logout.html"><span class="text nav-text">Logout</span></a>
                </li>
            </ul>
        </div>

        <!-- FRIENDS LIST -->
        <div class="friends-panel">
            <button class="friends-back" id="friends-back">&larr; Back</button>

            <h4 class="friends-title">Online Friends <span id="online-count"></span></h4>
            <ul class="friends-list" id="friends-online"></ul>

            <h4 class="friends-title">Offline <span id="offline-count"></span></h4>
            <ul class="friends-list" id="friends-offline"></ul>
        </div>

    </div>
</aside>
`;

  // ---------- FRIENDS DATA (edit this list) ----------
  const friends = [
    { name: "Momo",       online: true,  status: "Online" },
    { name: "DANK",       online: true,  status: "Away" },
    { name: "Kilomatter", online: true,  status: "Away" },
    { name: "Brew",       online: false, status: "Last online 5 days ago" },
    { name: "waterman1001",  online: false, status: "Last online 49 minutes ago" },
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

  // ---------- START EVERYTHING ----------
  function init() {
    // 1. build the sidebar into the page
    const mount = document.getElementById("sidebar-root");
    if (mount) mount.innerHTML = sidebarHTML;

    const profileBtn = document.getElementById("profile-btn");
    const sidebar = document.getElementById("sidebar");

    if (!profileBtn) { console.warn("main.js: no element with id='profile-btn' (the EB button)."); return; }
    if (!sidebar)    { console.warn("main.js: no sidebar found. Add <div id=\"sidebar-root\"></div> to this page."); return; }

    function openSidebar() {
      sidebar.classList.add("open");
      profileBtn.classList.add("active");
      profileBtn.setAttribute("aria-expanded", "true");
    }

    function showMenu() {
      sidebar.classList.remove("show-friends");
    }

    function closeSidebar() {
      sidebar.classList.remove("open");
      profileBtn.classList.remove("active");
      profileBtn.setAttribute("aria-expanded", "false");
      showMenu();   // reopens on the normal menu
    }

    // 2. one click listener handles everything
    document.addEventListener("click", function (e) {

      // EB button: toggle
      if (e.target.closest("#profile-btn")) {
        sidebar.classList.contains("open") ? closeSidebar() : openSidebar();
        return;
      }

      // X button: close
      if (e.target.closest("#close-btn")) {
        closeSidebar();
        return;
      }

      // Friends link: show the friends list instead of leaving the page
      if (e.target.closest("#friends-link")) {
        e.preventDefault();
        sidebar.classList.add("show-friends");
        return;
      }

      // Back button: return to the normal menu
      if (e.target.closest("#friends-back")) {
        showMenu();
        return;
      }

      // click anywhere outside the sidebar: close
      if (!sidebar.contains(e.target)) {
        closeSidebar();
      }
    });

    // Escape key: close
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeSidebar();
    });

    renderFriends();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();