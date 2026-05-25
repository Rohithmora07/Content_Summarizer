import React, { useState } from 'react';
import './App.css';

function App() {
  const [inputText, setInputText] = useState('');
  const [summary, setSummary] = useState('');
  const [bulletPoints, setBulletPoints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const hasResults = summary || bulletPoints.length > 0 || error;
  const canClear = Boolean(inputText || hasResults);

  const handleSummarize = async () => {
    if (!inputText.trim()) {
      setError('Please enter some text to summarize.');
      return;
    }

    setLoading(true);
    setError('');
    setSummary('');
    setBulletPoints([]);

    try {
      const response = await fetch('http://localhost:5000/api/summaries/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalText: inputText,
          purpose: 'student'
        })
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to generate summary.');
      }

      setSummary(data.summary || '');
      setBulletPoints(data.bulletPoints || []);
    } catch (err) {
      setError(err.message || 'Cannot connect to backend server. Make sure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setInputText('');
    setSummary('');
    setBulletPoints([]);
    setError('');
    setLoading(false);
  };

  return (
    <main className="app-shell">
      <div className="app-container">
        <header className="branding">
          <h1>Content Summarizer</h1>
          <p>Paste your content, generate a short summary, and review the most useful key points.</p>
        </header>

        <section className="panel">
          <textarea
            className="textarea-field"
            value={inputText}
            onChange={(event) => setInputText(event.target.value)}
            placeholder="Paste your long content here..."
            disabled={loading}
          />

          <div className="button-row">
            <button className="submit-button" onClick={handleSummarize} disabled={loading}>
              {loading ? 'Generating Summary...' : 'Summarize Now'}
            </button>
            <button className="clear-button" onClick={handleClear} disabled={loading || !canClear}>
              Clear
            </button>
          </div>

          {error && <p className="alert">{error}</p>}
        </section>

        {hasResults && !error && (
          <section className="panel summary-block">
            {summary && (
              <>
                <h2 className="section-title">Generated Summary</h2>
                <p>{summary}</p>
              </>
            )}

            {bulletPoints.length > 0 && (
              <>
                <h2 className="section-title">Key Points</h2>
                <ul className="formatted-summary">
                  {bulletPoints.map((point, index) => (
                    <li key={`${point}-${index}`}>
                      <p>{point}</p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
      </div>
    </main>
  );
}

export default App;
