import { motion } from 'framer-motion';
import { Quote } from 'lucide-react';
import { getDailyQuote } from '../../utils/helpers';

const QuoteWidget = () => {
  const quote = getDailyQuote();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
      className="card p-5 bg-gradient-to-br from-primary-50 to-purple-50 dark:from-primary-900/20 dark:to-purple-900/20 border-primary-100 dark:border-primary-800"
    >
      <Quote size={24} className="text-primary-400 mb-3" />
      <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed italic">"{quote.text}"</p>
      <p className="text-xs text-primary-600 dark:text-primary-400 font-medium mt-2">— {quote.author}</p>
    </motion.div>
  );
};

export default QuoteWidget;
