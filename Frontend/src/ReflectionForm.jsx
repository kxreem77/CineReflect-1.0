import React, { useState } from 'react';

function ReflectionForm({ userId, onPostSuccess }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [tags, setTags] = useState('');
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');

  // Pings TMDB as you type
  const handleSearch = async (query) => {
    setSearchQuery(query);
    setSelectedMovie(null); // Reset selection if they start typing again

    if (query.length < 3) {
      setSearchResults([]);
      return;
    }

    try {
      const apiKey = import.meta.env.VITE_TMDB_API_KEY;
      const response = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${query}`);
      const data = await response.json();
      setSearchResults(data.results.slice(0, 5)); // Grab the top 5 closest matches
    } catch (error) {
      console.error('Error fetching from TMDB:', error);
    }
  };

  const selectMovie = (movie) => {
    setSelectedMovie(movie);
    setSearchQuery(movie.title); // Fill the input with the official title
    setSearchResults([]); // Hide the dropdown
  };

  const submitReflection = async (e) => {
    e.preventDefault();
    
    const reflectionData = {
      // Use the official title if selected, otherwise fallback to whatever they typed
      movie_title: selectedMovie ? selectedMovie.title : searchQuery,
      poster_path: selectedMovie ? selectedMovie.poster_path : null,
      content: content,
      theme_tags: tags.split(',').map(tag => tag.trim()),
      owner_id: userId
    };

    try {
      const response = await fetch('http://127.0.0.1:8000/reflections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reflectionData),
      });

      if (response.ok) {
        setMessage('Reflection saved to database!');
        setSearchQuery('');
        setSelectedMovie(null);
        setTags('');
        setContent('');
        onPostSuccess(); 
        setTimeout(() => setMessage(''), 3000); 
      } else {
        setMessage('Failed to save reflection.');
      }
    } catch (error) {
      setMessage('Server connection failed.');
    }
  };

  return (
    <div style={{ marginBottom: '30px', backgroundColor: '#1a1a1a', padding: '20px', borderRadius: '8px', border: '1px solid #333' }}>
      <h2 style={{ marginBottom: '20px', marginTop: 0 }}>Write a Movie Reflection</h2>
      <form onSubmit={submitReflection}>
        
        {/* Dynamic Search Bar */}
        <div style={{ marginBottom: '15px', position: 'relative' }}>
          <input 
            type="text" 
            placeholder="Search for a movie..." 
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            required 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #666', backgroundColor: '#333', color: '#fff', fontSize: '16px' }}
          />
          
          {/* Search Results Dropdown */}
          {searchResults.length > 0 && (
            <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, backgroundColor: '#2a2a2a', border: '1px solid #555', borderRadius: '0 0 4px 4px', zIndex: 10 }}>
              {searchResults.map(movie => (
                <div 
                  key={movie.id} 
                  onClick={() => selectMovie(movie)}
                  style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #444', display: 'flex', alignItems: 'center', gap: '10px' }}
                >
                  {movie.poster_path ? (
                    <img src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`} alt="poster" style={{ width: '30px', borderRadius: '2px' }} />
                  ) : (
                    <div style={{ width: '30px', height: '45px', backgroundColor: '#555' }}></div>
                  )}
                  <span>{movie.title} ({movie.release_date ? movie.release_date.substring(0, 4) : 'N/A'})</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected Movie Preview */}
        {selectedMovie && selectedMovie.poster_path && (
          <div style={{ marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '15px', backgroundColor: '#222', padding: '10px', borderRadius: '6px' }}>
            <img src={`https://image.tmdb.org/t/p/w154${selectedMovie.poster_path}`} alt="Selected poster" style={{ height: '80px', borderRadius: '4px' }} />
            <div>
              <p style={{ margin: '0 0 5px 0', fontWeight: 'bold' }}>{selectedMovie.title}</p>
              <p style={{ margin: 0, fontSize: '12px', color: '#aaa' }}>Official TMDB Match</p>
            </div>
          </div>
        )}

        <div style={{ marginBottom: '15px' }}>
          <input 
            type="text" 
            placeholder="Theme Tags (comma separated)" 
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            required 
            style={{ width: '100%', padding: '10px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #666', backgroundColor: '#333', color: '#fff', fontSize: '16px' }}
          />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <textarea 
            placeholder="Write your analysis here..." 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required 
            style={{ width: '100%', padding: '10px', minHeight: '120px', boxSizing: 'border-box', borderRadius: '4px', border: '1px solid #666', backgroundColor: '#333', color: '#fff', fontSize: '16px', fontFamily: 'inherit' }}
          />
        </div>
        <button type="submit" style={{ padding: '10px 20px', borderRadius: '4px', border: 'none', backgroundColor: '#007acc', color: '#fff', cursor: 'pointer', fontSize: '16px', width: '100%', fontWeight: 'bold' }}>
          Post Reflection
        </button>
      </form>
      {message && <p style={{ marginTop: '15px', color: '#4caf50', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}
    </div>
  );
}

export default ReflectionForm;