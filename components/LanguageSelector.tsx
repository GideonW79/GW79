
import React from 'react';
import { Language } from '../types';

interface LanguageSelectorProps {
  id: string;
  label: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLSelectElement>) => void;
  languages: Language[];
}

export const LanguageSelector: React.FC<LanguageSelectorProps> = ({ id, label, value, onChange, languages }) => {
  return (
    <div>
      <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-400">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-3 bg-gray-800/50 border-2 border-transparent focus:border-cyan-400 rounded-lg text-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500/50 transition-all duration-300"
      >
        {languages.map((lang) => (
          <option key={lang.code} value={lang.code} className="bg-gray-800 text-white">
            {lang.name}
          </option>
        ))}
      </select>
    </div>
  );
};
