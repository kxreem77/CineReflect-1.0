import React, { useState } from 'react';

function Auth({ onLoginSuccess }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const endpoint = isLogin ? 'login' : 'register';
    const payload = isLogin ? { username, password } : { username, email, password };

    try {
      const response = await fetch(`http://127.0.0.1:8000/${endpoint}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (response.ok) {
        if (isLogin) {
          setMessage('Login successful!');
          onLoginSuccess(data.user_id);
        } else {
          setMessage('Registration successful! You can now log in.');
          setIsLogin(true);
          setEmail('');
          setPassword('');
        }
      } else {
        setMessage(data.detail || 'An error occurred.');
      }
    } catch (error) {
      setMessage('Server connection failed.');
    }
  };

  // Modern input style that dynamically fills its container
  const inputStyle = {
    width: '100%', 
    boxSizing: 'border-box', 
    padding: '10px', 
    borderRadius: '4px', 
    border: '1px solid #666', 
    backgroundColor: '#333', 
    color: '#fff',
    fontSize: '16px'
  };

  return (
    <div style={{ padding: '20px', border: '1px solid #444', borderRadius: '6px', backgroundColor: '#222', color: '#fff' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>{isLogin ? 'Login' : 'Register'}</h2>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            style={inputStyle}
          />
        </div>
        {!isLogin && (
          <div style={{ marginBottom: '15px' }}>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={inputStyle}
            />
          </div>
        )}
        <div style={{ marginBottom: '20px' }}>
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
        </div>
        <div style={{ textAlign: 'center' }}>
          <button type="submit" style={{ padding: '10px 20px', borderRadius: '4px', border: 'none', backgroundColor: '#007acc', color: '#fff', cursor: 'pointer', fontSize: '16px' }}>
            {isLogin ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </form>
      <p 
        style={{ color: '#007acc', cursor: 'pointer', marginTop: '20px', fontSize: '14px', textAlign: 'center' }} 
        onClick={() => { setIsLogin(!isLogin); setMessage(''); }}
      >
        {isLogin ? 'Need an account? Register here.' : 'Already have an account? Login here.'}
      </p>
      {message && <p style={{ marginTop: '15px', fontWeight: 'bold', textAlign: 'center' }}>{message}</p>}
    </div>
  );
}

export default Auth;