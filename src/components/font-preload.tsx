'use client';

import ReactDOM from 'react-dom';

export function FontPreload() {
  if (typeof document !== 'undefined') {
    // Preconnect to Google Fonts
    ReactDOM.preconnect('https://fonts.googleapis.cn');
    ReactDOM.preconnect('https://fonts.gstatic.cn');
    
    // Preload font stylesheet
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.cn/css2?family=Noto+Sans+SC:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(link);
  }
  return null;
}
