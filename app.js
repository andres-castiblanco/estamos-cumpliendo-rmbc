const fmtMoney = value => new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0, notation: value >= 1e9 ? 'compact' : 'standard' }).format(value || 0);
const pct = value => `${Math.round((value || 0) * 100)}%`;
const uImg = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=80`;
// Imagen genérica por hecho metropolitano (respaldo si falla la imagen específica del proyecto).
const themeImages = {
  'Movilidad': uImg('1473448912268-2022ce9509d8'),
  'Seguridad Alimentaria': uImg('1488459716781-31db52582fe9'),
  'Medio Ambiente': uImg('1473445361085-b9a07f55608b'),
  'Seguridad Integral': uImg('1453873531674-2151bcd01707')
};
// Imagen única por proyecto, coherente con su hecho metropolitano.
const projectImages = {
  'Estrategia para el Sistema de Abastecimiento Regional Alimentario - SARA': uImg('1542838132-92c53300491e'),
  'Proyecto Compramos Tu Cosecha Regional': uImg('1500937386664-56d1dfef3854'),
  'Proyecto Jóvenes a la E Regional': 'https://www.soachaeducativa.edu.co/wp-content/uploads/2024/11/JAE-Region.jpg',
  'Placas huellas Soacha': 'https://soachailustrada.com/wp-content/uploads/2019/04/vereda-alto-del-cabra-soacha.jpg',
  'Asociaciones que nutren nuestra región - Asohofrucol': uImg('1610832958506-aa56368176cf'),
  'Proyecto de restauración': uImg('1542601906990-b4d3fb778b09'),
  'Sistema Integral de Emergencias y Seguridad en Soacha C3': uImg('1557597774-9d273605dfa9'),
  'Fortalecimiento de los procesos de acceso a la justicia: optimización tecnológica para la investigación judicial – URI': uImg('1589829545856-d10d557cf95f'),
  'Línea 3 del metro': 'https://bogota.gov.co/sites/default/files/styles/1050px/public/2025-01/metro-de-bogota-1-1.png',
  'Fase IV de TransMilenio en el municipio de Soacha': 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTtQUvWRs-Hxnov0-7tAuPsu--n_ASDYcdD2Mm079dWO7lHh_DGLvb3EzPP&s=10',
  'Intercambiador Calle 80': 'https://regionmetropolitana.gov.co/sites/default/files/styles/1270x430/public/noticias/2025-07/1.-intercambiador-calle-80.jpeg?h=c673cd1c&itok=QJdwHrzb',
  'Fortalecimiento de agua potable y el saneamiento básico': uImg('1538300342682-cf57afb97285')
};

document.addEventListener('DOMContentLoaded', () => {
  const theme = document.querySelector('#theme-filter');
  const place = document.querySelector('#place-filter');
  const grid = document.querySelector('#projects-grid');
  const count = document.querySelector('#results-count');
  const data = PROJECTS_DATA;
  let mapFilter = 'todos';
  const themes = [...new Set(data.map(p => p.hecho))].sort();
  const places = [...new Set(data.map(p => p.municipio))].sort();
  theme.insertAdjacentHTML('beforeend', themes.map(value => `<option value="${value}">${value}</option>`).join(''));
  place.insertAdjacentHTML('beforeend', places.map(value => `<option value="${value}">${value}</option>`).join(''));

  function renderKpis() {
    const total = data.reduce((sum, p) => sum + p.valor, 0);
    const avg = data.reduce((sum, p) => sum + p.avanceFisico, 0) / data.length;
    document.querySelector('#kpi-grid').innerHTML = [
      ['Proyectos reportados', data.length], ['Valor total reportado', fmtMoney(total)], ['Avance físico promedio', pct(avg)], ['Hechos metropolitanos', themes.length]
    ].map(([label, value]) => `<article class="kpi"><span>${label}</span><strong>${value}</strong></article>`).join('');
  }
  function render() {
    const matchesMap = p => mapFilter === 'todos' || (mapFilter === 'bogota' && p.municipio.includes('Bogotá')) || (mapFilter === 'soacha' && p.municipio.includes('Soacha')) || (mapFilter === 'regional' && p.municipio.includes('Ámbito regional'));
    const filtered = data.filter(p => (theme.value === 'todos' || p.hecho === theme.value) && (place.value === 'todos' || p.municipio === place.value) && matchesMap(p));
    count.textContent = `${filtered.length} ${filtered.length === 1 ? 'proyecto encontrado' : 'proyectos encontrados'}`;
    grid.innerHTML = filtered.map(p => `<article class="project-card"><img class="card-image" src="${projectImages[p.nombre] || themeImages[p.hecho]}" alt="Imagen del proyecto ${p.nombre}" loading="lazy" onerror="this.onerror=null;this.src='${themeImages[p.hecho]}'"><div class="card-top"><span class="tag">${p.hecho}</span><h3>${p.nombre}</h3><p class="place"><i class="fa-solid fa-location-dot"></i> ${p.municipio}</p></div><div class="progress-block"><div class="progress-label"><span>Avance físico</span><span>${pct(p.avanceFisico)}</span></div><div class="progress-track"><i style="width:${Math.min(100, p.avanceFisico * 100)}%"></i></div><div class="project-meta"><div><span>Valor total</span><strong>${fmtMoney(p.valor)}</strong></div><div><span>Avance financiero</span><strong>${pct(p.avanceFinanciero)}</strong></div></div></div><details class="card-details"><summary>Ver información del proyecto</summary><p><strong>Entidad ejecutora:</strong> ${p.ejecutora || 'No reportada'}</p><p>${p.estado}</p>${p.secop ? `<a href="${p.secop}" target="_blank" rel="noopener">Consultar proceso <i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ''}</details></article>`).join('') || '<p>No hay proyectos que coincidan con los filtros seleccionados.</p>';
  }
  function resetMap() { mapFilter = 'todos'; document.querySelectorAll('[data-map-filter]').forEach(node => node.setAttribute('aria-pressed', 'false')); }
  theme.addEventListener('change', render);
  place.addEventListener('change', () => { resetMap(); render(); });
  document.querySelector('#clear-filters').addEventListener('click', () => { theme.value = 'todos'; place.value = 'todos'; resetMap(); render(); });
  function selectMapTerritory(node) {
    const nextFilter = node.dataset.mapFilter;
    const active = mapFilter === nextFilter;
    resetMap();
    if (!active) { mapFilter = nextFilter; node.setAttribute('aria-pressed', 'true'); place.value = 'todos'; }
    render(); document.querySelector('#proyectos').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  document.querySelectorAll('[data-map-filter]').forEach(node => {
    node.addEventListener('click', () => selectMapTerritory(node));
    node.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); selectMapTerritory(node); } });
  });
  const menu = document.querySelector('#main-nav'); const button = document.querySelector('#menu-button');
  button.addEventListener('click', () => { const open = menu.classList.toggle('open'); button.setAttribute('aria-expanded', open); });
  menu.addEventListener('click', () => { menu.classList.remove('open'); button.setAttribute('aria-expanded', 'false'); });
  renderKpis(); render();
});
