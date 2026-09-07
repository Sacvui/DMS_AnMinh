import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { pharmaciesAPI } from '../services/api';

const StationDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [station, setStation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadStation = async () => {
      try {
        setLoading(true);
        const data = await pharmaciesAPI.getById(id);
        setStation(data);
      } catch (err) {
        console.error(err);
        setError('Không thể tải thông tin điểm ghé thăm');
      } finally {
        setLoading(false);
      }
    };
    if (id) loadStation();
  }, [id]);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center', color: '#666' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
          <p>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (error || !station) {
    return (
      <div style={{ padding: 20, textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>❌</div>
        <p style={{ color: '#e53e3e' }}>{error || 'Không tìm thấy điểm ghé thăm'}</p>
        <button
          onClick={() => navigate(-1)}
          style={{ marginTop: 16, padding: '10px 24px', background: '#4299e1', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}
        >
          Quay lại
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 16, maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 20 }}>
        <button
          onClick={() => navigate(-1)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 22, marginRight: 12 }}
        >
          ←
        </button>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>Chi tiết điểm ghé thăm</h2>
      </div>

      {/* Station Card */}
      <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 12, background: '#ebf8ff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 24, marginRight: 14
          }}>
            🏥
          </div>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{station.name}</h3>
            {station.code && <p style={{ margin: 0, fontSize: 12, color: '#888' }}>Mã: {station.code}</p>}
          </div>
        </div>

        <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 14 }}>
          {station.address && (
            <div style={{ display: 'flex', marginBottom: 10 }}>
              <span style={{ width: 20, marginRight: 10 }}>📍</span>
              <span style={{ fontSize: 14, color: '#444' }}>{station.address}</span>
            </div>
          )}
          {station.phone && (
            <div style={{ display: 'flex', marginBottom: 10 }}>
              <span style={{ width: 20, marginRight: 10 }}>📞</span>
              <a href={`tel:${station.phone}`} style={{ fontSize: 14, color: '#4299e1', textDecoration: 'none' }}>
                {station.phone}
              </a>
            </div>
          )}
          {station.ownerName && (
            <div style={{ display: 'flex', marginBottom: 10 }}>
              <span style={{ width: 20, marginRight: 10 }}>👤</span>
              <span style={{ fontSize: 14, color: '#444' }}>{station.ownerName}</span>
            </div>
          )}
          {station.channel && (
            <div style={{ display: 'flex', marginBottom: 10 }}>
              <span style={{ width: 20, marginRight: 10 }}>🏷️</span>
              <span style={{ fontSize: 14, color: '#444' }}>Kênh: {station.channel}</span>
            </div>
          )}
          {station.segment && (
            <div style={{ display: 'flex', marginBottom: 10 }}>
              <span style={{ width: 20, marginRight: 10 }}>⭐</span>
              <span style={{ fontSize: 14, color: '#444' }}>Phân khúc: {station.segment}</span>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <button
          onClick={() => navigate(`/visit/${id}`)}
          style={{
            padding: '14px', background: '#48bb78', color: '#fff',
            border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer'
          }}
        >
          ✅ Bắt đầu viếng thăm
        </button>
        <button
          onClick={() => navigate(`/order/create/${id}`)}
          style={{
            padding: '14px', background: '#4299e1', color: '#fff',
            border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer'
          }}
        >
          🛒 Tạo đơn hàng
        </button>
        <button
          onClick={() => navigate(`/customer/edit/${id}`)}
          style={{
            padding: '14px', background: '#fff', color: '#4299e1',
            border: '2px solid #4299e1', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer'
          }}
        >
          ✏️ Chỉnh sửa thông tin
        </button>
      </div>
    </div>
  );
};

export default StationDetail;
