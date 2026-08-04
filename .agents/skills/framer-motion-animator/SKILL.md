---
name: framer-motion-animator
description: Specialized animation skill for adding Framer Motion micro-interactions, page transitions, magnetic buttons, skeleton shimmers, and stagger list reveals.
---

# Framer Motion Animation Skill

## ✨ Core Animation Patterns

### 1. Staggered List Entrance
```tsx
import { motion } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};
```

### 2. Smooth Page Fade & Scale
```tsx
<motion.div
  initial={{ opacity: 0, scale: 0.98 }}
  animate={{ opacity: 1, scale: 1 }}
  exit={{ opacity: 0, scale: 0.98 }}
  transition={{ duration: 0.3 }}
>
  {children}
</motion.div>
```

### 3. Magnetic Hover Button
```tsx
<motion.button
  whileHover={{ scale: 1.04, y: -2 }}
  whileTap={{ scale: 0.96 }}
  transition={{ type: 'spring', stiffness: 400, damping: 17 }}
>
  Interactive Button
</motion.button>
```
