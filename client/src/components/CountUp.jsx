import { useEffect, useRef } from 'react';
import { animate } from 'framer-motion';

const defaultFormat = (n) => Math.round(n).toLocaleString('en-IN');

// Animates a number from its previous value to the new one
export default function CountUp({ value = 0, format = defaultFormat }) {
  const ref = useRef(null);
  const from = useRef(0);

  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: 'easeOut',
      onUpdate: (v) => {
        from.current = v;
        if (ref.current) ref.current.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  return <span ref={ref}>{format(0)}</span>;
}
