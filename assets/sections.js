'use strict';

const sectionBar = document.querySelector('.section-links');
const sections = [...sectionBar.querySelectorAll('a')].map(link => ({
  link,
  target: document.getElementById(link.hash.slice(1))
}));
let activeSection;
let frame;

function updateSection() {
  frame = null;
  const root = document.documentElement;
  const offset = parseFloat(getComputedStyle(root).scrollPaddingTop) + 4;
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 1;
  const current = atBottom ? sections.at(-1)
    : sections.findLast(({ target }) => target.getBoundingClientRect().top <= offset) || sections[0];
  if (current === activeSection) return;
  activeSection = current;
  for (const section of sections) {
    if (section === current) section.link.setAttribute('aria-current', 'location');
    else section.link.removeAttribute('aria-current');
  }

  // Keep the current tab visible on small screens without scrolling the document.
  if (sectionBar.scrollWidth > sectionBar.clientWidth) {
    const tab = current.link.getBoundingClientRect();
    const bar = sectionBar.getBoundingClientRect();
    if (tab.left < bar.left || tab.right > bar.right) {
      sectionBar.scrollLeft += tab.left - bar.left - (bar.width - tab.width) / 2;
    }
  }
}

function scheduleSectionUpdate() {
  if (!frame) frame = requestAnimationFrame(updateSection);
}

window.addEventListener('scroll', scheduleSectionUpdate, { passive: true });
window.addEventListener('resize', () => {
  activeSection = null;
  scheduleSectionUpdate();
});
window.addEventListener('pageshow', scheduleSectionUpdate);
new ResizeObserver(scheduleSectionUpdate).observe(document.querySelector('.home-content'));
updateSection();
