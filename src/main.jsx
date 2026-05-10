import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { GoogleOAuthProvider } from '@react-oauth/google';

const clientId = "1090867938230-5ou6j3v3qv3f1v3u5b5g4f3j6r4u2j8m.apps.googleusercontent.com";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GoogleOAuthProvider clientId= { clientId}>
    <App />
    </GoogleOAuthProvider>
  </StrictMode>,
)
