(() => {
  const box = document.getElementById('feedback');
  const form = box.querySelector('form');
  const status = box.querySelector('[role="status"]');
  const topic = box.querySelector('#topic');
  const body = box.querySelector('#message');
  const address = ['mill', 'ct', 'liao'].join('.') + '@' + ['gmail', 'com'].join('.');
  const copy = box.querySelector('#copyDraft');

  function draft() {
    const subject = '[ScholarLens] ' + topic.value.replace(/[\r\n]+/g, ' ').trim();
    const text = body.value.trim().replace(/\r?\n/g, '\r\n');
    return {subject, text};
  }
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    const {subject, text} = draft();
    try {
      await navigator.clipboard.writeText(subject + '\r\n\r\n' + text);
      status.textContent = 'Copied. Paste your message into your email app.';
    } catch {
      body.focus();
      body.select();
      status.textContent = 'Copy the selected text and paste it into your email app.';
    }
  });
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {subject, text} = draft();
    status.textContent = 'Review the draft and press Send in your email app.';
    location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
  });
  form.hidden = false;
})();
