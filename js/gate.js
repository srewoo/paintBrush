// Grown-up check. With a PIN set, it asks for the PIN; otherwise for a two-digit multiplication that
// under-tens are unlikely to manage. Three wrong answers close it. Builds its own dialog, so any page
// can use it. Resolves true only when answered correctly.
import { checkPin, hardQuestion } from './pin.js';
import { t } from './i18n.js';

const MAX_TRIES = 3;

function build() {
  const dlg = document.createElement('dialog');
  dlg.id = 'gate';
  dlg.className = 'small-dialog';
  dlg.setAttribute('aria-labelledby', 'gateTitle');
  dlg.innerHTML = `<form method="dialog">
    <h2 id="gateTitle"></h2>
    <p id="gateQ" class="gate-q"></p>
    <input id="gateA" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="8" aria-labelledby="gateQ" autocomplete="off">
    <p id="gateErr" class="gate-err" role="alert" hidden></p>
    <div class="choice-row">
      <button class="pill" value="cancel" formnovalidate></button>
      <button class="pill primary" value="ok"></button>
    </div>
  </form>`;
  dlg.querySelector('#gateTitle').textContent = t('gate.title');
  dlg.querySelector('#gateErr').textContent = t('gate.wrong');
  dlg.querySelector('[value=cancel]').textContent = t('cancel');
  dlg.querySelector('[value=ok]').textContent = t('ok');
  document.body.append(dlg);
  return dlg;
}

// pin: the stored { salt, hash } record, or null when no PIN is set.
export function parentGate(pin = null) {
  const dlg = document.getElementById('gate') ?? build();
  const input = dlg.querySelector('#gateA');
  const err = dlg.querySelector('#gateErr');
  const form = dlg.querySelector('form');
  let question = null;
  let tries = 0;

  const ask = () => {
    question = pin ? null : hardQuestion();
    dlg.querySelector('#gateQ').textContent = pin ? t('gate.pin') : t('gate.sum', { q: question.text });
    input.type = pin ? 'password' : 'text';
    input.value = '';
    input.focus();
  };
  const correct = async () => (pin ? checkPin(input.value, pin) : Number(input.value) === question.answer && input.value.trim() !== '');

  err.hidden = true;
  dlg.showModal();
  ask();
  return new Promise((resolve) => {
    const finish = (ok) => {
      form.removeEventListener('submit', onSubmit);
      dlg.removeEventListener('cancel', onCancel);
      dlg.close();
      resolve(ok);
    };
    const onSubmit = async (e) => {
      e.preventDefault();
      if (e.submitter?.value === 'cancel') return finish(false);
      if (await correct()) return finish(true);
      tries += 1;
      if (tries >= MAX_TRIES) return finish(false);
      err.hidden = false;
      ask(); // a fresh sum each time, so guessing does not narrow it down
    };
    const onCancel = () => finish(false);
    form.addEventListener('submit', onSubmit);
    dlg.addEventListener('cancel', onCancel);
  });
}
