import React from 'react';
import '../styles/components.css';

function ActivityList({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="empty-state">
        <i className="fa-solid fa-inbox"></i>
        <p>No hay actividad reciente</p>
      </div>
    );
  }

  return (
    <div className="act-list">
      {activities.map((activity) => (
        <div 
          key={activity.id} 
          className={`act-item ${activity.type === 'salida' ? 'salida' : ''}`}
        >
          <div className={`act-icon ${activity.type === 'salida' ? 'salida' : ''}`}>
            {activity.type === 'entrada' ? (
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M20 5.41L18.59 4 7 15.59V9H5v10h10v-2H8.41z" fill="currentColor"/>
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="16" height="16">
                <path d="M4 18.59L5.41 20 17 8.41V15h2V5H9v2h6.59z" fill="currentColor"/>
              </svg>
            )}
          </div>
          <div className="act-info">
            <div className="act-title">{activity.title}</div>
            <div className="act-meta">{activity.meta}</div>
          </div>
          <div className={`act-badge ${activity.type === 'salida' ? 'salida' : ''}`}>
            {activity.badge}
          </div>
        </div>
      ))}
    </div>
  );
}

export default ActivityList;