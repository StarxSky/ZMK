import { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

function App() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // 获取文件列表
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        setLoading(true)
        const response = await axios.get('http://localhost:3001/api/files')
        setFiles(response.data)
        setError(null)
      } catch (err) {
        console.error('Error fetching files:', err)
        setError('Failed to load files. Please check if the server is running.')
      } finally {
        setLoading(false)
      }
    }

    fetchFiles()
    // 每30秒刷新一次文件列表
    const interval = setInterval(fetchFiles, 30000)
    return () => clearInterval(interval)
  }, [])

  // 下载文件
  const handleDownload = (filename) => {
    window.open(`http://localhost:3001/api/files/${filename}`, '_blank')
  }

  // 格式化文件大小
  const formatSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  // 格式化日期
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleString()
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Root Directory Files</h1>
        <p className="subtitle">Browse and download files from the server</p>
      </header>

      <main className="main-content">
        {loading ? (
          <div className="loading-container">
            <div className="loading-spinner"></div>
            <p>Loading files...</p>
          </div>
        ) : error ? (
          <div className="error-container">
            <p className="error-message">{error}</p>
          </div>
        ) : files.length === 0 ? (
          <div className="empty-container">
            <p>No files found in the root directory</p>
          </div>
        ) : (
          <div className="files-grid">
            {files.map((file, index) => (
              <div key={index} className="file-card">
                <div className="file-icon">
                  {file.isDirectory ? '📁' : '📄'}
                </div>
                <div className="file-info">
                  <h3 className="file-name">{file.name}</h3>
                  <div className="file-meta">
                    <span className="file-size">{formatSize(file.size)}</span>
                    <span className="file-date">{formatDate(file.mtime)}</span>
                  </div>
                </div>
                {!file.isDirectory && (
                  <button 
                    className="download-btn"
                    onClick={() => handleDownload(file.name)}
                    title="Download file"
                  >
                    <span className="download-icon">⬇</span>
                    Download
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>File Download Server © 2024</p>
      </footer>
    </div>
  )
}

export default App
