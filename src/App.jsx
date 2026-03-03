import { useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import Landingpage from './components/landingpage'

function App() {
  return (
    <AuthProvider>
      <Landingpage></Landingpage>
    </AuthProvider>
  )
}

export default App
