import React, { useEffect, useRef, useState } from 'react';

interface CartCountBadgeProps {
  count: number;
  testId?: string;
}

/**
 * Shared header cart counter that pulses (scale 1 -> 1.25 -> 1) when items are added,
 * keeping the initial header free of heavy animation runtime chunks.
 */
export const CartCountBadge: React.FC<CartCountBadgeProps> = ({ count, testId }) => {
  const prevCountRef = useRef(count);
  const [bumpKey, setBumpKey] = useState(0);

  useEffect(() => {
    if (count > prevCountRef.current) {
      setBumpKey((k) => k + 1);
    }
    prevCountRef.current = count;
  }, [count]);

  return (
    <span
      key={bumpKey}
      data-testid={testId}
      className={
        bumpKey > 0
          ? 'editorial-cart-bump lining-nums'
          : 'inline-block origin-center lining-nums'
      }
    >
      {count}
    </span>
  );
};
