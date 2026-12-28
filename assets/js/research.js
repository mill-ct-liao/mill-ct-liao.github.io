// Keep the bibliography complete and usable when scripting is disabled.
const filters = document.querySelector('.filters');
if (filters) {
  const papers = Array.from(document.querySelectorAll('#publications article'));
  const controls = filters.querySelectorAll('button');
  for (const button of controls) {
    button.addEventListener('click', () => {
      const mode = button.dataset.filter;
      for (const control of controls) control.setAttribute('aria-pressed', String(control === button));
      let total = 0;
      for (const paper of papers) {
        paper.hidden = mode === 'first' && !paper.hasAttribute('data-first');
        if (!paper.hidden) total++;
      }
      document.querySelector('.heading [role=status]').textContent = total + ' papers shown';
    });
  }
  filters.hidden = false;
}

// Project two Gaussian peaks and a valley. Paint the mesh from back to front.
function drawSurface(svg) {
  function add(tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
    svg.append(el);
    return el;
  }
  const path = (d, color, width, extras = {}) =>
    add('path', {d, fill: 'none', stroke: color, 'stroke-width': width, ...extras});
  const point = (u,v) => {
    const hill = (x,y,w,h) => Math.exp(-(((u-x)/w)**2 + ((v-y)/h)**2));
    const height = 152*hill(.66,.32,.22,.26) + 96*hill(.27,.66,.19,.23)
                 - 34*hill(.54,.66,.19,.24) + 16*Math.cos(5*u+3*v);
    return [15+314*u+136*v, 153-70*u+149*v-.92*height];
  };
  const xy = ([x,y]) => x.toFixed(2)+','+y.toFixed(2);
  const sea = '#116e63';
  const clay = '#d16232';
  for (let i=0; i<23; i++) {
    for (let j=0; j<14; j++) {
      if ((i*19-215)**2/52000 + (j*19-124)**2/21500 < 1)
        add('circle', {cx: 30+i*19, cy: 22+j*19, r: .85, fill: '#aac4bb'});
    }
  }
  const rows = 40, columns = 58;
  let prev;
  for (let i=0; i<=rows; i++) {
    const row = Array.from({length:columns+1}, (_,j) => xy(point(j/columns,i/rows)));
    if (prev) {
      const outline = 'M'+row.join('L')+'L'+[...prev].reverse().join('L')+'Z';
      path(outline, 'none', 0, {fill:'#fcfcf9'});
      path(outline, 'none', 0, {fill:sea, opacity:.035+.145*Math.sin(Math.PI*i/rows)});
      path(row.map((p,j)=>'M'+prev[j]+'L'+p).join(''),sea,.76,{opacity:.58});
    }
    path('M'+row.join('L'),sea,.93,{opacity:.85});
    prev=row;
  }
  // A path through the representation space, with three sampled states.
  const trajectory = 'M87 172 C110 76 158 63 221 118 S329 204 395 95';
  path(trajectory, '#fffdf6', 5);
  path(trajectory, clay, 2.8);
  for (const [cx,cy] of [[87,172],[221,118],[395,95]]) {
    add('circle',{cx,cy,r:6,stroke:'#fcfcf9','stroke-width':2.25,fill:clay});
  }
}
const surface = document.querySelector('#surface');
if (surface) drawSurface(surface);

const viewer = document.querySelector('#figure-viewer');
if (viewer && viewer.showModal) {
  for (const preview of document.querySelectorAll('.preview')) {
    preview.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const figure = viewer.querySelector('img');
      figure.src = preview.href;
      figure.alt = preview.querySelector('img').alt;
      viewer.querySelector('#figure-name').textContent = preview.closest('article').querySelector('h3').textContent;
      viewer.querySelector('.original').href = preview.href;
      viewer.showModal();
    });
  }
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
}
