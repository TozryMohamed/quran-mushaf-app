import React from 'react';
import './Selector.css';

const ReciterSelector = ({ reciters, selectedReciter, onSelectReciter }) => {
  return (
    <div className="selector-container">
      <label>
        <span className="selector-icon">🎙️</span>
        Récitateur
      </label>
      <select
        value={selectedReciter ? selectedReciter.id : ''}
        onChange={(e) => {
          const reciter = reciters.find(r => r.id === parseInt(e.target.value));
          onSelectReciter(reciter || null);
        }}
        className="selector-input"
      >
        <option value="">-- Sélectionnez --</option>
        {reciters.map((reciter) => (
          <option key={reciter.id} value={reciter.id}>
            {reciter.name} {reciter.country ? `(${reciter.country})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
};

export default ReciterSelector;