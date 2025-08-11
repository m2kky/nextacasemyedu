'use client';

import { useState } from 'react';

export default function TestEmail() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');

  const testEmail = async () => {
    setLoading(true);
    setResult('');
    
    try {
      const response = await fetch('/api/send-payment-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          name: 'Test User',
          status: 'verified',
          type: 'consultation',
          date: '2024-01-01',
          time: '10:00 AM'
        })
      });
      
      const data = await response.json();
      setResult(JSON.stringify(data, null, 2));
      console.log('API Response:', data);
      
    } catch (error) {
      setResult(`Error: ${error}`);
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white p-8">
      <h1 className="text-2xl mb-4">Test Email API</h1>
      
      <div className="space-y-4 max-w-md">
        <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full p-3 bg-gray-800 rounded text-white"
        />
        
        <button
          onClick={testEmail}
          disabled={loading || !email}
          className="w-full p-3 bg-blue-600 hover:bg-blue-700 rounded disabled:opacity-50"
        >
          {loading ? 'Sending...' : 'Test Send Email'}
        </button>
        
        {result && (
          <pre className="bg-gray-800 p-4 rounded text-sm overflow-auto">
            {result}
          </pre>
        )}
      </div>
    </div>
  );
}