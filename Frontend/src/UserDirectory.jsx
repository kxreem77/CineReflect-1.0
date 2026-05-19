import React, { useState, useEffect } from 'react';
import '../src/App.css'; 

function UserDirectory() {
  const [users, setUsers] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userReflections, setUserReflections] = useState([]);
  const [backdropUrl, setBackdropUrl] = useState(null); // <-- NEW STATE

  useEffect(() => {
    fetch('http://127.0.0.1:8000/users')
      .then(response => response.json())
      .then(data => setUsers(data))
      .catch(error => console.error('Error fetching users:', error));
  }, []);

  const handleUserClick = (user) => {
    setSelectedUser(user);
    setBackdropUrl(null); // Reset backdrop while loading

    fetch(`http://127.0.0.1:8000/dashboard/${user.id}`)
      .then(response => response.json())
      .then(async (data) => {
        const reflections = data.data.reverse();
        setUserReflections(reflections);

        // --- THE PARALLAX DETECTIVE LOGIC ---
        if (reflections.length > 0) {
          const firstMovieTitle = reflections[0].movie_title;
          const apiKey = import.meta.env.VITE_TMDB_API_KEY;
          try {
            const res = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${firstMovieTitle}`);
            const tmdbData = await res.json();
            if (tmdbData.results && tmdbData.results.length > 0 && tmdbData.results[0].backdrop_path) {
              setBackdropUrl(tmdbData.results[0].backdrop_path);
            }
          } catch (err) {
            console.error('Error fetching backdrop:', err);
          }
        }
      })
      .catch(error => console.error('Error fetching user dashboard:', error));
  };

  return (
    <div style={{ marginTop: '20px' }}>
      <h2>CineReflect Members</h2>
      <p style={{ color: '#aaa', marginBottom: '30px' }}>Connect with peers and explore their cinematic analysis.</p>
      
      {/* Visual User Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '15px', marginBottom: '40px' }}>
        {users.map(user => (
          <div
            key={user.id}
            onClick={() => handleUserClick(user)}
            className="movie-card" 
            style={{
              padding: '15px',
              borderRadius: '8px',
              border: selectedUser?.id === user.id ? '2px solid #007acc' : '1px solid #444',
              backgroundColor: selectedUser?.id === user.id ? '#1a3a5c' : '#1e1e1e',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center'
            }}
          >
            <img 
              src={`https://api.dicebear.com/7.x/micah/svg?seed=${user.username}&backgroundColor=1a1a1a`} 
              alt="avatar" 
              style={{ width: '60px', height: '60px', borderRadius: '50%', backgroundColor: '#333', marginBottom: '10px' }} 
            />
            <strong style={{ fontSize: '18px', color: selectedUser?.id === user.id ? '#66b3ff' : '#fff' }}>@{user.username}</strong>
            <p style={{ fontSize: '12px', color: '#aaa', margin: '5px 0 0 0', fontStyle: 'italic' }}>{user.bio}</p>
          </div>
        ))}
      </div>

      {/* --- THE IMMERSIVE PARALLAX HEADER --- */}
      {selectedUser && (
        <div style={{ marginTop: '20px', animation: 'fadeIn 0.5s ease' }}>
          
          <div style={{ 
            position: 'relative', 
            width: '100%', 
            height: '350px', 
            backgroundImage: backdropUrl ? `url(https://image.tmdb.org/t/p/original${backdropUrl})` : 'none',
            backgroundColor: '#111',
            backgroundSize: 'cover', 
            backgroundPosition: 'top center', 
            backgroundAttachment: 'fixed', // <-- This single line creates the Parallax illusion!
            borderRadius: '12px 12px 0 0',
            display: 'flex',
            alignItems: 'flex-end',
            padding: '30px'
          }}>
            {/* The Fade-to-Black Gradient Overlay */}
            <div style={{
              position: 'absolute',
              top: 0, left: 0, right: 0, bottom: 0,
              background: 'linear-gradient(to bottom, rgba(18,18,18,0) 20%, rgba(18,18,18,0.8) 75%, rgba(18,18,18,1) 100%)',
              borderRadius: '12px 12px 0 0'
            }}></div>

            {/* User Profile Overlay */}
            <div style={{ position: 'relative', zIndex: 10, display: 'flex', alignItems: 'flex-end', gap: '25px' }}>
              <img 
                src={`https://api.dicebear.com/7.x/micah/svg?seed=${selectedUser.username}&backgroundColor=1a1a1a`} 
                alt="avatar" 
                style={{ width: '120px', height: '120px', borderRadius: '50%', border: '4px solid #121212', backgroundColor: '#333', boxShadow: '0 10px 30px rgba(0,0,0,0.8)' }} 
              />
              <div style={{ paddingBottom: '10px' }}>
                <h3 style={{ margin: '0 0 5px 0', fontSize: '40px', color: '#fff', textShadow: '2px 2px 8px rgba(0,0,0,0.9)' }}>{selectedUser.username}</h3>
                <p style={{ margin: 0, color: '#aaa', fontStyle: 'italic', fontSize: '16px', textShadow: '1px 1px 4px rgba(0,0,0,0.9)' }}>{selectedUser.bio}</p>
              </div>
            </div>
          </div>
          
          {/* The Feed */}
          <div style={{ paddingTop: '20px' }}>
            <h4 style={{ color: '#007acc', margin: '0 0 20px 0', borderBottom: '1px solid #333', paddingBottom: '10px' }}>Critical Journal</h4>
            {userReflections.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', border: '1px dashed #444', borderRadius: '8px' }}>
                <p style={{ color: '#777', fontStyle: 'italic' }}>No critiques logged yet. The screen is blank.</p>
              </div>
            ) : (
              userReflections.map((ref) => (
                <div key={ref.id} className="movie-card" style={{ display: 'flex', gap: '15px', border: '1px solid #333', padding: '15px', marginBottom: '15px', borderRadius: '8px', backgroundColor: '#1e1e1e', color: '#fff' }}>
                  <div style={{ overflow: 'hidden', borderRadius: '4px', width: '80px', height: '120px', flexShrink: 0 }}>
                    {ref.poster_path ? (
                      <img src={`https://image.tmdb.org/t/p/w154${ref.poster_path}`} alt="poster" className="movie-poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <div className="movie-poster" style={{ width: '100%', height: '100%', backgroundColor: '#333' }}></div>
                    )}
                  </div>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', fontSize: '18px' }}>{ref.movie_title}</h4>
                    <p style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#aaa' }}>{ref.theme_tags}</p>
                    <p style={{ fontStyle: 'italic', margin: 0, color: '#ddd' }}>"{ref.content}"</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDirectory;