import Accordion from "@sincpro/mobile-ui/Display/Display.Accordion";
import AmountSummary from "@sincpro/mobile-ui/Display/Display.AmountSummary";
import Attachments from "@sincpro/mobile-ui/Display/Display.Attachments";
import Avatar from "@sincpro/mobile-ui/Display/Display.Avatar";
import AvatarGroup from "@sincpro/mobile-ui/Display/Display.AvatarGroup";
import Badge, {
  type BadgeProps,
  BadgeVariants,
} from "@sincpro/mobile-ui/Display/Display.Badge";
import Card from "@sincpro/mobile-ui/Display/Display.Card";
import Carousel from "@sincpro/mobile-ui/Display/Display.Carousel";
import Chip from "@sincpro/mobile-ui/Display/Display.Chip";
import { CircleButton } from "@sincpro/mobile-ui/Display/Display.CircleButton";
import CopyableText from "@sincpro/mobile-ui/Display/Display.CopyableText";
import CountRecords from "@sincpro/mobile-ui/Display/Display.CountRecords";
import DataTable from "@sincpro/mobile-ui/Display/Display.DataTable";
import Date from "@sincpro/mobile-ui/Display/Display.Date";
import Divider from "@sincpro/mobile-ui/Display/Display.Divider";
import DocumentPreview from "@sincpro/mobile-ui/Display/Display.DocumentPreview";
import DocumentViewer from "@sincpro/mobile-ui/Display/Display.DocumentViewer";
import ExpoImage from "@sincpro/mobile-ui/Display/Display.ExpoImage";
import GradientSurface from "@sincpro/mobile-ui/Display/Display.GradientSurface";
import Icon from "@sincpro/mobile-ui/Display/Display.Icon";
import IconBadge from "@sincpro/mobile-ui/Display/Display.IconBadge";
import DisplayImage from "@sincpro/mobile-ui/Display/Display.Image";
import KeyValue from "@sincpro/mobile-ui/Display/Display.KeyValue";
import ListGroup from "@sincpro/mobile-ui/Display/Display.ListGroup";
import ListItem from "@sincpro/mobile-ui/Display/Display.ListItem";
import Logo from "@sincpro/mobile-ui/Display/Display.Logo";
import MediaCard from "@sincpro/mobile-ui/Display/Display.MediaCard";
import MediaEmbed from "@sincpro/mobile-ui/Display/Display.MediaEmbed";
import MenuButton from "@sincpro/mobile-ui/Display/Display.MenuButton";
import { MenuCard } from "@sincpro/mobile-ui/Display/Display.MenuCard";
import { MenuGrid } from "@sincpro/mobile-ui/Display/Display.MenuGrid";
import Monetary from "@sincpro/mobile-ui/Display/Display.Monetary";
import Pattern from "@sincpro/mobile-ui/Display/Display.Pattern";
import PriceTag from "@sincpro/mobile-ui/Display/Display.PriceTag";
import ProductCard from "@sincpro/mobile-ui/Display/Display.ProductCard";
import Rating from "@sincpro/mobile-ui/Display/Display.Rating";
import SearchHistory from "@sincpro/mobile-ui/Display/Display.SearchHistory";
import SectionHeader from "@sincpro/mobile-ui/Display/Display.SectionHeader";
import Stat from "@sincpro/mobile-ui/Display/Display.Stat";
import StatCard from "@sincpro/mobile-ui/Display/Display.StatCard";
import StatusBadge from "@sincpro/mobile-ui/Display/Display.StatusBadge";
import StatusDot from "@sincpro/mobile-ui/Display/Display.StatusDot";
import Story from "@sincpro/mobile-ui/Display/Display.Story";
import StoryTray from "@sincpro/mobile-ui/Display/Display.StoryTray";
import StoryViewer from "@sincpro/mobile-ui/Display/Display.StoryViewer";
import SwipeableRow from "@sincpro/mobile-ui/Display/Display.SwipeableRow";
import Tag from "@sincpro/mobile-ui/Display/Display.Tag";
import Timeline from "@sincpro/mobile-ui/Display/Display.Timeline";
import Tooltip from "@sincpro/mobile-ui/Display/Display.Tooltip";

export type {
  AttachmentFile,
  AttachmentRowProps,
  AttachmentsProps,
  AttachmentTransfer,
} from "@sincpro/mobile-ui/Display/Display.Attachments";
export const Display = {
  StatusBadge,
  AmountSummary,
  Badge,
  BadgeVariants,
  Accordion,
  Attachments,
  Avatar,
  AvatarGroup,
  Card,
  Carousel,
  Chip,
  Tag,
  Image: DisplayImage,
  ExpoImage,
  DocumentPreview,
  DocumentViewer,
  MediaCard,
  MediaEmbed,
  Story,
  StoryTray,
  StoryViewer,
  ListItem,
  ListGroup,
  KeyValue,
  DataTable,
  Stat,
  StatCard,
  StatusDot,
  PriceTag,
  ProductCard,
  Timeline,
  SearchHistory,
  SectionHeader,
  Rating,
  SwipeableRow,
  Tooltip,
  IconBadge,
  CopyableText,
  Date,
  Divider,
  GradientSurface,
  Icon,
  CountRecords,
  Logo,
  CircleButton,
  MenuButton,
  MenuCard,
  MenuGrid,
  Monetary,
  Pattern,
};

export { type BadgeProps, BadgeVariants };
export type {
  AmountSummaryRootProps,
  AmountSummaryRowProps,
  AmountSummaryTotalProps,
} from "@sincpro/mobile-ui/Display/Display.AmountSummary";
export type {
  CarouselControlsProps,
  CarouselProps,
} from "@sincpro/mobile-ui/Display/Display.Carousel";
export type { CircleButtonProps } from "@sincpro/mobile-ui/Display/Display.CircleButton";
export type { DocumentPreviewProps } from "@sincpro/mobile-ui/Display/Display.DocumentPreview";
export type { DocumentViewerProps } from "@sincpro/mobile-ui/Display/Display.DocumentViewer";
export type { IconProps } from "@sincpro/mobile-ui/Display/Display.Icon";
export type { ListGroupProps } from "@sincpro/mobile-ui/Display/Display.ListGroup";
export type { ListItemProps } from "@sincpro/mobile-ui/Display/Display.ListItem";
export type { MenuCardProps } from "@sincpro/mobile-ui/Display/Display.MenuCard";
export type { MenuGridItem } from "@sincpro/mobile-ui/Display/Display.MenuGrid";
export {
  defineStatuses,
  resolveStatus,
  type StatusBadgeProps,
  type StatusDefinition,
  type StatusMap,
  type StatusTone,
} from "@sincpro/mobile-ui/Display/Display.StatusBadge";
export {
  type DocumentRenderer,
  type DocumentRenderRequest,
  type DocumentRenderResult,
  registerDocumentRenderers,
  resetDocumentRenderers,
} from "@sincpro/mobile-ui/Display/document-renderer";
export { ICON_FONT_FAMILY, ICON_FONTS } from "@sincpro/mobile-ui/Display/icon-font";
export {
  type BuiltInIconName,
  ICON_NAMES,
  type IconName,
} from "@sincpro/mobile-ui/Display/icon-map";
export {
  type CustomIconRegistry,
  type CustomIconRenderer,
  registerIcons,
} from "@sincpro/mobile-ui/Display/icon-registry";
export {
  documentBase64,
  documentMimeType,
  type DocumentPage,
  type DocumentSource,
} from "@sincpro/mobile-ui/utils/document";

export default Display;
