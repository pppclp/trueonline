import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { catalog, callbackWindows } from './data';
import './checkout.css';

type Contact = { name: string; phone: string; window: string };

export function Identity({ verified, onVerify }: { verified: boolean; onVerify: () => void }) {
  const [phase, setPhase] = useState<'ready' | 'scanning' | 'unreadable' | 'matched'>(verified ? 'matched' : 'ready');
  const retry = useRef(false);

  useEffect(() => {
    if (phase !== 'scanning') return;
    const timer = window.setTimeout(() => setPhase(retry.current ? 'unreadable' : 'matched'), 850);
    return () => window.clearTimeout(timer);
  }, [phase]);

  function scan(simulateBlur = false) {
    retry.current = simulateBlur;
    setPhase('scanning');
  }

  const matched = phase === 'matched';
  return (
    <section className="checkout-component" aria-label="ยืนยันตัวตน">
      <h2>สแกนบัตรเพื่อยืนยันสิทธิ์</h2>
      <p className="checkout-lead">ลองขั้นตอนด้วยบัตรตัวอย่าง เมื่อยืนยันสำเร็จแล้วจะเลือกคิวติดตั้งได้</p>
      <div className={'scan-stage ' + (phase === 'scanning' ? 'is-scanning' : '')}>
        <div className="scan-corners" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="scan-card" aria-hidden="true">
          <div className="scan-card-top"><b>บัตรตัวอย่าง</b><span>DEMO</span></div>
          <div className="scan-card-body"><div className="profile-icon"><i /><b /></div><div className="scan-lines"><i /><i /><i /></div></div>
          {phase === 'scanning' && <div className="scan-light" />}
        </div>
      </div>
      <div aria-live="polite" className={'checkout-message ' + (matched ? 'valid' : '')}>
        <strong>{matched ? 'ยืนยันสิทธิ์ตัวอย่างสำเร็จ' : phase === 'unreadable' ? 'ภาพบัตรไม่ชัด ลองสแกนอีกครั้ง' : phase === 'scanning' ? 'กำลังอ่านบัตรตัวอย่าง…' : 'พร้อมสแกนบัตรตัวอย่าง'}</strong>
        <span>{matched ? 'ดำเนินการต่อเพื่อดูช่วงเวลาที่ว่างในพื้นที่นี้' : phase === 'unreadable' ? 'จัดบัตรให้อยู่ในกรอบแล้วกดลองอีกครั้ง' : 'ระบบสาธิตใช้ข้อมูลจำลอง คุณไม่ต้องถ่ายหรืออัปโหลดบัตรจริง'}</span>
      </div>
      <div className="checkout-actions">
        {matched ? <button className="primary" onClick={onVerify}>เลือกคิวติดตั้ง</button> :
          <button className="primary" onClick={() => scan()} disabled={phase === 'scanning'}>{phase === 'unreadable' ? 'ลองสแกนอีกครั้ง' : phase === 'scanning' ? 'กำลังสแกน…' : 'ทดลองสแกนบัตร'}</button>}
        {phase === 'ready' && <button className="checkout-minor" onClick={() => scan(true)}>ทดสอบกรณีอ่านบัตรไม่ชัด</button>}
      </div>
    </section>
  );
}

type AppointmentProps = { areaId: string; slotId: string; onSelect: (id: string) => void; onConfirm: () => void };
export function Appointments({ areaId, slotId, onSelect, onConfirm }: AppointmentProps) {
  const area = catalog.areas.find(a => a.id === areaId);
  const slots = catalog.slots.filter(s => s.areaId === areaId);
  const selected = slots.find(s => s.id === slotId && s.available);
  const hasAvailability = slots.some(s => s.available);
  return (
    <section className="checkout-component" aria-label="คิวติดตั้ง">
      <h2>เลือกคิวติดตั้ง</h2>
      <p className="checkout-lead">รอบติดตั้งตัวอย่างสำหรับ <strong>{area?.name || 'พื้นที่ที่เลือก'}</strong></p>
      <fieldset className="appointment-list">
        <legend>วันและเวลาที่สะดวก</legend>
        {slots.map(slot => <label key={slot.id} className={'slot-option ' + (!slot.available ? 'closed' : selected?.id === slot.id ? 'active' : '')}>
          <input type="radio" name="install-slot" disabled={!slot.available} checked={selected?.id === slot.id} onChange={() => onSelect(slot.id)} />
          <strong>{slot.label}</strong><small>{slot.available ? 'ว่าง' : 'เต็มแล้ว'}</small>
        </label>)}
      </fieldset>
      {!hasAvailability && <p className="checkout-message">พื้นที่นี้ยังไม่มีคิวว่าง กรุณาย้อนกลับเพื่อให้เจ้าหน้าที่ช่วยนัดหมาย</p>}
      <div className="checkout-actions">
        <button className="primary" disabled={!selected} onClick={() => selected && onConfirm()}>ยืนยันคิวตัวอย่าง</button>
      </div>
      <p className="checkout-foot">การยืนยันในต้นแบบไม่สร้างนัดหมายช่างจริง</p>
    </section>
  );
}

type CallbackProps = {
  contact: Contact; onChange: (contact: Contact) => void; onConfirm: () => void;
};
export function Callback({ contact, onChange, onConfirm }: CallbackProps) {
  const windows: readonly string[] = callbackWindows;
  const [error, setError] = useState('');
  // Keep form values in the journey's in-memory state so returning to this step retains edits.
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const windowRef = useRef<HTMLSelectElement>(null);
  const patch = (key: keyof Contact, value: string) => { onChange({ ...contact, [key]: value }); setError(''); };
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!contact.name.trim()) { setError('กรุณาระบุชื่อที่ต้องการให้เจ้าหน้าที่เรียก'); nameRef.current?.focus(); return; }
    if (!/^0\d{8,9}$/.test(contact.phone.replace(/[\s-]/g, ''))) { setError('กรุณาระบุเบอร์ติดต่อ 9–10 หลัก โดยขึ้นต้นด้วย 0'); phoneRef.current?.focus(); return; }
    if (!windows.includes(contact.window)) { setError('กรุณาเลือกช่วงเวลาที่สะดวกรับสาย'); windowRef.current?.focus(); return; }
    onConfirm();
  }
  return (
    <form className="checkout-component callback-form" onSubmit={submit} noValidate>
      <h2>ให้เจ้าหน้าที่ช่วยสมัคร</h2>
      <p className="checkout-lead">เลือกเวลาสะดวกรับสาย เจ้าหน้าที่จะใช้แพ็กและพื้นที่ที่เลือกไว้ประกอบการแนะนำ</p>
      <div className="demo-contact"><span>ทดลองได้ด้วยข้อมูลตัวอย่าง</span><button type="button" className="checkout-minor" onClick={() => {onChange({name:'ลูกค้าทดลอง',phone:'0000000000',window:windows[0]});setError('');}}>ใส่ข้อมูลตัวอย่าง</button></div>
      <label>ชื่อที่ต้องการให้เรียก<input ref={nameRef} value={contact.name} onChange={e => patch('name',e.target.value)} autoComplete="off" maxLength={80} placeholder="เช่น คุณมิ้น" /></label>
      <label>เบอร์ติดต่อ<input ref={phoneRef} type="tel" inputMode="tel" value={contact.phone} onChange={e => patch('phone',e.target.value)} autoComplete="off" maxLength={16} placeholder="0XX XXX XXXX" /></label>
      <label>ช่วงเวลาที่สะดวกรับสาย<select ref={windowRef} value={contact.window} onChange={e => patch('window',e.target.value)}>
        <option value="">เลือกช่วงเวลา</option>{windows.map(w => <option key={w} value={w}>{w}</option>)}
      </select></label>
      {error && <p className="checkout-error" role="alert">{error}</p>}
      <button type="submit" className="primary">ยืนยันคำขอให้ติดต่อกลับ</button>
      <p className="checkout-foot">ต้นแบบนี้ใช้สาธิตขั้นตอน ข้อมูลที่กรอกจะไม่ถูกส่งให้เจ้าหน้าที่</p>
    </form>
  );
}
