import { useCallback, useEffect, useState } from 'react';
import Layout from '../components/Layout';
import {
  controlService,
  getControlPlaneToken,
  getManagedServices,
  setControlPlaneToken,
} from '../services/api';
import type { ManagedService } from '../services/api';
import { ExternalLink, KeyRound, Play, RefreshCw, RotateCw, Square } from 'lucide-react';

export default function Servers() {
  const [services, setServices] = useState<ManagedService[]>([]);
  const [token, setToken] = useState(getControlPlaneToken());
  const [loading, setLoading] = useState(false);
  const [busyService, setBusyService] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [checkedAt, setCheckedAt] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getManagedServices();
      setServices(result.services);
      setCheckedAt(result.checkedAt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'โหลดสถานะเซิร์ฟเวอร์ไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);

  const saveToken = () => {
    setControlPlaneToken(token.trim());
    setMessage('บันทึก access token แล้ว');
    void refresh();
  };

  const runAction = async (service: ManagedService, action: 'start' | 'stop' | 'restart') => {
    setBusyService(service.id);
    setMessage('');
    setError('');
    try {
      await controlService(service.id, action);
      setMessage(`${action === 'start' ? 'เริ่ม' : action === 'stop' ? 'หยุด' : 'รีสตาร์ต'} ${service.name} แล้ว`);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'สั่งงานเซิร์ฟเวอร์ไม่สำเร็จ');
    } finally {
      setBusyService(null);
    }
  };

  const statusLabel = (status: ManagedService['status']) => ({
    online: 'ออนไลน์', offline: 'ออฟไลน์', warning: 'ผิดปกติ',
  })[status];

  return (
    <Layout>
      <div className="control-page">
        <div className="page-header">
          <div>
            <p className="eyebrow">SERVICE CONTROL</p>
            <h1 className="page-title">ควบคุมเซิร์ฟเวอร์</h1>
            <p className="page-description">แยกบริการตามงาน แล้วสั่งเริ่ม หยุด หรือรีสตาร์ตจากที่เดียว</p>
          </div>
          <button onClick={() => void refresh()} disabled={loading} className="control-button dark">
            <RefreshCw size={15} /> {loading ? 'กำลังตรวจ…' : 'ตรวจสถานะ'}
          </button>
        </div>

        <section className="control-card access-card">
          <h2 className="access-title"><KeyRound size={15} /> เชื่อมต่อ Control Plane</h2>
          <p className="access-copy">ใส่ access token จากไฟล์ control-plane/.env ระบบเก็บ token ไว้ใน browser นี้</p>
          <div className="access-row">
            <input type="password" value={token} onChange={(event) => setToken(event.target.value)} placeholder="Control plane token" className="control-input" />
            <button onClick={saveToken} className="control-button">บันทึก token</button>
          </div>
        </section>

        {message && <div className="notice success">{message}</div>}
        {error && <div className="notice error">{error}</div>}
        {services.length === 0 && !error && <div className="control-card access-card">กำลังโหลดสถานะบริการ…</div>}

        <div className="service-grid">
          {services.map((service) => (
            <article key={service.id} className="control-card service-card">
              <div className="service-card-head">
                <div>
                  <p className="service-id">{service.id}</p>
                  <h2 className="service-name">{service.name}</h2>
                  <p className="service-task">{service.task}</p>
                </div>
                <span className={`status-pill ${service.status}`}>{statusLabel(service.status)}</span>
              </div>
              <div className="service-footer">
                <span className="service-port">Port {service.port}</span>
                <div className="service-actions">
                  {service.docsUrl && <a href={service.docsUrl} target="_blank" rel="noreferrer" className="control-button neutral">API Docs <ExternalLink size={12} /></a>}
                  <button disabled={busyService === service.id || service.status === 'online'} onClick={() => void runAction(service, 'start')} className="control-button green"><Play size={13} /> เริ่ม</button>
                  <button disabled={busyService === service.id || service.status === 'offline'} onClick={() => void runAction(service, 'stop')} className="control-button red"><Square size={12} /> หยุด</button>
                  <button disabled={busyService === service.id} onClick={() => void runAction(service, 'restart')} className="control-button neutral"><RotateCw size={13} /> รีสตาร์ต</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {checkedAt && <p className="last-checked">ตรวจสถานะล่าสุด {new Date(checkedAt).toLocaleString()}</p>}
      </div>
    </Layout>
  );
}
