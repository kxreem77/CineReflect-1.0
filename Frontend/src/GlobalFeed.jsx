import React, { useState, useEffect } from 'react';
import '../src/App.css'; 

function GlobalFeed({ userId, refreshKey }) {
  const [feed, setFeed] = useState([]);
  const [commentInputs, setCommentInputs] = useState({});
  const [skip, setSkip] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const loadFeed = (reset = false) => {
    const currentSkip = reset ? 0 : skip;
    fetch(`http://127.0.0.1:8000/feed?skip=${currentSkip}&limit=5`)
      .then(response => response.json())
      .then(data => {
        if (data.length < 5) setHasMore(false);
        if (reset) {
          setFeed(data);
          setSkip(5);
        } else {
          setFeed(prev => [...prev, ...data]);
          setSkip(currentSkip + 5);
        }
      })
      .catch(error => console.error('Error fetching global feed:', error));
  };

  useEffect(() => {
    setHasMore(true);
    loadFeed(true);
  }, [refreshKey]);

  const handleCommentChange = (reflectionId, text) => {
    setCommentInputs({ ...commentInputs, [reflectionId]: text });
  };

  const submitComment = async (reflectionId) => {
    const text = commentInputs[reflectionId];
    if (!text || text.trim() === '') return;

    try {
      const response = await fetch('http://127.0.0.1:8000/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text, reflection_id: reflectionId, user_id: userId }),
      });

      if (response.ok) {
        setCommentInputs({ ...commentInputs, [reflectionId]: '' });
        loadFeed(true); 
      }
    } catch (error) {
      console.error('Error posting comment:', error);
    }
  };

  return (
    <div style={{ marginTop: '40px', paddingTop: '20px', borderTop: '2px solid #555' }}>
      <h2 style={{ marginBottom: '25px' }}>Community Reflections</h2>
      
      {feed.length === 0 ? (
        <p style={{ color: '#aaa' }}>No community reflections yet. Be the first to post!</p>
      ) : (
        <>
          {/* --- THE MASONRY GRID WRAPPER --- */}
          <div className="masonry-grid">
            {feed.map((ref) => (
              
              /* --- THE MASONRY ITEM WRAPPER --- */
              <div key={ref.id} className="masonry-item">
                <div 
                  className="movie-card" 
                  style={{ display: 'flex', flexDirection: 'column', border: '1px solid #444', padding: '15px', borderRadius: '8px', backgroundColor: '#1e1e1e', color: '#fff', height: '100%' }}
                >
                  
                  {/* Reorganized Card for Vertical Stacking */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', borderBottom: '1px solid #333', paddingBottom: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <img src={`https://api.dicebear.com/7.x/micah/svg?seed=${ref.username}&backgroundColor=1a1a1a`} alt="avatar" style={{ width: '35px', height: '35px', borderRadius: '50%', backgroundColor: '#333', border: '2px solid #007acc' }} />
                      <span style={{ fontSize: '14px', color: '#ccc' }}><strong>@{ref.username}</strong></span>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '15px', marginBottom: '15px' }}>
                    <div style={{ overflow: 'hidden', borderRadius: '4px', width: '90px', height: '135px', flexShrink: 0 }}>
                      {ref.poster_path ? (
                        <img src={`https://image.tmdb.org/t/p/w200${ref.poster_path}`} alt="poster" className="movie-poster" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div className="movie-poster" style={{ width: '100%', height: '100%', backgroundColor: '#333' }}></div>
                      )}
                    </div>

                    <div style={{ flex: 1 }}>
                      <h3 style={{ margin: '0 0 10px 0', color: '#007acc', fontSize: '18px', lineHeight: '1.2' }}>{ref.movie_title}</h3>
                      <div style={{ marginBottom: '10px', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {ref.theme_tags.map((tag, idx) => (
                           <span key={idx} style={{ backgroundColor: '#444', color: '#ccc', padding: '2px 6px', borderRadius: '4px', fontSize: '10px' }}>{tag.trim()}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  <p style={{ fontStyle: 'italic', marginBottom: '20px', color: '#ddd', fontSize: '14px', lineHeight: '1.6' }}>"{ref.content}"</p>
                  
                  {/* Peer Reviews section at the bottom of the card */}
                  <div style={{ marginTop: 'auto', paddingTop: '15px', borderTop: '1px dashed #333' }}>
                    <h4 style={{ margin: '0 0 10px 0', fontSize: '12px', color: '#888', textTransform: 'uppercase' }}>Peer Reviews</h4>
                    {ref.comments.length === 0 ? (
                      <p style={{ fontSize: '12px', color: '#666', margin: '0 0 10px 0' }}>No reviews yet.</p>
                    ) : (
                      ref.comments.map(comment => (
                        <div key={comment.id} style={{ marginBottom: '8px', fontSize: '13px', backgroundColor: '#2a2a2a', padding: '6px 10px', borderRadius: '4px' }}>
                          <strong style={{ color: '#007acc' }}>{comment.username}:</strong> {comment.text}
                        </div>
                      ))
                    )}
                    
                    <div style={{ display: 'flex', marginTop: '10px' }}>
                      <input type="text" placeholder="Add your thoughts..." value={commentInputs[ref.id] || ''} onChange={(e) => handleCommentChange(ref.id, e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '4px 0 0 4px', border: '1px solid #555', backgroundColor: '#333', color: '#fff', fontSize: '12px' }} />
                      <button onClick={() => submitComment(ref.id)} style={{ padding: '8px 12px', borderRadius: '0 4px 4px 0', border: 'none', backgroundColor: '#007acc', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '12px' }}>Post</button>
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
          
          {hasMore && (
            <button onClick={() => loadFeed(false)} style={{ width: '100%', marginTop: '20px', padding: '12px', borderRadius: '4px', border: '1px solid #444', backgroundColor: '#2a2a2a', color: '#fff', cursor: 'pointer', fontWeight: 'bold', fontSize: '16px' }}>
              Load More Reflections
            </button>
          )}
        </>
      )}
    </div>
  );
}

export default GlobalFeed;