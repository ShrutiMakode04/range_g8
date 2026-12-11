import { useEffect, useState } from 'react';

const SYMBOLS = ['R', 'max', 'min', '−', '📏', '↕', '↔', '∞', '62', '17', '45', '→', '8', '23', '99', '3', '⟵', '📊', '∑'];

export default function FloatingNumbers() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const generated = Array.from({ length: 24 }, (_, i) => ({
      id: i,
      symbol: SYMBOLS[i % SYMBOLS.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 1.5 + Math.random() * 2,
      duration: 15 + Math.random() * 20,
      delay: Math.random() * 10,
    }));
    setItems(generated);
  }, []);

  return (
    <div className="floating-numbers" aria-hidden="true">
      {items.map(item => (
        <span
          key={item.id}
          className="floating-number"
          style={{
            left: `${item.x}%`,
            top: `${item.y}%`,
            fontSize: `${item.size}rem`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
          }}
        >
          {item.symbol}
        </span>
      ))}
    </div>
  );
}
