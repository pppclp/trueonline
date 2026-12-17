import { useState } from 'react';
import { catalog } from './data';
import './coverage.css';

type CoverageProps = {
  areaId: string;
  onConfirm: (id: string) => void;
  onHelp: (id: string) => void;
};

type Area = (typeof catalog.areas)[number];

function PinIcon({ size = 20 }: { size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/>
    <circle cx="12" cy="10" r="2.4"/>
  </svg>;
}

const mapPositions = [
  [21,31],[42,67],[70,27],[78,70],[50,35],[18,75],[61,77],[80,43],[30,50],[57,18]
];

function AreaMap({ areas, selected, onSelect }: {
  areas: readonly Area[];
  selected: string;
  onSelect: (area: Area) => void;
}) {
  return <div className="coverage-map">
    <svg className="coverage-streets" viewBox="0 0 500 180" preserveAspectRatio="none" aria-hidden="true">
      <rect width="500" height="180" fill="#f0eee9"/>
      <g fill="#dfe7da"><path d="M0 15 93 0l19 53-79 25Z"/><path d="m371 108 77-22 48 63-79 31Z"/></g>
      <path d="M-30 148Q65 115 143 139t135-9 112-57T530 44" stroke="#b8dce4" strokeWidth="18" fill="none"/>
      <g stroke="#fff" strokeWidth="8" fill="none"><path d="M-20 76 520 6M-7 42l533 94M15 182 504 66M65-20l45 202m82-202 49 200m83-198 52 196m47-200 58 202"/></g>
      <g fill="none" strokeLinejoin="round"><path d="m-20 166 172-77 155-13L525-3" stroke="#d4b993" strokeWidth="15"/><path d="m-20 166 172-77 155-13L525-3" stroke="#f7e4c3" strokeWidth="10"/></g>
    </svg>
    {areas.map((area, i) => {
      const pos = mapPositions[i % mapPositions.length];
      return <button type="button" key={area.id} className="coverage-pin" aria-label={'เลือก '+area.name}
        aria-pressed={selected === area.id} title={area.name}
        style={{ left: pos[0]+'%', top: pos[1]+'%' }} onClick={() => onSelect(area)}>
        <PinIcon size={23}/><span>{i+1}</span>
      </button>;
    })}
    <small>แผนผังพื้นที่ตัวอย่าง</small>
  </div>;
}

function normalize(text: string) {
  return text.normalize('NFC').replace(/\s+/g, '').toLowerCase();
}

export default function Coverage({ areaId, onConfirm, onHelp }: CoverageProps) {
  const original = catalog.areas.find(area => area.id === areaId);
  const [tab, setTab] = useState<'map'|'condo'>(original?.type === 'condo' ? 'condo' : 'map');
  const [draft, setDraft] = useState(areaId);
  const [query, setQuery] = useState('');
  const [checked, setChecked] = useState(areaId);
  const areas = catalog.areas;
  const options = areas.filter(area => tab === 'map' || (area.type === 'condo' && normalize(area.name).includes(normalize(query))));
  const result = areas.find(area => area.id === checked && area.id === draft);
  const changeTab = (next: 'map'|'condo') => {
    if (tab === next) return;
    setTab(next);
    if (next === 'condo' && areas.find(area => area.id === draft)?.type !== 'condo') {
      setDraft(''); setChecked('');
    }
  };
  function selectArea(area: Area) {
    setDraft(area.id);
    if (area.id !== checked) setChecked('');
  }
  return <section className="coverage-page" aria-labelledby="coverage-title">
    <div className="coverage-heading"><h1 id="coverage-title">เช็กพื้นที่ติดตั้ง</h1>
      <p>เลือกจุดติดตั้งหรือค้นหาคอนโด เพื่อดูแพ็กเกจที่สมัครได้ในพื้นที่นั้น</p></div>
    <div className="coverage-content">
      <div className="coverage-tabs" role="group" aria-label="วิธีค้นหาพื้นที่">
        <button type="button" aria-pressed={tab === 'map'} onClick={() => changeTab('map')}><PinIcon/>เลือกจุดบนแผนที่</button>
        <button type="button" aria-pressed={tab === 'condo'} onClick={() => changeTab('condo')}>
          <svg width="18" height="20" viewBox="0 0 20 22" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M3 20V2h12v18M1 20h18M6 6h2m2 0h2m-6 4h2m2 0h2m-6 4h2m2 0h2"/></svg>ค้นหาคอนโด
        </button>
      </div>
      {tab === 'map' ? <>
        <AreaMap areas={areas} selected={draft} onSelect={selectArea}/>
        <p className="coverage-help">แตะหมุดหรือเลือกชื่อพื้นที่จากรายการด้านล่าง</p>
      </> : <>
        <label className="coverage-search-label" htmlFor="condo-search">ชื่อคอนโดหรือโครงการ</label>
        <input className="coverage-search" id="condo-search" type="search" autoComplete="off"
          value={query} placeholder="พิมพ์ชื่อคอนโดเพื่อค้นหา"
          onChange={e => {
            const value=e.target.value;
            setQuery(value);
            const selected=areas.find(area => area.id===draft);
            if (selected && !normalize(selected.name).includes(normalize(value))) {
              setDraft(''); setChecked('');
            }
          }}/>
      </>}
      {options.length ? <>
        <fieldset className="coverage-list"><legend className="coverage-sr">เลือกพื้นที่ติดตั้ง</legend>
          {options.map(area => <label className={'coverage-row'+(draft===area.id?' active':'')} key={area.id}>
            <input type="radio" name="coverage-area" value={area.id} checked={draft===area.id} onChange={() => selectArea(area)}/>
            <span>{area.name}</span><small>{tab === 'map' ? 'จุด '+(areas.findIndex(a=>a.id===area.id)+1) : 'คอนโด'}</small>
          </label>)}
        </fieldset>
        {result ? <div aria-live="polite" className={'coverage-result '+(result.eligible?'available':'pending')}>
          <strong>{result.eligible?'พื้นที่นี้ติดตั้งได้':'พื้นที่นี้ยังไม่เปิดให้จองคิวออนไลน์'}</strong>
          <span>{result.name}</span>
          <p>{result.eligible?'ระบบจะใช้พื้นที่นี้ตรวจสิทธิ์ของแพ็กที่เลือก':'ให้เจ้าหน้าที่ช่วยตรวจสอบเพิ่มเติม หรือเลือกจุดติดตั้งอื่นได้'}</p>
        </div> : null}
        {!result ? <button className="primary coverage-submit" disabled={!draft} onClick={() => setChecked(draft)}>ตรวจสอบพื้นที่นี้</button>
          : result.eligible ? <button className="primary coverage-submit" onClick={() => onConfirm(result.id)}>ใช้พื้นที่นี้และดำเนินการต่อ</button>
          : <button className="secondary coverage-submit" onClick={() => onHelp(result.id)}>ให้เจ้าหน้าที่ช่วยเช็กพื้นที่</button>}
      </> : <div className="coverage-empty" role="status"><strong>ยังไม่พบโครงการนี้ในข้อมูลตัวอย่าง</strong>
        <p>ลองค้นหาด้วยชื่อสั้นลง หรือให้เจ้าหน้าที่ช่วยเช็กพื้นที่</p>
        <button type="button" className="secondary" onClick={() => onHelp('')}>ให้เจ้าหน้าที่ช่วยเช็กพื้นที่</button>
      </div>}
      <small className="coverage-footnote">พื้นที่และผลตรวจบนหน้านี้เป็นข้อมูลจำลองสำหรับทดลองสมัคร</small>
    </div>
  </section>;
}
