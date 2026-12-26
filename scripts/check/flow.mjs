// Animasi alur pesanan di laporan contoh, dan kemunculan dua bagian di atasnya.
import { check, isVisible, openPage, sleep } from './helpers.mjs';

const fills = (page, flow) => page.$$eval(`${flow} .fill`, (els) => els.map((e) => Number(getComputedStyle(e).opacity)));
const settled = (page, sel) =>
  page.waitForFunction((s) => [...document.querySelectorAll(s)].every((e) => e.getAnimations({ subtree: true }).every((a) => a.playState === 'finished')), { timeout: 15000 }, sel);
const show = (page, sel) => page.evaluate((s) => document.querySelector(s).scrollIntoView({ block: 'center', behavior: 'instant' }), sel);

check('flow', async () => {
  const bad = [];
  for (const [width, height, flow] of [[1440, 900, '.flow.wide'], [390, 844, '.flow.tall']]) {
    const done = async (page, label) => {
      const f = await fills(page, flow);
      if (f.length !== 4 || f.some((o) => o !== 1)) bad.push(`${width} ${label}: kotak bertanda ${f}`);
      if (Number(await page.$eval(`${flow} .token`, (e) => getComputedStyle(e).opacity)) !== 0) bad.push(`${width} ${label}: label masih terlihat`);
      const flags = await page.$$eval(`${flow} .flag`, (els) => els.filter((e) => getComputedStyle(e).opacity === '1').length);
      if (flags !== 4) bad.push(`${width} ${label}: ${flags} tulisan perlu diperbaiki`);
    };

    const page = await openPage('/', { width, height });
    await show(page, flow);
    await sleep(150);
    const early = await fills(page, flow);
    if (early.some((o) => o > 0.5)) bad.push(`${width}: kotak sudah berwarna sebelum dilewati (${early})`);
    await settled(page, flow);
    await done(page, 'selesai');

    if (!(await isVisible(page, '.replay'))) bad.push(`${width}: tombol putar ulang tidak terlihat`);
    for (let i = 0; i < 3; i++) await page.click('.replay');
    await sleep(100);
    if ((await fills(page, flow)).some((o) => o > 0.5)) bad.push(`${width}: tombol tidak memutar ulang`);
    await settled(page, flow);
    await done(page, 'putar ulang');

    for (const sel of ['.layers', '.depth']) {
      await show(page, sel);
      await sleep(80);
      const moved = await page.$eval(sel, (e) => e.getAnimations({ subtree: true }).length);
      if (!moved) bad.push(`${width}: ${sel} tidak beranimasi`);
      await settled(page, sel);
      const hidden = await page.$$eval(`${sel} > *`, (els) => els.filter((e) => getComputedStyle(e).opacity !== '1').length);
      if (hidden) bad.push(`${width}: ${hidden} isi ${sel} belum terlihat penuh`);
      await page.evaluate(() => scrollTo(0, 0));
      await sleep(80);
      await show(page, sel);
      await sleep(80);
      const again = await page.$eval(sel, (e) => e.getAnimations({ subtree: true }).filter((a) => a.playState === 'running').length);
      if (again) bad.push(`${width}: ${sel} beranimasi lagi`);
    }
    if (page.errors.length) bad.push(`${width}: ${page.errors}`);

    const calm = await openPage('/', { width, height, reduced: true });
    await show(calm, flow);
    await sleep(300);
    await done(calm, 'gerak dikurangi');
    if (await isVisible(calm, '.replay')) bad.push(`${width} gerak dikurangi: tombol harus tersembunyi`);
    const running = await calm.evaluate(() => document.getAnimations().length);
    if (running) bad.push(`${width} gerak dikurangi: ${running} animasi berjalan`);
  }
  return bad;
});
