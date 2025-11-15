"use client";

import React, { useState, useEffect } from 'react';

interface TypingEffectProps {
  text: string;
  speed?: number; // ms per character
  trigger?: any; // Any prop that, when changed, restarts the animation
}

const TypingEffect: React.FC<TypingEffectProps> = ({ text, speed = 70, trigger }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    setDisplayedText(''); // Reset text when trigger changes
    setCurrentIndex(0); // Reset index
  }, [trigger]);

  useEffect(() => {
    if (currentIndex < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[currentIndex]);
        setCurrentIndex((prev) => prev + 1);
      }, speed);
      return () => clearTimeout(timeout);
    }
  }, [currentIndex, text, speed]);

  return (
    <span>
      {displayedText}
      {currentIndex < text.length && <span className="animate-blink">|</span>}
    </span>
  );
};

export default TypingEffect;