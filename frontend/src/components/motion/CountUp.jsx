import { useSpring, useTransform, motion } from 'framer-motion';
import { useEffect } from 'react';

export default function CountUp({ target, inView }) {
  const spring = useSpring(0, { stiffness: 60, damping: 20 });
  const display = useTransform(spring, (v) => Math.round(v));

  useEffect(() => {
    if (inView) spring.set(target);
  }, [inView, target, spring]);

  return <motion.span>{display}</motion.span>;
}
