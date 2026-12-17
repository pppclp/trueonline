import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';

function JourneyShell() {
  const [loadFailed, setLoadFailed] = useState(false);
  useEffect(() => {
    import('./journey.js').catch(() => setLoadFailed(true));
  }, []);

  return <>
    <header>
      <a className="brand-home" href="#start" aria-label="TrueOnline Home Next · หน้าแรก">
        <img
          src="./home/home-next-header-320.webp"
          srcSet="./home/home-next-header-160.webp 1x, ./home/home-next-header-320.webp 2x"
          width="160"
          height="60"
          alt="TrueOnline Home Next"
        />
      </a>
      <span className="demo">ทดลองสมัครบริการ</span>
    </header>
    <main id="app" tabIndex={-1}>
      {loadFailed && <p role="alert">โหลดหน้าเว็บไม่สำเร็จ <button onClick={() => location.reload()}>ลองอีกครั้ง</button></p>}
    </main>
    <footer className="site-footer">
      <span>TrueOnline Home Next</span>
      <a href="./TrueOnline_React_Source.zip" download>ดาวน์โหลดซอร์ส</a>
    </footer>
  </>;
}

createRoot(document.getElementById('root')!).render(<JourneyShell />);
