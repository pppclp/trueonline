const editable = 'textarea, input:not([type]), input:is([type="text"],[type="search"],[type="tel"],[type="email"],[type="password"],[type="number"],[type="url"]), [contenteditable="true"]';

export function observeCheckout(bar) {
  if (!bar) return;
  const documentStyle = document.documentElement.style;
  const viewport = window.visualViewport;
  function measure() {
    if (bar.offsetHeight) documentStyle.setProperty('--rec-checkout-height', `${bar.offsetHeight}px`);
  }
  function syncKeyboard() {
    const isEditing = document.activeElement?.matches(editable);
    const keyboardOpen = viewport && viewport.scale <= 1.05 && window.innerHeight - viewport.height > 100;
    bar.toggleAttribute('data-keyboard', Boolean(isEditing && keyboardOpen));
  }
  function onResize() {
    measure();
    syncKeyboard();
  }

  onResize();
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
  observer?.observe(bar);
  window.addEventListener('resize', onResize);
  viewport?.addEventListener('resize', syncKeyboard);
  document.addEventListener('focusin', syncKeyboard);

  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', onResize);
    viewport?.removeEventListener('resize', syncKeyboard);
    document.removeEventListener('focusin', syncKeyboard);
    documentStyle.removeProperty('--rec-checkout-height');
  };
}
