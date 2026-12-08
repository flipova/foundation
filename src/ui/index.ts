/**
 * The unified components: `import { Button, Card } from '@flipova/foundation/ui'`. Each one renders the component of
 * the library chosen in <FlipovaProvider adapter={...}> with the design applied, and falls back to the flipova
 * provider when that library does not have it (or when no provider is mounted).
 *
 * Each one is wired to its own flipova implementation (the fallback), so that an app which imports `Button` bundles
 * `Button` and not the 57 components: the pure-call annotations let its bundler drop the ones it does not use.
 */
import { createUi } from './create';
import { Button as FlipovaButton } from '../providers/flipova/components/Button';
import { Text as FlipovaText } from '../providers/flipova/components/Text';
import { Heading as FlipovaHeading } from '../providers/flipova/components/Heading';
import { Input as FlipovaInput } from '../providers/flipova/components/Input';
import { Textarea as FlipovaTextarea } from '../providers/flipova/components/Textarea';
import { Select as FlipovaSelect } from '../providers/flipova/components/Select';
import { Checkbox as FlipovaCheckbox } from '../providers/flipova/components/Checkbox';
import { RadioGroup as FlipovaRadioGroup } from '../providers/flipova/components/RadioGroup';
import { Switch as FlipovaSwitch } from '../providers/flipova/components/Switch';
import { Card as FlipovaCard } from '../providers/flipova/components/Card';
import { Badge as FlipovaBadge } from '../providers/flipova/components/Badge';
import { Avatar as FlipovaAvatar } from '../providers/flipova/components/Avatar';
import { Divider as FlipovaDivider } from '../providers/flipova/components/Divider';
import { Modal as FlipovaModal } from '../providers/flipova/components/Modal';
import { Tabs as FlipovaTabs } from '../providers/flipova/components/Tabs';
import { Alert as FlipovaAlert } from '../providers/flipova/components/Alert';
import { Toast as FlipovaToast } from '../providers/flipova/components/Toast';
import { Progress as FlipovaProgress } from '../providers/flipova/components/Progress';
import { Skeleton as FlipovaSkeleton } from '../providers/flipova/components/Skeleton';
import { Spinner as FlipovaSpinner } from '../providers/flipova/components/Spinner';
import { Accordion as FlipovaAccordion } from '../providers/flipova/components/Accordion';
import { ActionSheet as FlipovaActionSheet } from '../providers/flipova/components/ActionSheet';
import { AlertDialog as FlipovaAlertDialog } from '../providers/flipova/components/AlertDialog';
import { BottomSheet as FlipovaBottomSheet } from '../providers/flipova/components/BottomSheet';
import { Box as FlipovaBox } from '../providers/flipova/components/Box';
import { Calendar as FlipovaCalendar } from '../providers/flipova/components/Calendar';
import { Center as FlipovaCenter } from '../providers/flipova/components/Center';
import { DateTimePicker as FlipovaDateTimePicker } from '../providers/flipova/components/DateTimePicker';
import { Drawer as FlipovaDrawer } from '../providers/flipova/components/Drawer';
import { Fab as FlipovaFab } from '../providers/flipova/components/Fab';
import { FlatList as FlipovaFlatList } from '../providers/flipova/components/FlatList';
import { FormControl as FlipovaFormControl } from '../providers/flipova/components/FormControl';
import { Grid as FlipovaGrid } from '../providers/flipova/components/Grid';
import { HStack as FlipovaHStack } from '../providers/flipova/components/HStack';
import { Icon as FlipovaIcon } from '../providers/flipova/components/Icon';
import { Image as FlipovaImage } from '../providers/flipova/components/Image';
import { ImageBackground as FlipovaImageBackground } from '../providers/flipova/components/ImageBackground';
import { ImageViewer as FlipovaImageViewer } from '../providers/flipova/components/ImageViewer';
import { InputAccessoryView as FlipovaInputAccessoryView } from '../providers/flipova/components/InputAccessoryView';
import { KeyboardAvoidingView as FlipovaKeyboardAvoidingView } from '../providers/flipova/components/KeyboardAvoidingView';
import { LiquidGlass as FlipovaLiquidGlass } from '../providers/flipova/components/LiquidGlass';
import { Link as FlipovaLink } from '../providers/flipova/components/Link';
import { Menu as FlipovaMenu } from '../providers/flipova/components/Menu';
import { Popover as FlipovaPopover } from '../providers/flipova/components/Popover';
import { Portal as FlipovaPortal } from '../providers/flipova/components/Portal';
import { Pressable as FlipovaPressable } from '../providers/flipova/components/Pressable';
import { RefreshControl as FlipovaRefreshControl } from '../providers/flipova/components/RefreshControl';
import { SafeAreaView as FlipovaSafeAreaView } from '../providers/flipova/components/SafeAreaView';
import { ScrollView as FlipovaScrollView } from '../providers/flipova/components/ScrollView';
import { SectionList as FlipovaSectionList } from '../providers/flipova/components/SectionList';
import { Slider as FlipovaSlider } from '../providers/flipova/components/Slider';
import { StatusBar as FlipovaStatusBar } from '../providers/flipova/components/StatusBar';
import { Table as FlipovaTable } from '../providers/flipova/components/Table';
import { Tooltip as FlipovaTooltip } from '../providers/flipova/components/Tooltip';
import { View as FlipovaView } from '../providers/flipova/components/View';
import { VirtualizedList as FlipovaVirtualizedList } from '../providers/flipova/components/VirtualizedList';
import { VStack as FlipovaVStack } from '../providers/flipova/components/VStack';

export const Button = /* @__PURE__ */ createUi('Button', FlipovaButton);
export const Text = /* @__PURE__ */ createUi('Text', FlipovaText);
export const Heading = /* @__PURE__ */ createUi('Heading', FlipovaHeading);
export const Input = /* @__PURE__ */ createUi('Input', FlipovaInput);
export const Textarea = /* @__PURE__ */ createUi('Textarea', FlipovaTextarea);
export const Select = /* @__PURE__ */ createUi('Select', FlipovaSelect);
export const Checkbox = /* @__PURE__ */ createUi('Checkbox', FlipovaCheckbox);
export const RadioGroup = /* @__PURE__ */ createUi('RadioGroup', FlipovaRadioGroup);
export const Switch = /* @__PURE__ */ createUi('Switch', FlipovaSwitch);
export const Card = /* @__PURE__ */ createUi('Card', FlipovaCard);
export const Badge = /* @__PURE__ */ createUi('Badge', FlipovaBadge);
export const Avatar = /* @__PURE__ */ createUi('Avatar', FlipovaAvatar);
export const Divider = /* @__PURE__ */ createUi('Divider', FlipovaDivider);
export const Modal = /* @__PURE__ */ createUi('Modal', FlipovaModal);
export const Tabs = /* @__PURE__ */ createUi('Tabs', FlipovaTabs);
export const Alert = /* @__PURE__ */ createUi('Alert', FlipovaAlert);
export const Toast = /* @__PURE__ */ createUi('Toast', FlipovaToast);
export const Progress = /* @__PURE__ */ createUi('Progress', FlipovaProgress);
export const Skeleton = /* @__PURE__ */ createUi('Skeleton', FlipovaSkeleton);
export const Spinner = /* @__PURE__ */ createUi('Spinner', FlipovaSpinner);
export const Accordion = /* @__PURE__ */ createUi('Accordion', FlipovaAccordion);
export const ActionSheet = /* @__PURE__ */ createUi('ActionSheet', FlipovaActionSheet);
export const AlertDialog = /* @__PURE__ */ createUi('AlertDialog', FlipovaAlertDialog);
export const BottomSheet = /* @__PURE__ */ createUi('BottomSheet', FlipovaBottomSheet);
export const Box = /* @__PURE__ */ createUi('Box', FlipovaBox);
export const Calendar = /* @__PURE__ */ createUi('Calendar', FlipovaCalendar);
export const Center = /* @__PURE__ */ createUi('Center', FlipovaCenter);
export const DateTimePicker = /* @__PURE__ */ createUi('DateTimePicker', FlipovaDateTimePicker);
export const Drawer = /* @__PURE__ */ createUi('Drawer', FlipovaDrawer);
export const Fab = /* @__PURE__ */ createUi('Fab', FlipovaFab);
export const FlatList = /* @__PURE__ */ createUi('FlatList', FlipovaFlatList);
export const FormControl = /* @__PURE__ */ createUi('FormControl', FlipovaFormControl);
export const Grid = /* @__PURE__ */ createUi('Grid', FlipovaGrid);
export const HStack = /* @__PURE__ */ createUi('HStack', FlipovaHStack);
export const Icon = /* @__PURE__ */ createUi('Icon', FlipovaIcon);
export const Image = /* @__PURE__ */ createUi('Image', FlipovaImage);
export const ImageBackground = /* @__PURE__ */ createUi('ImageBackground', FlipovaImageBackground);
export const ImageViewer = /* @__PURE__ */ createUi('ImageViewer', FlipovaImageViewer);
export const InputAccessoryView = /* @__PURE__ */ createUi('InputAccessoryView', FlipovaInputAccessoryView);
export const KeyboardAvoidingView = /* @__PURE__ */ createUi('KeyboardAvoidingView', FlipovaKeyboardAvoidingView);
export const LiquidGlass = /* @__PURE__ */ createUi('LiquidGlass', FlipovaLiquidGlass);
export const Link = /* @__PURE__ */ createUi('Link', FlipovaLink);
export const Menu = /* @__PURE__ */ createUi('Menu', FlipovaMenu);
export const Popover = /* @__PURE__ */ createUi('Popover', FlipovaPopover);
export const Portal = /* @__PURE__ */ createUi('Portal', FlipovaPortal);
export const Pressable = /* @__PURE__ */ createUi('Pressable', FlipovaPressable);
export const RefreshControl = /* @__PURE__ */ createUi('RefreshControl', FlipovaRefreshControl);
export const SafeAreaView = /* @__PURE__ */ createUi('SafeAreaView', FlipovaSafeAreaView);
export const ScrollView = /* @__PURE__ */ createUi('ScrollView', FlipovaScrollView);
export const SectionList = /* @__PURE__ */ createUi('SectionList', FlipovaSectionList);
export const Slider = /* @__PURE__ */ createUi('Slider', FlipovaSlider);
export const StatusBar = /* @__PURE__ */ createUi('StatusBar', FlipovaStatusBar);
export const Table = /* @__PURE__ */ createUi('Table', FlipovaTable);
export const Tooltip = /* @__PURE__ */ createUi('Tooltip', FlipovaTooltip);
export const View = /* @__PURE__ */ createUi('View', FlipovaView);
export const VirtualizedList = /* @__PURE__ */ createUi('VirtualizedList', FlipovaVirtualizedList);
export const VStack = /* @__PURE__ */ createUi('VStack', FlipovaVStack);

export { componentsOf, coverageOf, useComponents, type Coverage } from './resolve';
export {
  FlipovaProvider,
  useBreakpoint,
  useProviderName,
  useResolvedTheme,
  useResponsive,
  type FlipovaProviderProps,
} from '../providers';
export type { Responsive } from '../contract/responsive';
export type * from '../contract/types';
