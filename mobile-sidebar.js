const menuButton = document.querySelector('#menuButton');
const mobileSidebar = document.querySelector('#mobileSidebar');
const sidebarClose = document.querySelector('#sidebarClose');
const sidebarOverlay = document.querySelector('#sidebarOverlay');

if (menuButton && mobileSidebar && sidebarClose && sidebarOverlay) {
  function setSidebar(open) {
    if (!open && mobileSidebar.contains(document.activeElement)) menuButton.focus();
    mobileSidebar.classList.toggle('open', open);
    sidebarOverlay.classList.toggle('open', open);
    mobileSidebar.setAttribute('aria-hidden', String(!open));
    menuButton.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuButton.addEventListener('click', () => setSidebar(true));
  sidebarClose.addEventListener('click', () => setSidebar(false));
  sidebarOverlay.addEventListener('click', () => setSidebar(false));
  mobileSidebar.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => setSidebar(false)));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setSidebar(false);
  });
}
