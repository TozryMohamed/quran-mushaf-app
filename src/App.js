import React, { useState, useEffect, useRef, useCallback, memo } from 'react';
import axios from 'axios';
import './App.css';
import ReciterSelector from './components/ReciterSelector';
import SurahSelector from './components/SurahSelector';

function App() {
  // ... (Tous vos états et hooks existants restent identiques) ...
  const [reciters, setReciters] = useState([]);
  const [suwar, setSuwar] = useState([]);
  const [filteredReciters, setFilteredReciters] = useState([]);
  const [selectedReciter, setSelectedReciter] = useState(null);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [audioUrl, setAudioUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [surahText, setSurahText] = useState([]);
  const [currentAyah, setCurrentAyah] = useState(null);

  const [language, setLanguage] = useState('ar');
  const [rewayaId, setRewayaId] = useState('');

  const audioRef = useRef(null);
  const lastAyahRef = useRef(null);
  const scrollTimeoutRef = useRef(null);
  const rafRef = useRef(null);

  const texts = {
    ar: {
      title: "📖 القرآن الكريم",
      subtitle: "تجربة المصحف التفاعلية",
      filters: "🔍 تصفية القراء",
      language: "🌐 اللغة",
      rewaya: "📖 الرواية",
      allRewayas: "جميع الروايات",
      reciters: "🎙️ القارئ",
      surahs: "📜 السورة",
      selectReciter: "-- اختر القارئ --",
      selectSurah: "-- اختر السورة --",
      playing: "📢 جارٍ الاستماع",
      change: "🔄 تغيير",
      found: "قارئًا",
      noSelection: "👆 اختر قارئًا وسورة للاستماع",
      makki: "مكي",
      madani: "مدني",
      page: "الصفحة",
      to: "إلى",
      source: "المصدر"
    },
    fr: {
      title: "📖 Le Coran",
      subtitle: "Expérience Mushaf interactive",
      filters: "🔍 Filtrer les récitateurs",
      language: "🌐 Langue",
      rewaya: "📖 Réwaya",
      allRewayas: "Toutes les réwayas",
      reciters: "🎙️ Récitateur",
      surahs: "📜 Sourate",
      selectReciter: "-- Sélectionnez un récitateur --",
      selectSurah: "-- Sélectionnez une sourate --",
      playing: "📢 Lecture en cours",
      change: "🔄 Changer",
      found: "récitateurs",
      noSelection: "👆 Sélectionnez un récitateur et une sourate",
      makki: "Makkî",
      madani: "Madanî",
      page: "Page",
      to: "→",
      source: "Source"
    },
    // ✅ AJOUT DE L'ANGLAIS
    eng: {
      title: "📖 The Quran",
      subtitle: "Interactive Mushaf Experience",
      filters: "🔍 Filter Reciters",
      language: "🌐 Language",
      rewaya: "📖 Rewaya",
      allRewayas: "All Rewayas",
      reciters: "🎙️ Reciter",
      surahs: "📜 Surah",
      selectReciter: "-- Select a Reciter --",
      selectSurah: "-- Select a Surah --",
      playing: "📢 Now Playing",
      change: "🔄 Change",
      found: "reciters",
      noSelection: "👆 Select a reciter and a surah to listen",
      makki: "Makki",
      madani: "Madani",
      page: "Page",
      to: "to",
      source: "Source"
    },
    // ✅ AJOUT DE L'ESPAGNOL
    es: {
      title: "📖 El Corán",
      subtitle: "Experiencia interactiva del Mushaf",
      filters: "🔍 Filtrar recitadores",
      language: "🌐 Idioma",
      rewaya: "📖 Riwaya",
      allRewayas: "Todas las riwayas",
      reciters: "🎙️ Recitador",
      surahs: "📜 Sura",
      selectReciter: "-- Seleccione un recitador --",
      selectSurah: "-- Seleccione una sura --",
      playing: "📢 Reproduciendo",
      change: "🔄 Cambiar",
      found: "recitadores",
      noSelection: "👆 Seleccione un recitador y una sura para escuchar",
      makki: "Makki",
      madani: "Madani",
      page: "Página",
      to: "a",
      source: "Fuente"
    },
    // ✅ AJOUT DE L'ALLEMAND
    de: {
      title: "📖 Der Koran",
      subtitle: "Interaktive Mushaf-Erfahrung",
      filters: "🔍 Rezitierer filtern",
      language: "🌐 Sprache",
      rewaya: "📖 Rewaya",
      allRewayas: "Alle Rewayas",
      reciters: "🎙️ Rezitierer",
      surahs: "📜 Sure",
      selectReciter: "-- Wählen Sie einen Rezitierer --",
      selectSurah: "-- Wählen Sie eine Sure --",
      playing: "📢 Wiedergabe",
      change: "🔄 Ändern",
      found: "Rezitierer",
      noSelection: "👆 Wählen Sie einen Rezitierer und eine Sure zum Hören",
      makki: "Makki",
      madani: "Madani",
      page: "Seite",
      to: "bis",
      source: "Quelle"
    }
  };

  const rewayas = [
    { id: 1, name: 'Hafs A\'n Assem' }, { id: 2, name: 'Warsh A\'n Nafi\'' },
    { id: 3, name: 'Qalon A\'n Nafi\'' }, { id: 4, name: 'Al-Douri A\'n Abi Amr' },
    { id: 5, name: 'Ibn Kathir' }, { id: 6, name: 'Khalaf A\'n Hamzah' },
    { id: 7, name: 'Sho\'bah A\'n Assem' }, { id: 8, name: 'Al-Susi A\'n Abi Amr' },
    { id: 9, name: 'Hisham A\'n Ibn Amer' }, { id: 10, name: 'Ibn Jamaz A\'n Abi Jafar' },
  ];

  const languages = [
    { code: 'ar', name: 'العربية' },
    { code: 'fr', name: 'Français' },
    { code: 'eng', name: 'English' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
  ];

  useEffect(() => {
    const fetchSuwar = async () => {
      try {
        const url = `https://www.mp3quran.net/api/v3/suwar?language=${language}`;
        const response = await axios.get(url);
        setSuwar(response.data.suwar || []);
      } catch (err) { console.error('Erreur suwar:', err); }
    };
    fetchSuwar();
  }, [language]);

  useEffect(() => {
    const fetchReciters = async () => {
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams();
        if (language) params.append('language', language);
        if (rewayaId) params.append('rewaya', rewayaId);
        
        const url = `https://www.mp3quran.net/api/v3/reciters?${params.toString()}`;
        const response = await axios.get(url);
        const data = response.data.reciters || [];
        setReciters(data);
        setFilteredReciters(data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError('Erreur lors du chargement des récitateurs');
        setLoading(false);
      }
    };
    fetchReciters();
  }, [language, rewayaId]);

  useEffect(() => {
    if (selectedSurah) {
      setSurahText([]);
      setCurrentAyah(null);
      lastAyahRef.current = null;
      axios
        .get(`https://api.alquran.cloud/v1/surah/${selectedSurah.id}`)
        .then((res) => setSurahText(res.data.data.ayahs))
        .catch((err) => console.error('Erreur texte:', err));
    } else {
      setSurahText([]);
      setCurrentAyah(null);
    }
  }, [selectedSurah]);

  useEffect(() => {
    if (selectedReciter && selectedSurah) {
      const moshaf = selectedReciter.moshaf?.[0];
      if (moshaf) {
        const match = moshaf.server.match(/https:\/\/([^.]+)\.mp3quran\.net\/([^\/]+)\//);
        if (match) {
          setAudioUrl(`https://${match[1]}.mp3quran.net/${match[2]}/${String(selectedSurah.id).padStart(3, '0')}.mp3`);
        } else {
          setAudioUrl(`https://server11.mp3quran.net/${selectedReciter.id}/${String(selectedSurah.id).padStart(3, '0')}.mp3`);
        }
      } else {
        setAudioUrl(null);
      }
    } else {
      setAudioUrl(null);
    }
  }, [selectedReciter, selectedSurah]);

  const handleTimeUpdate = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !surahText.length) return;
    const duration = audio.duration;
    if (!isFinite(duration)) return;
    const currentTime = audio.currentTime;
    const durationPerAyah = duration / surahText.length;
    const ayahIndex = Math.floor(currentTime / durationPerAyah);
    const newAyah = surahText[ayahIndex]?.numberInSurah;

    if (newAyah && lastAyahRef.current !== newAyah) {
      lastAyahRef.current = newAyah;
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        setCurrentAyah(newAyah);
      });
    }
  }, [surahText]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !audioUrl || surahText.length === 0) return;
    audio.addEventListener('timeupdate', handleTimeUpdate);
    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [audioUrl, surahText, handleTimeUpdate]);

  useEffect(() => {
    if (!currentAyah) return;
    clearTimeout(scrollTimeoutRef.current);
    scrollTimeoutRef.current = setTimeout(() => {
      const el = document.getElementById(`ayah-${currentAyah}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 120);
    return () => clearTimeout(scrollTimeoutRef.current);
  }, [currentAyah]);

  const resetSelection = () => {
    setSelectedReciter(null);
    setSelectedSurah(null);
    setAudioUrl(null);
    setSurahText([]);
    setCurrentAyah(null);
    lastAyahRef.current = null;
  };

  if (loading) return <div className="loading-container"><div className="loading-spinner"></div><p>Chargement...</p></div>;
  if (error) return <div className="error-container"><h2>⚠️ {error}</h2><button onClick={resetSelection}>Réessayer</button></div>;

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>{texts[language].title}</h1>
        <p>{texts[language].subtitle}</p>
      </header>

      <main className="app-main">
        {/* FILTRES (Restent inchangés) */}
        <div className="filters-section">
          <h3>{texts[language].filters}</h3>
          <div className="filters-grid">
            <div className="filter-group">
              <label>{texts[language].language}</label>
              <select value={language} onChange={(e) => setLanguage(e.target.value)} className="filter-select">
                {languages.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <label>{texts[language].rewaya}</label>
              <select value={rewayaId} onChange={(e) => setRewayaId(e.target.value)} className="filter-select">
                <option value="">{texts[language].allRewayas}</option>
                {rewayas.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
          </div>
          <div className="filters-actions">
            <span className="results-count">{filteredReciters.length} {texts[language].found}</span>
          </div>
        </div>

        {/* SÉLECTION */}
        <div className="selection-grid">
          <div className="filter-group">
            <label>{texts[language].reciters}</label>
            <ReciterSelector reciters={filteredReciters} selectedReciter={selectedReciter} onSelectReciter={setSelectedReciter} placeholder={texts[language].selectReciter} />
          </div>
          <div className="filter-group">
            <label>{texts[language].surahs}</label>
            <SurahSelector suwar={suwar} selectedSurah={selectedSurah} onSelectSurah={setSelectedSurah} placeholder={texts[language].selectSurah} />
          </div>
        </div>

        {/* LECTEUR + MUSHAF */}
        <div className="player-section">
          {selectedReciter && selectedSurah && audioUrl ? (
            <>
              {/* Carte d'informations */}
              <div className="surah-info-card">
                <div className="surah-info-item">
                  <strong>📜 {selectedSurah.name}</strong>
                  <span className={`surah-badge ${selectedSurah.makkia === 1 ? 'makki' : 'madani'}`}>
                    {selectedSurah.makkia === 1 ? texts[language].makki : texts[language].madani}
                  </span>
                </div>
                <div className="surah-info-item">
                  <span>📄 {texts[language].page} {selectedSurah.start_page} {texts[language].to} {selectedSurah.end_page}</span>
                </div>
                <div className="surah-info-item">
                  <span>🎙️ {selectedReciter.name}</span>
                </div>
              </div>

              {/* LECTEUR AUDIO */}
              <div className="audio-wrapper">
                <audio ref={audioRef} src={audioUrl} controls style={{ width: '100%' }} />
              </div>

              {/* 🏆 NOUVEAU : TEXTE CONTINU TYPE MUSHAF */}
              {surahText.length > 0 && (
                <div className="mushaf-container">
                  <div className="mushaf-page">
                    
                    {/* En-tête décoratif */}
                    <div className="surah-header">
                      <span className="surah-header-name">سورة {selectedSurah.name}</span>
                    </div>

                    {/* Basmala */}
                    <div className="basmala">
                      بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
                    </div>

                    {/* 📜 TEXTE CONTINU AVEC ROSACES INTÉGRÉES */}
                    <div className="mushaf-text">
                      {/* On commence par la Basmala, puis on enchaîne les versets */}
                      {surahText.slice(1).map((ayah, index) => (
                        <React.Fragment key={ayah.number}>
                          <span id={`ayah-${ayah.numberInSurah}`} className="ayah-highlight-target">
                            {ayah.text}
                          </span>
                          {/* Rosace intégrée dans le texte comme ﴿١﴾ */}
                          <span className="ayah-rosace-inline">﴿{ayah.numberInSurah}﴾</span>
                          {/* Ajout d'un espacement entre les versets pour la lisibilité */}
                          <span className="ayah-space"></span>
                        </React.Fragment>
                      ))}
                    </div>

                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="no-selection">
              <p>{texts[language].noSelection}</p>
            </div>
          )}
        </div>
      </main>

      <footer className="app-footer">
        <p>
          {texts[language].source} : <a href="https://www.mp3quran.net" target="_blank" rel="noopener noreferrer">mp3quran.net</a> / <a href="https://portfolio-phi-eight-vkhngik7nm.vercel.app/" target="_blank" rel="noopener noreferrer">tozry.dev</a>
        </p>
      </footer>
    </div>
  );
}

export default App;