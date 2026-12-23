import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring, useTransform, motion } from 'motion/react';

export default function AnimatedCounter({ value = 0, suffix = '', decimals = 0 }) {
  const numericValue = Number(value) || 0;
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    stiffness: 90,
    damping: 20,
    mass: 0.7,
  });
  const display = useTransform(springValue, (latest) =>
    decimals > 0 ? `${latest.toFixed(decimals)}${suffix}` : `${Math.round(latest)}${suffix}`
  );
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      motionValue.set(0);
      const id = requestAnimationFrame(() => motionValue.set(numericValue));
      return () => cancelAnimationFrame(id);
    }
    motionValue.set(numericValue);
    return undefined;
  }, [numericValue, motionValue]);

  return <motion.span>{display}</motion.span>;
}

