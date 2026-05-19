import React, { useState } from 'react';
import ReflectionForm from './ReflectionForm';
import DashboardFeed from './DashboardFeed';
import GlobalFeed from './GlobalFeed';
import UserDirectory from './UserDirectory';
import Auth from './Auth';

function App() {
  const [userId, setUserId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [activeTab, setActiveTab] = useState('home'); // 'home' or 'directory'

  const triggerRefresh = () => {
    setRefreshKey(oldKey => oldKey + 1);
  };

  if (!userId) {
    return (
      <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '400px', margin: '0 auto' }}>
        <h1 style={{ textAlign: 'center' }}>CineReflect</h1>
        <Auth onLoginSuccess={(id) => setUserId(id)} />
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif', maxWidth: '600px', margin: '0 auto' }}>
      
      {/* Header and Logout */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
        <h1 style={{ margin: 0 }}>CineReflect</h1>
        <button 
          onClick={() => setUserId(null)} 
          style={{ padding: '6px 12px', borderRadius: '4px', border: 'none', backgroundColor: '#d9534f', color: '#fff', cursor: 'pointer' }}
        >
          Logout
        </button>
      </div>

      {/* Navigation Menu */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '30px', borderBottom: '1px solid #444', paddingBottom: '15px' }}>
        <button 
          onClick={() => setActiveTab('home')}
          style={{ padding: '8px 16px', backgroundColor: activeTab === 'home' ? '#007acc' : '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          My Dashboard
        </button>
        <button 
          onClick={() => setActiveTab('directory')}
          style={{ padding: '8px 16px', backgroundColor: activeTab === 'directory' ? '#007acc' : '#333', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          User Directory
        </button>
      </div>
      
      {/* Tab Routing Logic */}
      {activeTab === 'home' ? (
        <>
          <ReflectionForm userId={userId} onPostSuccess={triggerRefresh} />
          <DashboardFeed userId={userId} refreshKey={refreshKey} onPostDeleted={triggerRefresh} />
          <GlobalFeed userId={userId} refreshKey={refreshKey} />
        </>
      ) : (
        <UserDirectory />
      )}
      
    </div>
  );
}

export default App;