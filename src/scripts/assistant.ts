/** The assistant's chat. Loaded on demand by Assistant.astro. */

interface Turn {
  role: 'user' | 'bot';
  content: string;
}

interface Reply {
  text?: string;
  source?: 'model' | 'notes';
  reason?: 'limit' | 'unavailable';
}

const MAX_TURNS = 12;
const URL_PATTERN = /(https?:\/\/[^\s)]+[^\s).,;])/g;

class AskAssistant extends HTMLElement {
  private history: Turn[] = [];
  private busy = false;

  connectedCallback() {
    const form = this.querySelector('form');
    const input = this.querySelector<HTMLInputElement>('input');
    if (!form || !input) return;

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const message = input.value.trim();
      // A question sent while an answer is on its way stays in the field.
      if (!message || this.busy) return;
      input.value = '';
      void this.ask(message);
    });

    this.addEventListener('click', (event) => {
      const starter = (event.target as Element).closest<HTMLElement>('[data-prompt]');
      if (starter?.dataset.prompt) void this.ask(starter.dataset.prompt);
    });
  }

  private get log() {
    return this.querySelector<HTMLElement>('.log');
  }

  private say(who: string, text: string, note?: string) {
    const log = this.log;
    if (!log) return;
    log.hidden = false;
    // The conversation scrolls once it is long, so the keyboard has to be able to reach it.
    log.tabIndex = 0;

    const message = document.createElement('div');
    message.className = 'msg';
    const name = document.createElement('span');
    name.className = 'who';
    name.textContent = who;
    const body = document.createElement('span');
    body.className = 'text';
    // Links are built as elements, never as markup, so a reply can't inject anything.
    for (const part of text.split(URL_PATTERN)) {
      if (/^https?:\/\//.test(part)) {
        const link = document.createElement('a');
        link.href = part;
        link.textContent = part;
        body.append(link);
      } else if (part) {
        body.append(part);
      }
    }
    message.append(name, body);
    if (note) {
      const small = document.createElement('span');
      small.className = 'note';
      small.textContent = note;
      message.append(small);
    }
    log.append(message);
    log.scrollTop = log.scrollHeight;
    return message;
  }

  /** The written answer to a starter question, which is already in the page for visitors with script off. */
  private written(message: string) {
    for (const item of this.querySelectorAll('.written details')) {
      if (item.querySelector('summary')?.textContent?.trim() === message) return item.querySelector('p')?.textContent ?? '';
    }
    return '';
  }

  private waitingFor(on: boolean) {
    this.busy = on;
    for (const control of this.querySelectorAll('[data-prompt], button[type="submit"]')) {
      if (on) control.setAttribute('aria-disabled', 'true');
      else control.removeAttribute('aria-disabled');
    }
  }

  private async ask(message: string) {
    if (this.busy) return;
    this.waitingFor(true);
    this.say('You', message);
    const waiting = this.say('Assistant', 'Looking that up.');

    let reply: Reply = {};
    try {
      const response = await fetch('/api/chatbot', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message, history: this.history.slice(-MAX_TURNS) })
      });
      if (response.ok) reply = (await response.json()) as Reply;
    } catch {
      // Falls through to the message below.
    }

    waiting?.remove();
    if (reply.text) {
      const note =
        reply.source === 'notes'
          ? reply.reason === 'limit'
            ? 'From the written notes, not the model: the limit on questions has been reached for now.'
            : 'From the written notes, not the model, which couldn’t be reached.'
          : undefined;
      this.say('Assistant', reply.text, note);
      this.history.push({ role: 'user', content: message }, { role: 'bot', content: reply.text });
    } else {
      // The server didn't answer. A starter question still has its written answer in the page.
      const notes = this.written(message);
      if (notes) this.say('Assistant', notes, 'From the written notes, not the model, which couldn’t be reached.');
      else this.say('Assistant', 'I couldn’t reach the server. Email Pawel instead: pawelsloboda5@gmail.com');
    }
    this.waitingFor(false);
  }
}

if (!customElements.get('ask-assistant')) customElements.define('ask-assistant', AskAssistant);

export {};
