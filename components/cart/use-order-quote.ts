'use client';
import { useEffect, useMemo, useState } from 'react';
import { quoteOrder, type ApiQuote } from '@/lib/api/orders';
import { cartItemsToApiLines } from '@/lib/cart-api';
import type { CartItem } from '@/stores/cart-store';
import type { DeliveryMethod } from '@/types/order';

export function useOrderQuote(
  items: CartItem[],
  couponCode: string,
  fulfillmentType: DeliveryMethod,
) {
  const request = useMemo(
    () => ({
      items: cartItemsToApiLines(items),
      fulfillmentType,
      ...(couponCode ? { couponCode } : {}),
    }),
    [items, couponCode, fulfillmentType],
  );
  const [estimate, setEstimate] = useState<{
    request: typeof request;
    quote?: ApiQuote;
    message?: string;
  }>();
  useEffect(() => {
    if (!request.items.length) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      quoteOrder(request, controller.signal)
        .then((quote) => {
          if (!controller.signal.aborted) setEstimate({ request, quote });
        })
        .catch((reason) => {
          if (!controller.signal.aborted)
            setEstimate({
              request,
              message:
                reason instanceof Error
                  ? reason.message
                  : 'امکان بررسی قیمت وجود ندارد.',
            });
        });
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [request]);
  const current = estimate?.request === request ? estimate : null;
  return {
    request,
    quote: current?.quote,
    quoteError: current?.message,
    setQuote: (quote: ApiQuote) => setEstimate({ request, quote }),
  };
}
