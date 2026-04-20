import React from 'react';

export default function TopBar({ onMenuClick, onSettingsClick }) {
  return (
    <header className="fixed top-0 w-full z-50 bg-[#f6f6f8]/70 backdrop-blur-3xl shadow-[0_32px_32px_0_rgba(45,47,49,0.04)]">
      <div className="flex justify-between items-center px-6 py-4 w-full">
        <button
          id="menu-btn"
          onClick={onMenuClick}
          className="text-[#8800de] hover:opacity-80 transition-opacity active:scale-90 duration-200"
          aria-label="Menu"
        >
          <span className="material-symbols-outlined">grid_view</span>
        </button>

        <div className="flex items-center gap-2">
          <img src="/logo_app.png" className="w-8 h-8 object-contain" alt="Logo" />
          <h1 className="font-headline tracking-[-0.02em] uppercase font-bold text-xl text-[#2d2f31]">
            MINIMONSTER
          </h1>
        </div>

        <button
          id="settings-btn"
          onClick={onSettingsClick}
          className="text-[#5a5c5d] hover:opacity-80 transition-opacity active:scale-90 duration-200"
          aria-label="Settings"
        >
          <span className="material-symbols-outlined">settings</span>
        </button>
      </div>
    </header>
  );
}
