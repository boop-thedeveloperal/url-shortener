import { useState } from 'react'

function App() {
  const [url, setUrl] = useState('')
  const [alias, setAlias] = useState('')
  const [password, setPassword] = useState('')
  const [maxClicks, setMaxClicks] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [shortUrl, setShortUrl] = useState(null)
  const [copied, setCopied] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setShortUrl(null)
    setCopied(false)

    try {
      const data = new URLSearchParams()
      data.append('url', url)
      if (alias) data.append('alias', alias)
      if (password) data.append('password', password)
      if (maxClicks) data.append('max-clicks', maxClicks)

      const response = await fetch('https://spoo.me/', {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
        },
        body: data,
      })

      if (response.ok) {
        const result = await response.json()
        setShortUrl(result.short_url)
      } else {
        // Try to parse error if JSON, otherwise status text
        try {
          const errResult = await response.json()
          // spoo.me returns errors in keys like "UrlError", "AliasError" or "error"
          const errorMessage = errResult.UrlError || errResult.AliasError || errResult.error || `HTTP error! Status: ${response.status}`
          setError(errorMessage)
        } catch (e) {
          setError(`HTTP error! Status: ${response.status}`)
        }
      }
    } catch (err) {
      setError('An error occurred. Please check your network connection.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleCopy = () => {
    if (shortUrl) {
      navigator.clipboard.writeText(shortUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Url Shortener</h1>
        <p className="subtitle">Shorten your links with style</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="url">Long URL <span style={{ color: '#ef4444' }}>*</span></label>
            <input
              id="url"
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="alias">Custom Alias (Optional)</label>
            <input
              id="alias"
              type="text"
              placeholder="my-cool-link"
              value={alias}
              onChange={(e) => setAlias(e.target.value)}
            />
          </div>

          <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div>
              <label htmlFor="password">Password (Optional)</label>
              <input
                id="password"
                type="text"
                placeholder="Secret123"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="max-clicks">Max Clicks (Optional)</label>
              <input
                id="max-clicks"
                type="number"
                placeholder="200"
                value={maxClicks}
                onChange={(e) => setMaxClicks(e.target.value)}
              />
            </div>
          </div>

          <button type="submit" disabled={loading}>
            {loading ? <><span className="loader"></span> Shortening...</> : 'Shorten URL'}
          </button>
        </form>

        {error && (
          <div className="error-msg">
            {error}
          </div>
        )}

        {shortUrl && (
          <div className="result">
            <div className="result-title">Success! Your new Link:</div>
            <a href={shortUrl} target="_blank" rel="noopener noreferrer" className="short-url">
              {shortUrl}
            </a>
            <div className="action-buttons">
              <button type="button" className="copy-btn" onClick={handleCopy}>
                {copied ? 'Copied!' : 'Copy to Clipboard'}
              </button>
            </div>
          </div>
        )}

        <footer>
          Powered by <a href="https://spoo.me/" target="_blank" rel="noreferrer">spoo.me</a>
        </footer>
      </div>
    </div>
  )
}

export default App
