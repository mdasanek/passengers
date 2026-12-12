const select = selector => document.querySelector(selector);
const viewer = select('dialog');
let currentProject;
let index;

function linkTo(anchor, url) {
  if (!url) {
    anchor.setAttribute('aria-disabled', 'true');
    anchor.title = 'Coming soon';
    return;
  }
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
}

document.querySelectorAll('[data-link]').forEach(a => linkTo(a, links[a.dataset.link]));

function showImage(position) {
  const { images, name } = currentProject;
  index = (position + images.length) % images.length;
  const [file, , alt] = images[index];
  select('#slide').src = 'assets/' + file;
  select('#slide').alt = alt;
  select('#caption').textContent = name + ' (' + (index + 1) + '/' + images.length + ')';
}

function openGallery(project, position) {
  currentProject = project;
  showImage(position);
  viewer.showModal();
}

select('#previous').onclick = () => showImage(index - 1);
select('#next').onclick = select('#slide').onclick = () => showImage(index + 1);
select('#close').onclick = () => viewer.close();
viewer.onkeydown = event => {
  if (event.key === 'ArrowLeft') showImage(index - 1);
  if (event.key === 'ArrowRight') showImage(index + 1);
};

function enableDrag(track) {
  let start, offset, moved;
  track.onpointerdown = event => {
    if (event.button !== 0 || event.pointerType !== 'mouse') return;
    start = event.clientX;
    offset = track.scrollLeft;
    moved = false;
  };
  track.onpointermove = event => {
    if (start == null || !event.buttons) return;
    const delta = start - event.clientX;
    if (!moved && Math.abs(delta) < 5) return;
    moved = true;
    track.setPointerCapture(event.pointerId);
    track.classList.add('dragging');
    track.scrollLeft = offset + delta;
  };
  track.onpointerup = track.onpointercancel = track.onlostpointercapture = () => {
    start = null;
    track.classList.remove('dragging');
  };
  track.onpointerleave = () => { if (!moved) start = null; };
  track.addEventListener('click', event => {
    if (moved && event.detail) event.stopPropagation();
  }, true);
}

function element(tag, parent, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  parent.append(node);
  return node;
}

for (const project of projects) {
  const row = element('article', select('#projects'), '', 'project');
  const details = element('div', row, '', 'details');
  element('h2', details, project.name);
  element('span', details, project.industry);
  element('span', details, project.location);
  element('span', details, project.weeks + ' weeks');
  if (!project.url && project.images.length) {
    element('button', details, 'View Case', 'view').onclick = () => openGallery(project, 0);
  } else {
    linkTo(element('a', details, 'View Case', 'view'), project.url);
  }
  const track = element('div', row, '', 'gallery');
  enableDrag(track);
  if (!project.images.length) {
    track.setAttribute('aria-hidden', 'true');
    for (const width of [420, 240, 420, 240, 420]) {
      element('div', track).style.width = width + 'px';
    }
  }
  project.images.forEach(([file, width, description], position) => {
    const item = element('button', track);
    item.style.width = width + 'px';
    item.onclick = () => openGallery(project, position);
    const picture = element('img', item);
    picture.alt = project.name + ' — ' + description;
    picture.src = 'assets/' + file;
  });
}
