(() => {
  const box = document.getElementById('feedback');
  const form = box.querySelector('form');
  const status = box.querySelector('[role="status"]');
  const topic = box.querySelector('#topic');
  const body = box.querySelector('#message');
  const address = box.querySelector('#contactAddress').textContent.trim();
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
      status.textContent = 'Copied. Paste your message into an email to ' + address + '.';
    } catch {
      body.focus();
      body.select();
      status.textContent = 'Copy the selected text and email it to ' + address + '.';
    }
  });
  form.addEventListener('input', () => { status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const {subject, text} = draft();
    status.textContent = 'Press Send in your email app. If nothing opened, copy the message and email it to ' + address + '.';
    location.href = 'mailto:' + address + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
  });
  form.hidden = false;
})();
