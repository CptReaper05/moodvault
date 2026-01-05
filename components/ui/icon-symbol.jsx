// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from '@expo/vector-icons/MaterialIcons';

/**
 * Add your SF Symbols to Material Icons mappings here.
 * - see Material Icons in the [Icons Directory](https://icons.expo.fyi).
 * - see SF Symbols in the [SF Symbols](https://developer.apple.com/sf-symbols/) app.
 */
const MAPPING = {
  'house.fill': 'home',
  'house': 'home',
  'book.fill': 'menu-book',
  'book': 'menu-book',
  'leaf.fill': 'spa',
  'leaf': 'spa',
  'paperplane.fill': 'send',
  'chevron.left.forwardslash.chevron.right': 'code',
  'chevron.right': 'chevron-right',
  'pencil.circle.fill': 'edit',
  'chart.line.uptrend.xyaxis': 'trending-up',
  'bubble.left.and.bubble.right.fill': 'chat-bubble',
  // Chat page icons
  'self_improvement': 'self-improvement',
  'add_circle': 'add-circle',
  'send': 'send',
  'settings': 'settings',
  'more_vert': 'more-vert',
  'arrow_back': 'arrow-back',
  'mic': 'mic',
  // Other icons
  'home': 'home',
  'book_2': 'menu-book',
  'spa': 'spa',
  'arrow_back': 'arrow-back',
  'psychology': 'psychology',
  'trending_up': 'trending-up',
  'add_circle': 'add-circle',
  'local_fire_department': 'local-fire-department',
  'lightbulb': 'lightbulb',
  'rainy': 'cloud-queue',
  'sentiment_satisfied': 'sentiment-satisfied',
  'sentiment_neutral': 'sentiment-neutral',
  'sentiment_dissatisfied': 'sentiment-dissatisfied',
  'sentiment_very_satisfied': 'sentiment-very-satisfied',
  'play_arrow': 'play-arrow',
  'groups': 'groups',
  'person.fill': 'person',
  'person': 'person',
  'grid.fill': 'grid-view',
  'grid': 'grid-view',
};

/**
 * An icon component that uses native SF Symbols on iOS, and Material Icons on Android and web.
 * This ensures a consistent look across platforms, and optimal resource usage.
 * Icon `name`s are based on SF Symbols and require manual mapping to Material Icons.
 */
export function IconSymbol({
  name,
  size = 24,
  color,
  style,
  weight,
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}

