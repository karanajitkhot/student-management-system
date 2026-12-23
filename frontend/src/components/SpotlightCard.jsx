import { useCallback, useRef } from 'react';
import { motion } from 'motion/react';

export default function SpotlightCard({ children, className = '', index = 0, style }) {
  const cardRef = useRef(null);

  const handleMouseMove = useCallback((event) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--spot-x', `${event.clientX - rect.left}px`);
    el.style.setProperty('--spot-y', `${event.clientY - rect.top}px`);
  }, []);

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      className={`spotlight-card ${className}`}
      style={style}
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: 0.36,
        delay: Math.min(index * 0.055, 0.35),
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{ y: -3, transition: { type: 'spring', stiffness: 420, damping: 26 } }}
    >
      {children}
    </motion.div>
  );
}

