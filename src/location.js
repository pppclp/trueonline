import { thaiText } from './typography.js';
import {
  demoCoverage, findPlaces, fullAddress, houseNumber, placeById,
  placesNearPoint, pointForPosition, postcode, postcodeOnly, searchable,
} from './location-adapter.js';
import { installMap, mapView } from './location-map.js';
import './location-journey.css';

const button = (action, label, secondary = false) =>
  `<button type="button" class="btn${secondary ? ' secondary' : ''}" data-loc="${action}">${label}</button>`;
const placeholder = mode => mode === 'condo' ? 'ชื่อคอนโดหรือโครงการ' : 'ที่อยู่หรือรหัสไปรษณีย์';
let disconnectMap;

function searchView(ctx) {
  const {s, esc, icon} = ctx;
  const mode = s.locationMode === 'condo' ? 'condo' : 'map';
  return `<h2>อยากติดตั้งเน็ตที่ไหน?</h2><div class="loc-card loc-picker">
      <div class="loc-tabs" role="group" aria-label="วิธีค้นหา">
        <button type="button" data-loc="mode-map" aria-pressed="${mode === 'map'}">${icon('pin')}ค้นหาที่อยู่</button>
        <button type="button" data-loc="mode-condo" aria-pressed="${mode === 'condo'}">${icon('building')}ค้นหาคอนโด</button>
      </div>
      <div class="loc-field">${icon('search')}
        <input class="input" type="search" id="query" aria-label="${placeholder(mode)}" placeholder="${placeholder(mode)}"
          autocomplete="off" enterkeyhint="search" maxlength="140" value="${esc(s.query || '')}" aria-controls="loc-results">
        <button type="button" class="loc-clear" data-loc="clear" aria-label="ล้างคำค้น" hidden>${icon('close')}</button>
      </div>
      <div id="loc-results" aria-live="polite"></div>
      <div class="loc-preview">
        ${mapView(ctx)}
        <div class="loc-map-actions">
        <button type="button" class="loc-link" data-loc="gps">${icon('pin')} ใช้ตำแหน่งปัจจุบัน</button>
        <span id="loc-status" class="loc-status" role="status"></span>
        </div>
      </div>
      <div id="loc-summary" aria-live="polite"></div>
      <button type="button" class="btn" data-loc="confirm" disabled>ยืนยันตำแหน่งติดตั้ง</button>
    </div>`;
}

function resultView({ s, esc, icon }) {
  if (s.checking) return `<div class="loc-card loc-verdict" role="status"><div class="motion-location-pulse">${icon('pin')}</div><h2>กำลังตรวจสอบความพร้อมติดตั้งในพื้นที่ของคุณ</h2></div>`;
  const ok = s.coverage === 'available';
  const title = ok ? 'ข่าวดี! บ้านคุณพร้อมติดตั้ง' : s.coverage === 'unavailable' ? 'พื้นที่นี้ยังไม่พร้อมติดตั้งในขณะนี้' : 'ขอสำรวจพื้นที่เพิ่มเติมอีกเล็กน้อย';
  return `<div class="loc-card loc-verdict"><div class="result-icon ${ok ? '' : 'warning'}">${icon(ok ? 'check' : 'pin')}</div>
    <h2>${thaiText(title, esc)}</h2><p>${esc(s.address)}</p><small>ผลตรวจจำลองสำหรับการทดลองสมัคร</small>
    <div class="actions">${ok ? button('next', 'ดำเนินการต่อ') : button('help', 'ให้เจ้าหน้าที่ช่วยตรวจสอบ')}${button('change','เปลี่ยนตำแหน่งติดตั้ง',true)}</div>
  </div>`;
}

export function renderLocation(page, ctx) {
  return `<section id="loc-journey" class="loc-journey">${page === 13 ? resultView(ctx) : searchView(ctx)}</section>`;
}

function invalidateCoverage(s) {
  s.coverage = '';
  s.date = '';
  s.slot = '';
  s.terms = false;
  s.order = '';
  s.pinConfirmed = false;
}

function clearLocation(s) {
  invalidateCoverage(s);
  s.address = '';
  s.sampleAddress = '';
  s.postal = '';
  s.locPlaceId = '';
  s.locPendingPin = false;
  s.locationSource = '';
  s.detail = '';
  delete s.geo;
  delete s.point;
}

function setLocation(s, {source, address, place, point, pending = false, postal = place?.zip || ''}) {
  const geo = s.geo;
  clearLocation(s);
  if (source === 'gps') s.geo = geo;
  s.locationSource = source;
  s.address = address;
  s.sampleAddress = source === 'catalog' && place ? `${place.name} · ${fullAddress(place)}` : '';
  s.postal = postal;
  s.locPlaceId = place?.id || '';
  s.locPendingPin = pending;
  s.point = point;
}

function installSearch(ctx, root) {
  const {s, esc, icon, save} = ctx;
  const input = root.querySelector('#query');
  const results = root.querySelector('#loc-results');
  const summary = root.querySelector('#loc-summary');
  const status = root.querySelector('#loc-status');
  const gps = root.querySelector('[data-loc="gps"]');
  const confirm = root.querySelector('[data-loc="confirm"]');
  const clear = root.querySelector('[data-loc="clear"]');
  const mode = () => s.locationMode === 'condo' ? 'condo' : 'map';
  const map = installMap(root.querySelector('#loc-map'), choosePoint);
  let timer;
  let gpsRequest = 0;
  let gpsView = s.locationSource === 'gps';
  let lastMatches = [];
  disconnectMap = () => {
    clearTimeout(timer);
    map.disconnect();
  };

  function showSummary() {
    const place = placeById(s.locPlaceId);
    confirm.disabled = !s.address || s.locPendingPin || Boolean(input.value.trim());
    if (!s.address) { summary.replaceChildren(); return; }
    const address = place ? fullAddress(place) : '';
    const detail = s.locPendingPin ? 'เลือกจุดติดตั้งบนแผนที่' : address;
    summary.innerHTML = `<div class="loc-picked">${icon(place?.condo ? 'building' : 'pin')}<div>
      <strong>${esc(place && s.locationSource === 'catalog' ? s.address.split(' · ')[0] : s.address)}</strong>
      ${detail ? `<p>${esc(detail)}</p>` : ''}
    </div></div>${s.locPendingPin ? '' : `<details class="loc-extra">
      <summary>เพิ่มรายละเอียด (ถ้ามี)</summary>
      <input class="input" id="loc-detail" maxlength="120" autocomplete="off" value="${esc(s.detail || '')}"
        aria-label="${place?.condo || mode() === 'condo' ? 'อาคาร ชั้น และห้อง' : 'บ้านเลขที่หรือจุดสังเกต'}"
        placeholder="${place?.condo || mode() === 'condo' ? 'อาคาร ชั้น หรือห้อง' : 'บ้านเลขที่หรือจุดสังเกต'}">
    </details>`}`;
  }

  function renderSuggestions(matches, query = '', nearby = false) {
    lastMatches = matches;
    if (!matches.length) {
      const canUseManual = !postcodeOnly(query) && [...(query.match(/\p{L}/gu) || [])].length >= 3;
      results.innerHTML = `<p class="loc-empty">ไม่พบสถานที่ ลองค้นหาด้วยชื่ออื่น</p>${canUseManual
        ? `<button type="button" class="loc-link" data-loc="manual">${mode() === 'condo' ? 'ใช้ชื่อคอนโดที่กรอก' : 'ใช้ที่อยู่ที่กรอก'}</button>` : ''}`;
      return;
    }
    const number = mode() === 'condo' ? '' : houseNumber(query);
    results.innerHTML = `<p class="loc-results-label">${nearby ? 'คอนโดใกล้ตำแหน่งของคุณ' : 'คำแนะนำการค้นหา'} <span>· ข้อมูลจำกัด</span></p>
      <div class="loc-results-list">${matches.map(place =>
        `<button type="button" class="loc-result" data-place="${place.id}">
          ${icon(place.condo ? 'building' : 'pin')}<span><strong>${esc(number && !place.condo ? `${number} ${place.name}` : place.name)}</strong>
          <small>${esc(fullAddress(place))}</small></span>
        </button>`).join('')}</div>`;
  }

  function searchNow() {
    if (!root.isConnected) return;
    const query = input.value.trim();
    if (!searchable(query)) { lastMatches = []; results.replaceChildren(); return; }
    renderSuggestions(findPlaces(query, mode() === 'condo'), query);
  }

  function cancelGps() {
    gpsRequest += 1;
    gps.disabled = false;
    status.textContent = '';
  }

  function resetSearch() {
    clearTimeout(timer);
    s.query = '';
    input.value = '';
    clear.hidden = true;
    results.replaceChildren();
    lastMatches = [];
  }

  function selectSuggestion(place) {
    const query = input.value.trim();
    const number = mode() === 'condo' || place.condo ? '' : houseNumber(query);
    const name = number ? `${number} ${place.name}` : place.name;
    const pending = mode() === 'map' && postcodeOnly(query);
    cancelGps();
    gpsView = false;
    setLocation(s, {source: 'catalog', address: `${name} · ${fullAddress(place)}`, place, point: place.point, pending});
    resetSearch();
    map.show(place.point, {mark: !pending, zoom: pending ? 1.2 : 2.2, area: pending});
    showSummary();
    confirm.disabled ? root.querySelector('#loc-map').focus({preventScroll: true}) : confirm.focus({preventScroll: true});
    save();
  }

  function choosePoint(point) {
    if (mode() === 'condo') return;
    const nearby = !gpsView ? placesNearPoint(point, false, 30)[0] : undefined;
    cancelGps();
    setLocation(s, {source: 'map', address: nearby ? `จุดที่เลือกใกล้${nearby.name}` : 'จุดที่เลือกบนแผนที่', place: nearby, point});
    resetSearch();
    map.show(point);
    showSummary();
    save();
  }

  function useCurrentLocation() {
    if (gps.disabled) return;
    const request = ++gpsRequest;
    gps.disabled = true;
    status.textContent = 'กำลังค้นหาตำแหน่ง…';
    setTimeout(() => {
      if (!root.isConnected || request !== gpsRequest) return;
      // Use the local catalog instead of requesting the visitor's GPS position.
      const {lat: latitude, lng: longitude} = placeById('samyan');
      cancelGps();
      resetSearch();
      gpsView = true;
      const point = pointForPosition(latitude, longitude);
      if (mode() === 'condo') {
        clearLocation(s);
        map.show(point, {mark: false, zoom: 1.4});
        const nearby = placesNearPoint(point, true, 160);
        if (nearby.length) renderSuggestions(nearby, '', true);
        else status.textContent = 'ไม่พบคอนโดใกล้ตำแหน่งนี้ในรายการ';
      } else {
        s.geo = {latitude, longitude};
        setLocation(s, {source: 'gps', address: 'ตำแหน่งปัจจุบัน', point});
        map.show(point, {zoom: 3});
      }
      showSummary();
      save();
    }, 300);
  }

  function updateSearch() {
    cancelGps();
    s.query = input.value;
    confirm.disabled = !s.address || s.locPendingPin || Boolean(input.value.trim());
    clear.hidden = !input.value;
    clearTimeout(timer);
    results.replaceChildren();
    lastMatches = [];
    if (searchable(input.value)) timer = setTimeout(searchNow, 180);
  }

  input.addEventListener('input', event => { if (!event.isComposing) updateSearch(); });
  summary.addEventListener('input', event => {
    if (event.target.id === 'loc-detail') s.detail = event.target.value;
  });
  input.addEventListener('compositionend', updateSearch);
  input.addEventListener('keydown', event => {
    if (event.isComposing || !['ArrowDown', 'Enter'].includes(event.key)) return;
    event.preventDefault();
    if (lastMatches.length === 0) { clearTimeout(timer); searchNow(); }
    results.querySelector('button')?.focus();
  });
  results.addEventListener('keydown', event => {
    const options = [...results.querySelectorAll('button')];
    const index = options.indexOf(event.target);
    if (index < 0 || !['ArrowDown', 'ArrowUp', 'Escape'].includes(event.key)) return;
    event.preventDefault();
    if (event.key === 'Escape' || (event.key === 'ArrowUp' && index === 0)) input.focus();
    else options[index + (event.key === 'ArrowDown' ? 1 : -1)]?.focus();
  });

  root.addEventListener('click', event => {
    const picked = event.target.closest('[data-place]');
    if (picked) {
      const place = lastMatches.find(match => match.id === picked.dataset.place);
      if (place) selectSuggestion(place);
      return;
    }
    const action = event.target.closest('[data-loc]')?.dataset.loc;
    if (action === 'gps') useCurrentLocation();
    if (action === 'clear') { cancelGps(); resetSearch(); showSummary(); input.focus(); }
    if (action === 'manual') {
      const address = input.value.trim();
      cancelGps();
      setLocation(s, {source: 'manual', address, postal: postcode(address) || ''});
      resetSearch();
      map.show(null);
      showSummary();
      confirm.focus({preventScroll: true});
      save();
    }
    if (action === 'mode-map' || action === 'mode-condo') {
      const next = action === 'mode-condo' ? 'condo' : 'map';
      if (next === mode()) return;
      cancelGps();
      clearLocation(s);
      resetSearch();
      s.locationMode = next;
      gpsView = false;
      input.placeholder = placeholder(next);
      input.setAttribute('aria-label', placeholder(next));
      for (const tab of root.querySelectorAll('.loc-tabs button')) {
        tab.setAttribute('aria-pressed', String(tab.dataset.loc === action));
      }
      map.setMode(next);
      map.show(null);
      showSummary();
      save();
    }
    if (action === 'confirm' && !confirm.disabled) {
      invalidateCoverage(s);
      s.pinConfirmed = true;
      s.coverage = demoCoverage(s.locPlaceId, true);
      s.checking = s.locationSource === 'catalog' || Boolean(s.locPlaceId);
      ctx.go(13);
    }
  });

  const point = s.point || placeById(s.locPlaceId)?.point;
  map.setMode(mode());
  if (point && s.address) map.show(point, {mark: !s.locPendingPin, zoom: s.locPendingPin ? 1.2 : 2.2, area: s.locPendingPin});
  clear.hidden = !input.value;
  showSummary();
  searchNow();
}

export function installLocation(ctx) {
  disconnectMap?.();
  disconnectMap = undefined;
  const root = document.getElementById('loc-journey');
  if (!root) return;
  const {s, go} = ctx;
  if (s.page === 11) { installSearch(ctx, root); return; }
  if (s.checking) setTimeout(() => {
    if (!root.isConnected || s.page !== 13) return;
    s.checking = false;
    ctx.render();
  }, 550);
  root.addEventListener('click', event => {
    const action = event.target.closest('[data-loc]')?.dataset.loc;
    if (action === 'change') { clearLocation(s); s.query = ''; go(11); }
    if (action === 'next' && s.coverage === 'available' && s.pinConfirmed) ctx.continueAvailable();
    if (action === 'help') go(24);
  });
}
