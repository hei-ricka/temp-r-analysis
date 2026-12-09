// App d'analyse hébergée par Birdia (voir la section « Iframe » de https://lib.ui.birdia.fr/)
const APP_ORIGIN = 'https://dev.djwzuyp49kg82.amplifyapp.com';

const $ = (id) => document.getElementById(id);
const dlg = $('dlg'), frame = $('frame'), gate = $('gate'), loader = $('loader'), statusEl = $('status');

let apiKey = '';   // en mémoire uniquement
let address = '';

const STEP_LABELS = { ready: 'Application prête', 'session-created': 'Visite créée', 'pdf-exported': 'PDF exporté', 'pdf-mailed': 'Rapport envoyé par mail' };
const setStatus = (t) => (statusEl.textContent = t);

function openDialog(prefill = '') {
  $('gateAddr').value = prefill || $('gateAddr').value;
  if (!dlg.open) dlg.showModal();
  if (!apiKey) $('apiKey').focus();
}

function start() {
  loader.classList.remove('hide');
  gate.hidden = true;
  frame.hidden = false;
  frame.classList.remove('ready');
  setStatus('Chargement…');
  frame.src = `${APP_ORIGIN}/?parentOrigin=${encodeURIComponent(location.origin)}`;
}

gate.addEventListener('submit', (e) => {
  e.preventDefault();
  apiKey = $('apiKey').value.trim();
  address = $('gateAddr').value.trim();
  if (apiKey) start();
});

// Poignée de main : l'app dit "ready", on répond avec la clé (origine vérifiée des deux côtés)
window.addEventListener('message', (event) => {
  if (event.origin !== APP_ORIGIN || event.source !== frame.contentWindow) return;
  const { type, ...payload } = event.data ?? {};
  if (!type?.startsWith('roof-analyse:')) return;
  const name = type.slice('roof-analyse:'.length);

  if (name === 'ready') {
    frame.contentWindow.postMessage({ type: 'roof-analyse:init', apiKey, ...(address && { address }) }, APP_ORIGIN);
    loader.classList.add('hide');
    frame.classList.add('ready');
  }
  if (name === 'error') {
    setStatus('Erreur : ' + (payload.message ?? 'clé refusée ?'));
    return;
  }
  if (STEP_LABELS[name]) setStatus(STEP_LABELS[name]);
});

// Bouton de secours si l'app ne répond pas
frame.addEventListener('load', () => {
  setTimeout(() => { if (!frame.classList.contains('ready')) setStatus("L'application ne répond pas — vérifie ta connexion"); }, 8000);
});

function reset() {
  frame.src = 'about:blank';
  frame.hidden = true; frame.classList.remove('ready');
  loader.classList.add('hide');
  gate.hidden = false;
  setStatus('Connexion');
}
dlg.addEventListener('close', () => { dlg.classList.remove('full'); reset(); apiKey = ''; $('apiKey').value = ''; });

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-open]')) openDialog();
});
$('addrForm').addEventListener('submit', (e) => { e.preventDefault(); openDialog($('addr').value.trim()); });
$('closeDlg').onclick = () => dlg.close();
$('expand').onclick = () => dlg.classList.toggle('full');
$('peek').onclick = () => { const i = $('apiKey'); i.type = i.type === 'password' ? 'text' : 'password'; };
dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
