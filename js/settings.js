// The Grown-ups dialog: sound, parent lock, PIN, language and backup.
import { backend } from './store.js';
import { exportAll, importAll, MAX_BACKUP_BYTES } from './backup.js';
import { makePin, validPin } from './pin.js';
import { LANGS, lang, t } from './i18n.js';
import { askConfirm } from './controls.js';
import { toast } from './toast.js';

const $ = (id) => document.getElementById(id);

function download(text, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

function pinControls(state) {
  const { settings } = state;
  const show = (message = '') => {
    $('pinState').textContent = message || (settings.pin ? t('settings.pinOn') : '');
    $('pinClear').hidden = !settings.pin;
    $('pinInput').value = '';
  };
  $('pinSet').addEventListener('click', async () => {
    if (!validPin($('pinInput').value)) return show(t('settings.pinBad'));
    settings.pin = await makePin($('pinInput').value);
    state.touch('settings');
    show(t('settings.pinSaved'));
  });
  $('pinClear').addEventListener('click', () => {
    settings.pin = null;
    state.touch('settings');
    show();
  });
  return show;
}

function backupControls(state) {
  $('backupExport').addEventListener('click', async () => {
    await state.flush();
    download(await exportAll(backend()), `paintbrush-backup-${new Date().toISOString().slice(0, 10)}.json`);
    toast(t('backup.done'));
  });
  $('backupImport').addEventListener('change', async (e) => {
    const [file] = e.target.files;
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_BACKUP_BYTES) return toast(t('backup.tooBig'), { warn: true });
    const text = await file.text();
    if (!(await askConfirm($('confirmDlg'), t('backup.confirm'), { yes: t('backup.yes'), no: t('backup.keep') }))) return;
    await state.flush();
    const result = await importAll(backend(), text, state.settings);
    if (!result.ok) return toast(t(result.reason === 'too-big' ? 'backup.tooBig' : 'backup.bad'), { warn: true });
    toast(t('backup.ok', { n: result.pages, m: result.pictures }));
    setTimeout(() => location.reload(), 1200); // start again from what is now on disk
  });
}

// gate(): resolves true when a grown-up passed the check. onSound(on) applies the sound switch.
export function initSettings({ state, gate, onSound }) {
  const { settings } = state;
  const showPin = pinControls(state);
  backupControls(state);

  $('setLang').replaceChildren(...LANGS.map(([code, name]) => new Option(name, code, false, code === lang())));
  $('setLang').addEventListener('change', async (e) => {
    settings.lang = e.target.value;
    state.touch('settings');
    await state.flush();
    location.reload();
  });
  $('setSound').addEventListener('change', (e) => onSound(e.target.checked));
  $('setLock').addEventListener('change', (e) => {
    settings.locked = e.target.checked;
    state.touch('settings');
  });
  // With the lock on, the settings themselves are behind the grown-up check.
  $('grownups').addEventListener('click', async () => {
    if (settings.locked && !(await gate())) return;
    $('setSound').checked = !settings.muted;
    $('setLock').checked = settings.locked;
    showPin();
    $('settings').showModal();
  });
}
