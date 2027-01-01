'use client';
import { useEffect } from 'react';
import { useCart } from '@/stores/cart-store';
import { useFavorites } from '@/stores/favorites-store';
import { useOrderStore } from '@/stores/order-store';
import { useGuestOrders } from '@/stores/guest-orders-store';
import { getMenu } from '@/lib/api/menu';
import { apiProductToFood } from '@/lib/menu-adapter';

async function refreshCart() {
  const menu = await getMenu();
  const products = new Map(
    menu.categories.flatMap((group) =>
      group.products.map(
        (item) => [item.id, apiProductToFood(item, group.name)] as const,
      ),
    ),
  );
  useCart.setState((state) => ({
    items: state.items.map((item) => {
      const food = products.get(item.productId);
      if (!food?.available) return item;
      return {
        ...item,
        slug: food.slug,
        titleSnapshotForUI: food.title,
        imageSnapshotForUI: food.image,
        shortDescriptionSnapshotForUI: food.shortDescription,
        unitPriceSnapshotForUI: food.price,
        selectedOptions: item.selectedOptions.map(
          (option) =>
            food.addons.find((value) => value.id === option.id) ?? option,
        ),
      };
    }),
  }));
}
export function StoreHydrator() {
  useEffect(() => {
    void Promise.all([
      useCart.persist.rehydrate(),
      useFavorites.persist.rehydrate(),
      useOrderStore.persist.rehydrate(),
      useGuestOrders.persist.rehydrate(),
    ]).then(() => {
      if (useCart.getState().items.length === 0)
        useOrderStore.getState().clearCoupon();
      else
        void refreshCart().catch(() => {
          /* Keep the saved cart offline. Checkout validates the live quote. */
        });
      useOrderStore.getState().markHydrated();
      useGuestOrders.getState().markHydrated();
    });
  }, []);
  return null;
}
