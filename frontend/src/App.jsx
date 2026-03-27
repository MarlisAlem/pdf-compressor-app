import { useState } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import axios from "axios";

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MSG_ID",
  appId: "YOUR_APP_ID",
};

initializeApp(firebaseConfig);

const auth = getAuth();
const provider = new GoogleAuthProvider();

function App() {
  const [files, setFiles] = useState([]);
  const [results, setResults] = useState([]);
  const [user, setUser] = useState(null);

  const handleSignIn = async () => {
    const result = await signInWithPopup(auth, provider);
    setUser(result.user);
  };

  const handleFileChange = (e) => {
    setFiles([...e.target.files]);
  };

  const handleCompress = async () => {
    const form = new FormData();
    files.forEach((file) => form.append("files", file));
    form.append("isPro", !!user);

    const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/compress`, form);
    setResults(res.data.files);

    // auto download zip
    window.location.href = res.data.zipUrl;
  };

  const handleCheckout = async () => {
    const res = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/create-checkout-session`);
    window.location.href = res.data.url;
  };

  return (
    <div style={{ padding: 40 }}>
      {!user && <button onClick={handleSignIn}>Sign in with Google</button>}

      <h2>Upload files</h2>
      <input type="file" multiple onChange={handleFileChange} />
      <button onClick={handleCompress}>Compress</button>

      {results.length > 0 && (
        <div>
          <h3>Results</h3>
          <ul>
            {results.map((r) => (
              <li key={r.name}>
                {r.name}: {Math.round(r.original / 1024)}KB → {Math.round(r.compressed / 1024)}KB
              </li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={handleCheckout}>Upgrade to Pro</button>
    </div>
  );
}

export default App;