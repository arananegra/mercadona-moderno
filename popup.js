const $ = id => document.getElementById(id);

function showStatus(s) {
  const el = $('status');
  if (!s) { el.textContent = 'Catálogo de fotos: se descargará al ver un listado.'; return; }
  if (s.state === 'building') {
    el.textContent = `Descargando catálogo… ${s.done}/${s.total || '?'}`;
    $('rebuild').disabled = true;
    return;
  }
  $('rebuild').disabled = false;
  const d = new Date(s.at).toLocaleDateString('es-ES');
  el.textContent = `Catálogo: ${s.count} productos (actualizado ${d}).`;
}

chrome.storage.local.get({ enabled: true, photos: true, catalogStatus: null }, s => {
  $('enabled').checked = s.enabled;
  $('photos').checked = s.photos;
  showStatus(s.catalogStatus);
});

$('enabled').addEventListener('change', e => chrome.storage.local.set({ enabled: e.target.checked }));
$('photos').addEventListener('change', e => chrome.storage.local.set({ photos: e.target.checked }));

$('rebuild').addEventListener('click', () => {
  $('rebuild').disabled = true;
  chrome.runtime.sendMessage({ type: 'rebuild' });
});

chrome.storage.onChanged.addListener(c => {
  if (c.catalogStatus) showStatus(c.catalogStatus.newValue);
});
