import React from 'react';

const tabs = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 w-full rounded-t-[2rem] z-50 bg-white/70 backdrop-blur-3xl shadow-[0_-8px_32px_0_rgba(45,47,49,0.04)] flex justify-around items-center px-8 pb-8 pt-4">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            id={`nav-${tab.id}`}
            onClick={() => onTabChange(tab.id)}
            className={
              isActive
                ? 'flex flex-col items-center justify-center bg-gradient-to-br from-[#8800de] to-[#c683ff] text-white rounded-full px-6 py-2 shadow-lg shadow-[#8800de]/20 scale-110 transition-all duration-300 ease-out'
                : 'flex flex-col items-center justify-center text-[#5a5c5d] px-4 py-2 hover:text-[#8800de] transition-colors duration-200'
            }
            aria-label={tab.label}
          >
            <span
              className="material-symbols-outlined mb-1 text-[24px]"
              style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
            >
              {tab.icon}
            </span>
            <span className="font-label text-[10px] uppercase tracking-[0.05em] font-bold">
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}
