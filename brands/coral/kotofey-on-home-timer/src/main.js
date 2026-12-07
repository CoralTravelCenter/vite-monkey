import markup from './markup.html?raw';
import shadowStyle from './style.shadow.css?inline';
import './style.css'

(async () => {
  await customElements.whenDefined('coral-timer')
  let host = document.querySelector('#game-timer');

  if (!host) {
    const container = document.querySelector('[class*="TabsContainerBasic_tabExtra__"]');
    if (!container) return;

    container.insertAdjacentHTML('beforeend', markup);
    host = container.querySelector('#game-timer');
  }

  const shadow = host?.shadowRoot;
  if (!shadow || shadow.querySelector('#custom-timer-styles')) return;

  const style = document.createElement('style');
  style.id = 'custom-timer-styles';
  style.textContent = shadowStyle;

  shadow.appendChild(style);
})()
