'use strict';

const sectionBar = document.querySelector('.section-links');
const sections = [...sectionBar.querySelectorAll('a')].map(link => ({
  link,
  target: document.getElementById(link.hash.slice(1))
}));
const root = document.documentElement;
let activeSection;
let frame;
let center;

// Keep native anchor navigation, including keyboard, deep links and browser history.
function measureSections() {
  const top = parseFloat(getComputedStyle(root).scrollPaddingTop);
  center = (top + root.clientHeight) / 2;
  for (const { target } of sections) {
    const rect = target.getBoundingClientRect();
    // The publication list can span many screens. Frame the filters and first paper.
    const group = target.querySelector('.publication-group:not([hidden])');
    const first = group?.querySelector(group.open ? '.publication:not([hidden])' : 'summary');
    const height = first ? first.getBoundingClientRect().bottom - rect.top : rect.height;
    target.style.scrollMarginTop = Math.max(0, center - top - height / 2) + 'px';
  }
  scheduleSectionUpdate();
}

function updateSection() {
  frame = null;
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 1;
  let current = sections.findLast(({ target }) => target.getBoundingClientRect().top <= center) || sections[0];
  if (atBottom) current = sections.at(-1);
  else if (window.scrollY <= 1) {
    // On tall displays, multiple anchors can land at the very top of the page.
    const top = parseFloat(getComputedStyle(root).scrollPaddingTop);
    current = sections.find(({ link, target }) => link.hash === location.hash &&
      target.getBoundingClientRect().top <= top + parseFloat(target.style.scrollMarginTop) + 1) || sections[0];
  }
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
window.addEventListener('hashchange', scheduleSectionUpdate);
window.addEventListener('resize', measureSections);
window.addEventListener('pageshow', measureSections);
const sectionObserver = new ResizeObserver(measureSections);
for (const { target } of sections) sectionObserver.observe(target);
measureSections();
