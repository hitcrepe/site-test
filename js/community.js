const modal = document.getElementById("modal");
const modalImg = document.getElementById("modal-img");
const modalUser = document.getElementById("modal-user");
const commentsList = document.getElementById("comments");
const commentForm = document.getElementById("comment-form");
const commentInput = document.getElementById("comment-input");

if (modal) {

  // each shelf needs its own id so its comments are kept apart.
  // Use data-id="..." in the HTML if you have one, otherwise its position on the page.
  const shelves = Array.from(document.querySelectorAll(".shelf_one"));
  let activeId = null;

  function buildComment(c) {
    const li = document.createElement("li");
    li.dataset.saved = "1";                       // marks comments that come from storage
    const name = document.createElement("strong");
    name.textContent = c.user + " ";
    li.appendChild(name);
    li.appendChild(document.createTextNode(c.text));
    return li;
  }

  // show the saved comments for the shelf that was opened
  function renderSaved() {
    commentsList.querySelectorAll("li[data-saved]").forEach(function (li) { li.remove(); });
    const all = window.Store ? Store.get("comments") : {};
    (all[activeId] || []).forEach(function (c) {
      commentsList.appendChild(buildComment(c));
    });
    commentsList.scrollTop = commentsList.scrollHeight;
  }

  // open the popup when a shelf is clicked
  shelves.forEach(function (img, index) {
    img.addEventListener("click", function () {
      activeId = img.dataset.id || "shelf-" + index;
      modalImg.src = img.src;
      modalUser.textContent = img.dataset.user || "@user";
      renderSaved();
      modal.classList.add("open");
    });
  });

  function closeModal() {
    modal.classList.remove("open");
  }

  document.getElementById("modal-close").addEventListener("click", closeModal);

  // click the dark background to close
  modal.addEventListener("click", function (e) {
    if (e.target === modal) closeModal();
  });

  // Escape key closes it
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeModal();
  });

  // post a comment (and remember it)
  commentForm.addEventListener("submit", function (e) {
    e.preventDefault();
    const text = commentInput.value.trim();
    if (text === "") return;

    const me = (window.Store && Store.get("profile").displayName) || "you";
    const entry = { user: me, text: text, time: Date.now() };

    if (window.Store) {
      Store.update("comments", function (all) {
        (all[activeId] = all[activeId] || []).push(entry);
        return all;
      });
    }

    commentsList.appendChild(buildComment(entry));
    commentsList.scrollTop = commentsList.scrollHeight;
    commentInput.value = "";
  });
}
