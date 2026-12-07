import markup from './markup.html?raw';
import './style.scss';

const widgetSelector = '.page-Homepage #quick-search-tab-area';
const mobile = window.matchMedia('(max-width: 767px)');
let mounted;
let frame;

function sync() {
  const widget = mobile.matches && document.querySelector(widgetSelector);
  const tabs = widget ? [...widget.querySelectorAll('.qs-block-tabs [role="tab"]')] : [];
  const banner = widget && widget.querySelector(':scope > [class*="BannerMainBanner_bannerMainBanner"]');
  const form = widget && [...widget.children].find(child => child.contains(tabs[0] ?? null));

  if (mounted && (!mounted.root.isConnected || mounted.form !== form || !banner)) {
    mounted.slides.disconnect();
    mounted.root.remove();
    mounted.form.classList.remove('coral-home-form');
    mounted = undefined;
  }
  if (mounted || !banner || !form || !tabs.length || widget.querySelector(':scope > .coral-home-controls')) return;

  const root = document.createElement('div');
  root.className = 'coral-home-controls';
  root.innerHTML = markup;
  const search = root.querySelector('.coral-home-search');
  const categories = root.querySelector('nav');
  const header = document.querySelector('.headerMobileWrapper');
  const accountSelector = '[class*="HeaderMobile_rightGroup"] .visible-on-mobile';
  const account = header?.querySelector(accountSelector);
  const avatar = account?.querySelector('.ant-avatar');
  const profile = root.querySelector('.coral-home-profile');
  if (avatar) profile.replaceChildren(avatar.cloneNode(true));
  const logo = header?.querySelector('[class*="HeaderLogo_headerLogo"] img');
  if (logo) root.querySelector('.coral-home-brand img').src = logo.src;

  const progress = root.querySelector('progress');
  function updateProgress() {
    const bullets = [...banner.querySelectorAll('.glide__bullet')];
    const index = bullets.findIndex(b => b.matches('.swiper-pagination-bullet-active, .glide__bullet--active'));
    progress.hidden = index < 0 || bullets.length < 2;
    progress.max = bullets.length || 1;
    progress.value = index + 1;
  }
  const slides = new MutationObserver(updateProgress);
  slides.observe(banner, {subtree: true, childList: true, attributes: true, attributeFilter: ['class']});
  updateProgress();
  for (const tab of tabs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.tab = tab.dataset.testid;
    const icon = tab.querySelector('.tab-icon')?.cloneNode(true);
    if (icon) {
      icon.setAttribute('aria-hidden', 'true');
      button.append(icon);
    }
    button.append(tab.textContent.trim());
    categories.append(button);
  }

  root.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    if (button === profile) {
      const current = header?.querySelector(accountSelector);
      current?.querySelector('.ant-avatar, button, a')?.click();
      return;
    }
    if (button.matches('.coral-home-menu')) {
      document.querySelector('.headerMobileWrapper [class*="HeaderHamburgerMenu_menuButton"]')?.click();
      return;
    }
    if (button !== search && !categories.contains(button)) return;
    if (button === search && root.classList.contains('coral-home-open')) {
      root.classList.remove('coral-home-open');
      search.setAttribute('aria-expanded', 'false');
      return;
    }
    root.classList.add('coral-home-open');
    search.setAttribute('aria-expanded', 'true');
    const nativeTabs = [...form.querySelectorAll('.qs-block-tabs [role="tab"]')];
    const tab = nativeTabs.find(item => item.dataset.testid === button.dataset.tab);
    tab?.click();
    requestAnimationFrame(() => {
      form.querySelector('[role="tab"][aria-selected="true"]')?.focus({preventScroll: true});
      form.scrollIntoView({block: 'start'});
    });
  });
  form.classList.add('coral-home-form');
  widget.append(root);
  mounted = {root, form, slides};
}

function schedule() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(sync);
}
const observer = new MutationObserver(() => {
  if (!mounted || !mounted.root.isConnected || !mounted.form.isConnected) schedule();
});
function update() {
  observer.disconnect();
  sync();
  if (mobile.matches) observer.observe(document.body, {subtree: true, childList: true});
}
mobile.addEventListener('change', update);
update();
if (import.meta.hot) import.meta.hot.dispose(() => {
  observer.disconnect();
  cancelAnimationFrame(frame);
  mobile.removeEventListener('change', update);
  mounted?.form.classList.remove('coral-home-form');
  mounted?.slides.disconnect();
  mounted?.root.remove();
});
