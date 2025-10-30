// src/App.js (Final Corrected Code)
import React from 'react';
import './App.css';
import VacancyReader from './components/VacancyReader'; // Humara naya AI wala component import kiya

function App() {
  return (
    <div className="App">
      <header className="App-header">
        <h1>Gulf Career Admin Panel</h1>
      </header>
      <main>
        {/* Yahaan humne purane form ki jagah naye VacancyReader ko daala hai */}
        <VacancyReader />
      </main>
    </div>
  );
}

export default App;