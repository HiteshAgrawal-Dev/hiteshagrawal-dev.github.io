// Bookings desk (sample back office). Demo stores rows in localStorage; live version = free online DB + login.
(() => {
  const KEY = 'dm_moves', STATUSES = ['New', 'Survey booked', 'Confirmed', 'Done', 'Review asked'];
  const SAMPLE = [
    { ref: 'DM-SAMPLE-1', name: 'Sample: Ahmed', ph: '+97455500001', home: '4-bed villa', route: 'Al Waab to Al Rayyan', day: '2026-12-28', est: 'QAR 3,000–5,000', status: 'Survey booked', sample: 1 },
    { ref: 'DM-SAMPLE-2', name: 'Sample: Priya', ph: '+97455500002', home: '2-bed flat', route: 'Najma to Lusail', day: '2026-12-22', est: 'QAR 1,000–1,600', status: 'Confirmed', sample: 1 },
    { ref: 'DM-SAMPLE-3', name: 'Sample: John', ph: '+97455500003', home: '3-bed flat', route: 'The Pearl to West Bay', day: '2026-12-12', est: 'QAR 1,500–2,300', status: 'Done', sample: 1 }
  ];
  const load = () => { try { const L = JSON.parse(localStorage.getItem(KEY) || 'null'); if (L) return L; } catch (e) {} localStorage.setItem(KEY, JSON.stringify(SAMPLE)); return SAMPLE.slice(); };
  const save = L => localStorage.setItem(KEY, JSON.stringify(L));
  const esc = s => String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = p => String(p || '').replace(/\D/g, '');
  const waTo = (p, m) => 'https://wa.me/' + num(p) + '?text=' + encodeURIComponent(m);
  const day = d => d ? new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '';
  let L = load();
  function render() {
    const c = s => L.filter(r => r.status === s).length;
    document.getElementById('k-new').textContent = c('New'); document.getElementById('k-sur').textContent = c('Survey booked');
    document.getElementById('k-con').textContent = c('Confirmed'); document.getElementById('k-rev').textContent = c('Review asked');
    document.getElementById('rows').innerHTML = L.map((r, i) => {
      const first = (r.name || '').replace('Sample: ', '').split(' ')[0] || 'there';
      const acts = r.ph ? `<a href="${waTo(r.ph, `Hi ${first}, this is Doha Movers about your move (${r.ref}). When suits you for a quick survey call?`)}" target="_blank" rel="noopener">Message</a>` +
        `<a href="${waTo(r.ph, `Hi ${first}, thank you for moving with Doha Movers. If we did a good job, a short Google review helps other families find us: ${window.REVIEW}`)}" target="_blank" rel="noopener" data-rev="${i}">Ask for review</a>` : '<span class="pill">No number given</span>';
      return `<tr><td>${esc(r.ref)}${r.sample ? ' <span class="pill">sample</span>' : ''}</td><td>${esc(r.name || 'From planner')}<br><small>${esc(r.ph)}</small></td><td>${esc(r.home)}<br><small>${esc(r.route)}</small></td><td>${day(r.day)}</td><td>${esc(r.est)}</td>` +
        `<td><select data-i="${i}" aria-label="Status for ${esc(r.ref)}">${STATUSES.map(s => `<option${s === r.status ? ' selected' : ''}>${s}</option>`).join('')}</select></td><td><div class="acts">${acts}</div></td></tr>`;
    }).join('');
  }
  document.getElementById('rows').addEventListener('change', e => { const i = e.target.dataset.i; if (i != null) { L[i].status = e.target.value; save(L); render(); } });
  document.getElementById('rows').addEventListener('click', e => { const i = e.target.dataset.rev; if (i != null) { L[i].status = 'Review asked'; save(L); setTimeout(render, 50); } });
  render();
})();
