import React from 'react';

const tabs = [
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'home', label: 'Home', icon: 'pets' },
  { id: 'profile', label: 'Profile', icon: 'person' },
];

export default function BottomNav({ activeTab, onTabChange }) {
  return (
    <nav className="fixed bottom-0 w-full rounded-t-[1.25rem] z-50 bg-white/70 backdrop-blur-3xl shadow-[0_-8px_32px_0_rgba(45,47,49,0.04)] flex justify-around items-center px-4 pb-2 pt-1.5">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <div key={tab.id} className="relative flex items-center justify-center w-12 h-10">
            <button
              id={`nav-${tab.id}`}
              onClick={() => onTabChange(tab.id)}
              className={
                isActive
                  ? 'absolute -top-3.5 flex flex-col items-center justify-center bg-gradient-to-br from-[#8800de] to-[#c683ff] text-white rounded-full w-10 h-10 border-[5px] border-[#f6f6f8] shadow-sm shadow-[#8800de]/30 transition-all duration-300 ease-out z-10 box-content'
                  : 'flex flex-col items-center justify-center text-[#5a5c5d] px-1 py-1 hover:text-[#8800de] transition-colors duration-200'
              }
              aria-label={tab.label}
            >
              <span
                className={`material-symbols-outlined ${isActive ? 'mb-0 text-[20px]' : 'mb-0.5 text-[18px]'}`}
                style={{ fontVariationSettings: isActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                {tab.icon}
              </span>
              {!isActive && (
                <span className="font-label text-[8px] uppercase tracking-[0.05em] font-bold">
                  {tab.label}
                </span>
              )}
            </button>
          </div>
        );
      })}
    </nav>
  );
}
