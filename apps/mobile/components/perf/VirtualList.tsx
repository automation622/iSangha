import { memo, type ReactElement } from 'react';
import { FlatList, type FlatListProps, type ListRenderItem } from 'react-native';

/**
 * List virtualization seam. Today: tuned FlatList (window, batching,
 * clipped subviews, stable keys). Swap internals for FlashList here once
 * the dev build lands — call sites keep this API. Use for feeds/rooms/
 * practitioners instead of ScrollView+map on long lists.
 */
export interface VirtualListProps<T> extends Omit<FlatListProps<T>, 'renderItem' | 'keyExtractor'> {
  data: readonly T[];
  keyOf: (item: T, index: number) => string;
  renderItem: ListRenderItem<T>;
  /** Fixed row height enables getItemLayout fast path. */
  itemHeight?: number;
  estimatedItemSize?: number;
}

function VirtualListInner<T>({ data, keyOf, itemHeight, estimatedItemSize: _e, ...rest }: VirtualListProps<T>) {
  return (
    <FlatList
      {...rest}
      data={data as T[]}
      keyExtractor={keyOf}
      initialNumToRender={8}
      maxToRenderPerBatch={8}
      windowSize={7}
      updateCellsBatchingPeriod={50}
      removeClippedSubviews
      getItemLayout={itemHeight ? (_d, index) => ({ length: itemHeight, offset: itemHeight * index, index }) : undefined}
    />
  );
}
export const VirtualList = memo(VirtualListInner) as <T>(p: VirtualListProps<T>) => ReactElement;
