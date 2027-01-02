import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { getManagedServices } from '../services/api';
import type { ManagedService } from '../services/api';
import { Activity, ArrowRight, Bot, Database, Scale } from 'lucide-react';

export default function Dashboard() {
  const [services, setServices] = useState<ManagedService[]>([]);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const result = await getManagedServices();
      setServices(result.services);
      setError('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'โหลดสถานะไม่ได้');
    }
  }, []);

  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => void refresh(), 15000);
    return () => window.clearInterval(timer);
  }, [refresh]);

  const online = services.filter((service) => service.status === 'online').length;
  const tiles = [
    { label: 'บริการทั้งหมด', value: services.length, icon: Activity, background: '#edf3ff', color: '#3868be' },
    { label: 'ออนไลน์', value: online, icon: Bot, background: '#e9f7f0', color: '#16855d' },
    { label: 'ออฟไลน์/ผิดปกติ', value: services.length - online, icon: Database, background: '#fff5df', color: '#a47516' },
  ];

  return (
    <Layout>
      <div className="control-page">
        <div className="page-header">
          <div>
            <p className="eyebrow">MAAEBOT CONTROL CENTER</p>
            <h1 className="page-title">ภาพรวมระบบ</h1>
            <p className="page-description">แต่ละบริการแยกตามหน้าที่ ควบคุมได้จากหน้า Servers</p>
          </div>
          <Link to="/servers" className="control-button">จัดการเซิร์ฟเวอร์ <ArrowRight size={15} /></Link>
        </div>

        {error && <div className="notice warning">{error} — ไปที่หน้า Servers เพื่อใส่ control token</div>}

        <div className="stat-grid">
          {tiles.map((tile) => (
            <div key={tile.label} className="control-card stat-card">
              <div className="stat-top">
                <span className="stat-icon" style={{ background: tile.background, color: tile.color }}><tile.icon size={18} /></span>
                <span className="stat-number">{tile.value}</span>
              </div>
              <p className="stat-label">{tile.label}</p>
            </div>
          ))}
        </div>

        <section>
          <div className="page-header"><h2 className="section-heading">บริการแยกตามงาน</h2><Link to="/servers" className="page-description">ควบคุมบริการ →</Link></div>
          <div className="service-grid">
            {services.map((service) => (
              <article key={service.id} className="control-card summary-card">
                <div className="service-card-head">
                  <div><p className="service-id">{service.id}</p><h3 className="service-name">{service.name}</h3></div>
                  <span className={`status-pill ${service.status}`}>{service.status === 'online' ? 'ออนไลน์' : service.status === 'warning' ? 'ผิดปกติ' : 'ออฟไลน์'}</span>
                </div>
                <p className="service-task">{service.task}</p>
                <p className="service-port">Port {service.port}</p>
              </article>
            ))}
          </div>
        </section>

        <div className="architecture-note">
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <Scale size={22} color="#9ee1bf" />
            <div><h2>แยกงานอย่างไร</h2><p>OpenWeight ดูแลบัญชีและน้ำหนัก · Server B รวบรวมและจัดเก็บข้อมูล · Server A ประสานงาน AI agents · Dashboard เป็นจุดควบคุมบริการ</p></div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
