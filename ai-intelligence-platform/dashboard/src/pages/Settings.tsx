import { useState } from 'react';
import Layout from '../components/Layout';
import { getControlPlaneUrl, setControlPlaneUrl } from '../services/api';
import { Save } from 'lucide-react';

export default function Settings() {
  const [url, setUrl] = useState(getControlPlaneUrl());
  const [saved, setSaved] = useState(false);

  const save = () => {
    setControlPlaneUrl(url);
    setUrl(getControlPlaneUrl());
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <Layout>
      <div className="control-page">
        <div className="page-header"><div><p className="eyebrow">CONFIGURATION</p><h1 className="page-title">ตั้งค่า Dashboard</h1><p className="page-description">กำหนดที่อยู่ของ control plane ที่จัดการ Docker Compose</p></div></div>
        <section className="control-card settings-card">
          <label htmlFor="control-plane-url">Control Plane URL</label>
          <input id="control-plane-url" value={url} onChange={(event) => setUrl(event.target.value)} className="control-input" placeholder="http://localhost:8100" />
          <p>Control Plane ควรทำงานบนเครื่องที่มี Docker CLI และ compose file</p>
          <button onClick={save} className="control-button"><Save size={15} /> บันทึก URL</button>
          {saved && <p className="notice success" style={{ marginTop: 14 }}>บันทึกแล้ว</p>}
        </section>
        <div className="small-note" style={{ marginTop: 16 }}>Access token ตั้งค่าได้ที่หน้า Servers และเก็บใน local storage ของ browser นี้</div>
      </div>
    </Layout>
  );
}
