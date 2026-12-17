import { diagramPlaces, pointForPosition } from './location-adapter.js';

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const initialView = {...pointForPosition(13.69, 100.59), zoom: .43};
const arrows = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]};

export function mapView({icon, esc}) {
  const marks = diagramPlaces.map(place => {
    const {x, y} = place.point;
    return `<g class="loc-landmark" data-kind="${place.condo ? 'condo' : 'map'}" transform="translate(${x} ${y})">
      <g class="loc-map-label"><circle r="4"/><text x="8" y="4">${esc(place.name)}</text></g>
    </g>`;
  }).join('');
  return `<div class="loc-map" id="loc-map" data-mode="map" tabindex="0" role="group" aria-label="แผนที่จำลอง ใช้ปุ่มลูกศรเลื่อนและกด Enter เพื่อเลือกจุดกึ่งกลาง">
    <svg class="loc-world" aria-hidden="true" preserveAspectRatio="none">
      <defs><pattern id="loc-grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M32 0H0v32" fill="none" stroke="#dfdfe9" vector-effect="non-scaling-stroke"/>
      </pattern></defs>
      <rect class="loc-grid" fill="url(#loc-grid)"/>
      ${marks}
    </svg>
    <span class="loc-crosshair" aria-hidden="true"></span>
    <span class="loc-center-pin" hidden>${icon('pin')}</span>
    <div class="loc-map-controls" role="group" aria-label="ควบคุมแผนที่">
      <button type="button" data-loc="zoom-in" aria-label="ซูมเข้า">+</button>
      <button type="button" data-loc="zoom-out" aria-label="ซูมออก">−</button>
      <button type="button" data-loc="expand" aria-label="ขยายแผนที่" aria-expanded="false">
        <svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4H4v4m12-4h4v4M4 16v4h4m12-4v4h-4"/></svg>
      </button>
    </div>
    <small class="loc-map-tag">แผนที่จำลอง</small>
  </div>`;
}

export function installMap(map, choosePoint) {
  const world = map.querySelector('.loc-world');
  const grid = world.querySelector('.loc-grid');
  const labels = world.querySelectorAll('.loc-map-label');
  const marker = map.querySelector('.loc-center-pin');
  const zoomIn = map.querySelector('[data-loc="zoom-in"]');
  const zoomOut = map.querySelector('[data-loc="zoom-out"]');
  const expand = map.querySelector('[data-loc="expand"]');
  let view = {...initialView};
  let selected = null;
  let drag;

  function paint() {
    const width = Math.max(1, map.clientWidth);
    const height = Math.max(1, map.clientHeight);
    const mapWidth = width / view.zoom;
    const mapHeight = height / view.zoom;
    const left = view.x - mapWidth / 2;
    const top = view.y - mapHeight / 2;
    world.setAttribute('viewBox', [left, top, mapWidth, mapHeight].join(' '));
    grid.setAttribute('x', left);
    grid.setAttribute('y', top);
    grid.setAttribute('width', mapWidth);
    grid.setAttribute('height', mapHeight);
    for (const label of labels) label.setAttribute('transform', `scale(${1 / view.zoom})`);
    if (selected) {
      marker.style.left = `${(selected.x - left) * view.zoom}px`;
      marker.style.top = `${(selected.y - top) * view.zoom}px`;
    }
    marker.hidden = !selected;
    zoomIn.disabled = view.zoom >= 5;
    zoomOut.disabled = view.zoom <= .28;
  }
  function pan(x, y) {
    view = {...view, x, y};
    paint();
  }
  function zoom(factor) {
    view.zoom = clamp(view.zoom * factor, .28, 5);
    paint();
  }

  const resize = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(paint) : null;
  resize?.observe(map);
  zoomIn.addEventListener('click', () => zoom(1.45));
  zoomOut.addEventListener('click', () => zoom(1 / 1.45));
  expand.addEventListener('click', () => {
    const expanded = map.classList.toggle('loc-map-expanded');
    expand.setAttribute('aria-expanded', String(expanded));
    expand.setAttribute('aria-label', expanded ? 'ย่อแผนที่' : 'ขยายแผนที่');
    paint();
  });

  map.addEventListener('pointerdown', event => {
    if (event.button !== 0 || event.target.closest('button') || drag) return;
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, start: view, moved: false};
    map.setPointerCapture?.(event.pointerId);
  });
  map.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const x = event.clientX - drag.x;
    const y = event.clientY - drag.y;
    if (Math.hypot(x, y) > 6) drag.moved = true;
    if (drag.moved) pan(drag.start.x - x / view.zoom, drag.start.y - y / view.zoom);
  });
  map.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) {
      const bounds = map.getBoundingClientRect();
      choosePoint({
        x: view.x + (event.clientX - bounds.left - bounds.width / 2) / view.zoom,
        y: view.y + (event.clientY - bounds.top - bounds.height / 2) / view.zoom,
      });
    }
    drag = undefined;
  });
  map.addEventListener('pointercancel', () => { drag = undefined; });
  map.addEventListener('keydown', event => {
    if (event.target !== map) return;
    const direction = arrows[event.key];
    if (direction) {
      event.preventDefault();
      pan(view.x + direction[0] * 32 / view.zoom, view.y + direction[1] * 32 / view.zoom);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      choosePoint({x: view.x, y: view.y});
    }
  });
  paint();

  return {
    show(point, {mark = true, zoom: level, area = false} = {}) {
      selected = mark ? point : null;
      if (point) view = {...point, zoom: level ?? view.zoom};
      map.classList.toggle('loc-map-area', area);
      paint();
    },
    setMode(mode) {
      map.dataset.mode = mode;
      map.setAttribute('aria-label', mode === 'condo'
        ? 'แผนที่จำลอง ใช้ปุ่มลูกศรเพื่อเลื่อนดู'
        : 'แผนที่จำลอง ใช้ปุ่มลูกศรเลื่อนและกด Enter เพื่อเลือกจุดกึ่งกลาง');
    },
    disconnect() { resize?.disconnect(); }
  };
}
