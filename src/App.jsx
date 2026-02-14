import { useState } from "react";
import JSZip from "jszip";
import imageCompression from "browser-image-compression";
import { saveAs } from "file-saver";
import "./index.css";

export default function App() {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);

  const handleFiles = (selectedFiles) => {
    setFiles(Array.from(selectedFiles));
    setStats(null);
  };

  const compressFiles = async () => {
    if (!files.length) return;

    setLoading(true);

    const zip = new JSZip();
    let originalSize = 0;
    let compressedSize = 0;

    for (const file of files) {
      originalSize += file.size;

      const compressed = await imageCompression(file, {
        maxSizeMB: 1,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
      });

      compressedSize += compressed.size;
      zip.file(compressed.name, compressed);
    }

    const zipBlob = await zip.generateAsync({ type: "blob" });
    saveAs(zipBlob, "compressed-files.zip");

    const savedMB = ((originalSize - compressedSize) / 1024 / 1024).toFixed(2);
    const percent = (
      ((originalSize - compressedSize) / originalSize) *
      100
    ).toFixed(1);

    setStats({
      savedMB,
      percent,
    });

    setLoading(false);
    setFiles([]);
  };

  return (
    <div className="app">
      <h1 className="title">Luxe Compressor</h1>
      <p className="subtitle">Premium image compression, effortless.</p>

      <div
        className={`drop-zone ${dragActive ? "active" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
      >
        <p>Drag & drop images here</p>
        <span>or</span>

        <label className="upload-btn">
          Select Files
          <input
            type="file"
            multiple
            accept="image/*"
            hidden
            onChange={(e) => handleFiles(e.target.files)}
          />
        </label>
      </div>

      {files.length > 0 && (
        <div className="file-info">
          <p>{files.length} file(s) ready</p>

          <button
            className="compress-btn"
            onClick={compressFiles}
            disabled={loading}
          >
            {loading ? "Compressing..." : "Compress & Download ZIP"}
          </button>
        </div>
      )}

      {stats && (
        <div className="stats">
          <p>
            ✨ You saved <strong>{stats.savedMB} MB</strong>
          </p>
          <span>{stats.percent}% smaller</span>
        </div>
      )}
    </div>
  );
}


