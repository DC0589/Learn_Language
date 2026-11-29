import React from 'react'
import { createRoot } from 'react-dom/client'
import SpeakingApp from './SpeakingApp'
import './style.css'
import './duolingo.css'
import './interaction.css'
createRoot(document.getElementById('root')).render(<React.StrictMode><SpeakingApp/></React.StrictMode>)
