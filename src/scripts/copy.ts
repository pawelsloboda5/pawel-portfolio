/** "Copy address": copies, says "Copied" for two seconds, and tells a screen reader. */

class CopyAddress extends HTMLElement {
  connectedCallback() {
    const button = this.querySelector<HTMLButtonElement>('[data-copy]');
    const status = this.querySelector<HTMLElement>('[role="status"]');
    if (!button) return;
    const label = button.textContent ?? '';
    let timer: ReturnType<typeof setTimeout> | undefined;

    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy ?? '');
      } catch {
        if (status) status.textContent = 'Copying didn’t work. Select the address above.';
        return;
      }
      button.textContent = 'Copied';
      if (status) status.textContent = 'Address copied.';
      clearTimeout(timer);
      timer = setTimeout(() => {
        button.textContent = label;
        if (status) status.textContent = '';
      }, 2000);
    });
  }
}

if (!customElements.get('copy-address')) customElements.define('copy-address', CopyAddress);

export {};
