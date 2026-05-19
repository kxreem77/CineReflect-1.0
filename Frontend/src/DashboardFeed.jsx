import React, { useState, useEffect, useMemo } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import '../src/App.css';

function DashboardFeed({ userId, refreshKey, onPostDeleted }) {
  const [reflections, setReflections] = useState([]);
  const [total, setTotal] = useState(0);
  const [trailerUrl, setTrailerUrl] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!userId) return;

    fetch(`http://127.0.0.1:8000/dashboard/${userId}`)
      .then(response => response.json())
      .then(data => {
        setReflections(data.data.reverse());
        setTotal(data.total_reflections);
      })
      .catch(error => console.error('Error fetching dashboard:', error));
  }, [userId, refreshKey]);

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`http://127.0.0.1:8000/reflections/${id}`, { method: 'DELETE' });
      if (response.ok) onPostDeleted(); 
    } catch (error) {
      console.error("Failed to delete", error);
    }
  };

  const playTrailer = async (movieTitle) => {
    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const searchRes = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${movieTitle}`);
      const searchData = await searchRes.json();
      
      if (searchData.results.length > 0) {
        const movieId = searchData.results[0].id;
        const videoRes = await fetch(`https://api.themoviedb.org/3/movie/${movieId}/videos?api_key=${apiKey}`);
        const videoData = await videoRes.json();
        const trailer = videoData.results.find(vid => vid.type === 'Trailer' && vid.site === 'YouTube');

        if (trailer) {
          setTrailerUrl(`https://www.youtube.com/embed/${trailer.key}?autoplay=1`);
          setIsModalOpen(true);
        } else {
          alert('No official trailer found for this movie!');
        }
      }
    } catch (error) {
      console.error('Error fetching trailer:', error);
    }
  };

  // --- THE ANALYTICS ALGORITHM ---
  // This automatically recalculates your tags whenever your reflections change
  const tagData = useMemo(() => {
    const counts = {};
    reflections.forEach(ref => {
      if (ref.theme_tags) {
        ref.theme_tags.split(',').forEach(tag => {
          const cleanTag = tag.trim().toUpperCase();
          if (cleanTag) {
            counts[cleanTag] = (counts[cleanTag] || 0) + 1;
          }
        });
      }
    });
    
    // Convert the object into an array for the Recharts library
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value); // Sort highest first
  }, [reflections]);

  // A cinematic color palette for your chart
  const COLORS = ['#007acc', '#d9534f', '#f0ad4e', '#5cb85c', '#5bc0de', '#8e44ad'];

  return (
    <div style={{ marginTop: '40px' }}>
      
      {/* --- THE DIRECTOR'S CUT DASHBOARD --- */}
      {tagData.length > 0 && (
        <div style={{ marginBottom: '40px', padding: '20px', backgroundColor: '#1e1e1e', borderRadius: '12px', border: '1px solid #333' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#fff', textAlign: 'center' }}>Director's Cut: Cinematic DNA</h3>
          <p style={{ color: '#aaa', textAlign: 'center', fontSize: '14px', marginBottom: '20px' }}>An analysis of your most frequently explored themes.</p>
          
          <div style={{ width: '100%', height: '300px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tagData}
                  cx="50%"
                  cy="50%"
                  innerRadius={70} // This makes it a sleek donut chart!
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {tagData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#222', border: '1px solid #444', borderRadius: '8px', color: '#fff' }} 
                  itemStyle={{ color: '#fff' }}
                />
                <Legend verticalAlign="bottom" height={36} wrapperStyle={{ color: '#aaa', fontSize: '12px' }}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* --- THE STANDARD LIST --- */}
      <h3 style={{ borderBottom: '1px solid #444', paddingBottom: '10px' }}>Your Saved Reflections ({total})</h3>
      {reflections.length === 0 ? (
        <p style={{ color: '#aaa' }}>No critiques logged yet.</p>
      ) : (
        reflections.map((ref) => (
          <div key={ref.id} className="movie-card" style={{ display: 'flex', gap: '20px', border: '1px solid #444', padding: '15px', marginBottom: '20px', borderRadius: '8px', backgroundColor: '#1e1e1e', color: '#fff', position: 'relative' }}>
            <button onClick={() => handleDelete(ref.id)} style={{ position: 'absolute', top: '15px', right: '15px', backgroundColor: '#d9534f', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', zIndex: 5 }}>Delete</button>

            <div style={{ overflow: 'hidden', borderRadius: '6px', width: '120px', height: '180px', flexShrink: 0 }}>
              {ref.poster_path ? (
                <img src={`https://image.tmdb.org/t/p/w200${ref.poster_path}`} alt={`${ref.movie_title} poster`} className="movie-poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div className="movie-poster" style={{ width: '100%', height: '100%', backgroundColor: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', color: '#777' }}>No Poster</div>
              )}
            </div>

            <div style={{ flex: 1, paddingRight: '50px' }}>
              <h3 style={{ margin: '0 0 10px 0', color: '#fff', fontSize: '22px' }}>{ref.movie_title}</h3>
              <div style={{ marginBottom: '12px', display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                {ref.theme_tags && ref.theme_tags.split(',').map((tag, idx) => (
                  <span key={idx} style={{ backgroundColor: '#007acc', color: 'white', padding: '3px 8px', borderRadius: '12px', fontSize: '12px' }}>{tag.trim()}</span>
                ))}
                <button onClick={() => playTrailer(ref.movie_title)} style={{ backgroundColor: '#ff0000', color: 'white', border: 'none', padding: '4px 10px', borderRadius: '12px', fontSize: '12px', cursor: 'pointer', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '5px' }}>▶ Watch Trailer</button>
              </div>
              <p style={{ fontStyle: 'italic', margin: 0, lineHeight: '1.5', color: '#ddd' }}>"{ref.content}"</p>
            </div>
          </div>
        ))
      )}

      {isModalOpen && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.9)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center', flexDirection: 'column', backdropFilter: 'blur(5px)' }}>
          <button onClick={() => { setIsModalOpen(false); setTrailerUrl(null); }} style={{ position: 'absolute', top: '20px', right: '30px', background: 'transparent', border: 'none', color: '#fff', fontSize: '40px', cursor: 'pointer' }}>&times;</button>
          <div style={{ width: '80%', maxWidth: '900px', aspectRatio: '16/9', backgroundColor: '#000', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 0 30px rgba(0, 122, 204, 0.4)' }}>
            <iframe width="100%" height="100%" src={trailerUrl} frameBorder="0" allow="autoplay; encrypted-media; fullscreen" title="Movie Trailer"></iframe>
          </div>
        </div>
      )}
    </div>
  );
}

export default DashboardFeed;