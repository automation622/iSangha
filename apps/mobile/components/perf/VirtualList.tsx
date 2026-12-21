import { forwardRef, memo, useCallback, type ReactElement, type Ref } from 'react';
import { View } from 'react-native';
import {
  FlashList,
  type FlashListProps,
  type FlashListRef,
  type ListRenderItem,
} from '@shopify/flash-list';

export type { FlashListRef as VirtualListRef, ListRenderItem };

/**
 * VirtualList — the one list primitive for iSangha, backed by FlashList v2.
 *
 * FlashList v2 is JS-only (no native module, so Expo Go keeps working),
 * New-Architecture only (SDK 58 / RN 0.88 always is), and measures items
 * synchronously — there is no `estimatedItemSize` to guess any more.
 * Cells are recycled, so row components must be pure functions of their
 * item: local state that belongs to an item must be keyed by item id
 * (see `useRecyclingState` from @shopify/flash-list) and images inside
 * rows must pass a `recyclingKey` (BlurUpImage does this for you).
 *
 * Use this instead of ScrollView + map for any list that can grow
 * (feeds, rooms, practitioners, teachings). It must own its scroll
 * container: never nest it inside a same-direction ScrollView, or
 * virtualization is defeated and every row renders. Put screen chrome
 * in `ListHeaderComponent` / `ListFooterComponent` instead.
 *
 * `gap` renders a fixed separator between rows (FlashList has no
 * contentContainer gap for cells). `itemHeight` / `estimatedItemSize`
 * from the old FlatList seam are accepted and ignored — v2 measures.
 */
export interface VirtualListProps<T>
  extends Omit<FlashListProps<T>, 'data' | 'renderItem' | 'keyExtractor' | 'ItemSeparatorComponent'> {
  data: readonly T[];
  keyOf: (item: T, index: number) => string;
  renderItem: ListRenderItem<T>;
  /** Fixed spacing between rows, in points. */
  gap?: number;
  /** @deprecated FlashList v2 measures items; accepted for seam compat. */
  itemHeight?: number;
  /** @deprecated FlashList v2 removed size estimates; accepted for seam compat. */
  estimatedItemSize?: number;
}

function VirtualListInner<T>(
  { data, keyOf, gap, horizontal, itemHeight: _itemHeight, estimatedItemSize: _estimated, ...rest }: VirtualListProps<T>,
  ref: Ref<FlashListRef<T>>,
) {
  const separator = useCallback(
    () => <View style={horizontal ? { width: gap } : { height: gap }} />,
    [gap, horizontal],
  );
  return (
    <FlashList
      ref={ref}
      {...rest}
      data={data as T[]}
      keyExtractor={keyOf}
      horizontal={horizontal}
      // Render ~1.5 screens ahead: enough that fast flicks on iPhone 12
      // never show blank cells, without keeping the whole feed mounted.
      drawDistance={rest.drawDistance ?? 600}
      showsVerticalScrollIndicator={rest.showsVerticalScrollIndicator ?? false}
      showsHorizontalScrollIndicator={rest.showsHorizontalScrollIndicator ?? false}
      ItemSeparatorComponent={gap ? separator : undefined}
    />
  );
}

export const VirtualList = memo(forwardRef(VirtualListInner)) as <T>(
  props: VirtualListProps<T> & { ref?: Ref<FlashListRef<T>> },
) => ReactElement;
