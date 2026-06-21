import React from 'react';

const SurahSelector = ({ suwar, selectedSurah, onSelectSurah, placeholder }) => {
  return (
    <select 
      value={selectedSurah ? selectedSurah.id : ''} 
      onChange={(e) => {
        const surah = suwar.find(s => s.id === parseInt(e.target.value));
        onSelectSurah(surah || null);
      }}
      className="filter-select"
    >
      <option value="">{placeholder}</option>
      {suwar.map((surah) => (
        <option key={surah.id} value={surah.id}>
          {surah.id}. {surah.name}
        </option>
      ))}
    </select>
  );
};

export default SurahSelector;