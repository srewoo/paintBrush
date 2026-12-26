// Welcome screen age card: sample page art, age, name, blurb and progress.
import { t } from './i18n.js';

export function ageCard(g, { label, art, done, started, onOpen }) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `age-card card-${g.id}`;
  b.innerHTML = '<span class="age-art"></span><strong></strong><span class="age-name"></span><span class="age-blurb"></span><span class="age-meta"></span>';
  b.querySelector('.age-art').append(art);
  b.querySelector('strong').textContent = label;
  b.querySelector('.age-name').textContent = t(`group.${g.id}.name`);
  b.querySelector('.age-blurb').textContent = t(`group.${g.id}.blurb`);
  const meta = [t('meta.pages', { n: g.pages.length - 1 })];
  if (done) meta.push(t('meta.finished', { n: done }));
  if (started > done) meta.push(t('meta.started', { n: started - done }));
  b.querySelector('.age-meta').textContent = meta.join(' · ');
  b.addEventListener('click', onOpen);
  return b;
}
