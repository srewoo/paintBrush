// The bookshelf side of the app: the welcome screen with its age cards, the "All pages" grid, the
// "My finished pages" gallery, and clearing a whole age group.
import { GROUPS } from './data.js';
import { openGrid } from './gallery.js';
import { ageCard } from './home.js';
import { askConfirm } from './controls.js';
import { sfx } from './sound.js';
import { t } from './i18n.js';

const $ = (id) => document.getElementById(id);

// ctx: { state, key(i, g), ageLabel(g), titleOf(page), thumb(g, i), gate(), turn(i), openGroup(g, i),
//        open() -> { group, index }, reshow() }
export function initShelf(ctx) {
  const { state, key, ageLabel, titleOf, thumb } = ctx;
  const finishedIn = (g) => g.pages.filter((_, i) => i && state.finished[key(i, g)]).length;

  function goHome() {
    // Welcome cards show each group's first page, with colours the child already added.
    $('ages').replaceChildren(...GROUPS.map((g) => ageCard(g, {
      label: ageLabel(g), art: thumb(g, 1), onOpen: () => ctx.openGroup(g),
      started: g.pages.filter((_, i) => i && state.hasWork(key(i, g))).length, done: finishedIn(g),
    })));
    const count = GROUPS.reduce((n, g) => n + finishedIn(g), 0);
    $('gallery').querySelector('.lbl').textContent = count ? t('home.galleryN', { n: count }) : t('home.gallery');
    $('app').hidden = true;
    $('welcome').hidden = false;
  }

  function openAllPages() {
    const { group, index } = ctx.open();
    $('clearAll').hidden = false;
    openGrid(t('grid.title', { age: ageLabel(group) }), group.pages.map((p, i) => ({
      svg: thumb(group, i), label: i ? `${i}. ${titleOf(p)}` : t('cover'),
      finished: state.finished[key(i, group)], current: i === index, open: () => ctx.turn(i),
    })));
  }
  $('gridBtn').addEventListener('click', openAllPages);

  // Clear every page in this age group: grown-up check (if locked) + a second confirmation.
  $('clearAll').addEventListener('click', async () => {
    const { group } = ctx.open();
    $('grid').close();
    const message = t('confirm.clearAll', { n: group.pages.length - 1, age: ageLabel(group) });
    const agreed = (!state.settings.locked || await ctx.gate())
      && await askConfirm($('confirmDlg'), message, { yes: t('confirm.yes'), no: t('confirm.keep') });
    if (agreed) {
      state.clearPages(group.pages.map((_, i) => key(i, group)));
      sfx.erase();
      ctx.reshow();
    }
    openAllPages();
  });

  $('gallery').addEventListener('click', () => {
    $('clearAll').hidden = true;
    const items = GROUPS.flatMap((g) => g.pages
      .map((p, i) => ({ p, i }))
      .filter(({ i }) => i && state.finished[key(i, g)])
      .map(({ p, i }) => ({ svg: thumb(g, i), label: `${ageLabel(g)} · ${titleOf(p)}`, finished: true, open: () => ctx.openGroup(g, i) })));
    openGrid(t('home.gallery'), items, t('gallery.empty'));
  });

  return { goHome };
}
