
import React, { useState, useCallback } from 'react';
import { LanguageSelector } from './components/LanguageSelector';
import { Spinner } from './components/Spinner';
import { getTranslationAndSentence } from './services/geminiService';
import { SUPPORTED_LANGUAGES } from './constants';
import { TranslationResult } from './types';

export default function App() {
  const [word, setWord] = useState('');
  const [sourceLang, setSourceLang] = useState('en');
  const [targetLang, setTargetLang] = useState('es');
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRevealed, setIsRevealed] = useState(false);

  const handleTranslate = useCallback(async () => {
    if (!word.trim()) {
      setError('Please enter a word to translate.');
      return;
    }
    if (sourceLang === targetLang) {
      setError('Source and target languages must be different.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult(null);
    setIsRevealed(false);

    try {
      const translationResult = await getTranslationAndSentence(word, SUPPORTED_LANGUAGES.find(l => l.code === sourceLang)?.name || 'English', SUPPORTED_LANGUAGES.find(l => l.code === targetLang)?.name || 'Spanish');
      setResult(translationResult);
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred.';
      setError(`Translation failed: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [word, sourceLang, targetLang]);

  const getBlankedSentence = () => {
    if (!result) return '';
    const regex = new RegExp(`\\b${result.translatedWord}\\b`, 'gi');
    return result.exampleSentence.replace(regex, '_______');
  };

  const renderResult = () => {
    if (!result) return null;

    return (
      <div className="mt-8 p-6 bg-white/10 backdrop-blur-xl rounded-2xl shadow-lg border border-white/20 w-full animate-fade-in">
        <h2 className="text-xl font-bold text-cyan-300 mb-4">Translation</h2>
        <p className="text-3xl font-semibold">{result.translatedWord}</p>
        
        <div className="mt-6 pt-6 border-t border-white/20">
          <h3 className="text-xl font-bold text-cyan-300 mb-2">Fill in the Blank</h3>
          <p className="text-lg italic bg-gray-800/50 p-4 rounded-lg min-h-[5rem] flex items-center">
            {isRevealed ? result.exampleSentence : getBlankedSentence()}
          </p>
          {!isRevealed && (
            <div className="text-center mt-4">
              <button
                onClick={() => setIsRevealed(true)}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-full transition-all duration-300 transform hover:scale-105 shadow-md"
              >
                Reveal Answer
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-800 to-gray-900 text-gray-100 font-sans p-4 flex flex-col items-center">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center my-8">
            <h1 className="text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-500">
                LinguaQuiz
            </h1>
            <p className="mt-2 text-lg text-gray-400">Translate words and master them with fill-in-the-blank exercises.</p>
        </header>

        <main>
          <div className="p-8 bg-white/5 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10">
            <div className="space-y-6">
              <input
                type="text"
                value={word}
                onChange={(e) => setWord(e.target.value)}
                placeholder="Enter a word..."
                className="w-full px-4 py-3 bg-gray-800/50 border-2 border-transparent focus:border-cyan-400 rounded-lg text-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300"
              />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <LanguageSelector 
                  id="source-lang" 
                  label="From" 
                  value={sourceLang} 
                  onChange={(e) => setSourceLang(e.target.value)}
                  languages={SUPPORTED_LANGUAGES}
                />
                <LanguageSelector 
                  id="target-lang" 
                  label="To" 
                  value={targetLang} 
                  onChange={(e) => setTargetLang(e.target.value)}
                  languages={SUPPORTED_LANGUAGES}
                />
              </div>
              <button
                onClick={handleTranslate}
                disabled={isLoading}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-bold py-3 px-4 rounded-lg text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
              >
                {isLoading ? <Spinner /> : null}
                {isLoading ? 'Translating...' : 'Translate'}
              </button>
            </div>
          </div>
          
          {error && <div className="mt-6 p-4 bg-red-500/20 text-red-300 border border-red-500/30 rounded-lg text-center animate-fade-in">{error}</div>}
          
          <div className="mt-4">
            {isLoading && !result && (
              <div className="flex justify-center items-center p-6 space-x-3">
                <Spinner />
                <span className="text-gray-400">Communicating with Gemini...</span>
              </div>
            )}
            {renderResult()}
          </div>
        </main>
      </div>
    </div>
  );
}
