import { motion } from 'framer-motion';
import MobileCard from './MobileCard.jsx';

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };

export default function Grid({ mobiles }) {
  return (
    // key forces the stagger to replay when the result set changes
    <motion.div key={mobiles.map((m) => m._id).join()} variants={container} initial="hidden" animate="show"
      className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
      {mobiles.map((m) => <MobileCard key={m._id} mobile={m} />)}
    </motion.div>
  );
}
