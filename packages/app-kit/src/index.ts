export { ActionDialogProvider, useActionDialog } from "./actions/action-dialog";
export type { ActionState } from "./actions/action-dialog";
export { useConfirmDialog } from "./actions/confirm-dialog";
export type {
  ConfirmOptions,
  HardDeleteConfirmOptions,
} from "./actions/confirm-dialog";

export { FileViewerProvider } from "./file-viewer/file-viewer-provider";
export { useFileViewerStore, useOpenFileViewer } from "./file-viewer/store";
export { useOpenFileViewerFeedback } from "./file-viewer/use-open-file-viewer-feedback";
export type {
  FileViewerFetchBlob,
  FileViewerItem,
  FileViewerKind,
} from "./file-viewer/store";
export type { OpenFileViewerFeedbackOptions } from "./file-viewer/use-open-file-viewer-feedback";

export { DataTable } from "./data-table/data-table";
export { KanbanBoard } from "./kanban/kanban-board";
export type {
  KanbanBoardProps,
  KanbanColumnConfig,
  KanbanColumnTone,
} from "./kanban/types";
export { browserStorage, memoryStorage } from "./data-table/storage";
export type {
  ColumnBadgeConfig,
  ColumnBadgeItem,
  ColumnBadgeVariant,
  ColumnConfig,
  ColumnDataType,
  ColumnFilterOption,
  ColumnFilterValue,
  DataTableMode,
  DataTableProps,
  DataTableQueryState,
  ExportFormat,
  OrigemDado,
  PageSizeMode,
  RowAction,
  TableDownload,
  TableDownloadCustomItem,
  TableInfo,
  TableStorage,
  ToolbarAction,
  ToolbarDependency,
  ToolbarIcon,
  ToolbarNovo,
  ToolbarReload,
} from "./data-table/types";
export { exportFormats } from "./data-table/types";
export { setLastUpdate, useLastUpdate } from "./last-update/store";

export { FormActions } from "./form/form-actions";
export type { FormActionsProps, FormMode } from "./form/form-actions";
export { FormBody, FormFieldSlot } from "./form/form-body";
export type {
  FormBodyProps,
  FormCols,
  FormFieldSlotProps,
} from "./form/form-body";
export { FormDrawerLayout } from "./form/form-drawer-layout";
export type { FormDrawerLayoutProps } from "./form/form-drawer-layout";
export {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  useFormField,
} from "./form/form-field";
export {
  closeFormModal,
  FormModalLayout,
  openFormModal,
} from "./form/form-modal";
export type { FormModalLayoutProps } from "./form/form-modal";
export { FormSheetLayout } from "./form/form-sheet-layout";
export type { FormSheetLayoutProps } from "./form/form-sheet-layout";
export { RHFSwitch } from "./form/rhf-switch";
export { RHFDatePicker } from "./form/rhf-date-picker";
export { RHFDateTimePicker } from "./form/rhf-date-time-picker";
export type { RHFDateTimePickerProps } from "./form/rhf-date-time-picker";
export { RHFRating } from "./form/rhf-rating";
export type { RHFRatingProps } from "./form/rhf-rating";
export { RHFInput } from "./form/rhf-input";
export { RHFArrayInput } from "./form/rhf-array-input";
export type { RHFArrayInputProps } from "./form/rhf-array-input";
export { RHFFieldArray } from "./form/rhf-field-array";
export type {
  RHFFieldArrayProps,
  RHFFieldArrayRenderArgs,
} from "./form/rhf-field-array";
export { RHFMultiSelect } from "./form/rhf-multi-select";
export type { SystemAudienceOptions } from "./system/system-audience";
export { formatSystemAudienceCaption } from "./system/system-audience";
export { SystemAudienceFields } from "./system/system-audience-fields";
export { RHFRadioGroup } from "./form/rhf-radio-group";
export { RHFSingleSelect } from "./form/rhf-single-select";
export { RHFTextarea } from "./form/rhf-textarea";
export { useFormWithDraft } from "./form/use-form-with-draft";
export type {
  UseFormWithDraftOptions,
  UseFormWithDraftResult,
} from "./form/use-form-with-draft";
export {
  hydratePersistedFilter,
  readPersistedDraft,
  useDraftData,
  useDraftStoreMethods,
} from "./form/draft-store-factory";
export type {
  CreateDraftStoreOptions,
  DraftMode,
  FormDraftStoreMethods,
  HydratePersistedFilterOptions,
} from "./form/draft-store-factory";

export { FormPageShell } from "./interfaces/form-page-shell";
export type { FormPageShellProps } from "./interfaces/form-page-shell";
export { ListPageShell } from "./interfaces/list-page-shell";
export type { ListPageShellProps } from "./interfaces/list-page-shell";
export { Stepper } from "./interfaces/stepper";
export type { StepperProps, StepperStep } from "./interfaces/stepper";
export { ResourceRoutes } from "./interfaces/resource-routes";
export type { ResourceRoutesProps } from "./interfaces/resource-routes";
export { RouteOverlayGate } from "./interfaces/route-overlay";
export type { RouteOverlayGateProps } from "./interfaces/route-overlay";

export { AppShell, PageContainer } from "./layout/app-shell";
export { MobileBottomNav } from "./layout/mobile-bottom-nav";
export { ILUMEA_NAV_HREF_ATTR } from "./lib/context-nav-href";
export { formatNameAndSurname, getUserInitials } from "./lib/format-user";
export { LoginShell } from "./auth/login-shell";
export type { LoginLegalLink, LoginShellProps } from "./auth/login-shell";
export { AppKitProvider } from "./provider/app-kit-provider";
export type { AppKitProviderProps } from "./provider/app-kit-provider";
export {
  AppUpdateProvider,
  useAppUpdate,
  useOptionalAppUpdate,
} from "./app-update/app-update-provider";
export {
  formatBuildLabel,
  formatBuildTooltip,
  shortBuildId,
} from "./app-update/version-utils";
export type {
  AppBuildInfo,
  AppUpdateConfig,
  AppUpdateContextValue,
  AppUpdateTabTitleMode,
} from "./app-update/types";
export { PRELOADER_BOOT_ID } from "./preloader/types";
export {
  PreloaderProvider,
  useOptionalPreloader,
  usePreloader,
} from "./preloader/preloader-provider";
export type {
  PreloaderController,
  PreloaderError,
  PreloaderFinishOptions,
  PreloaderNavigate,
  PreloaderProviderProps,
  PreloaderState,
} from "./preloader/types";

export { ForbiddenPage } from "./status/forbidden-page";
export type { ForbiddenPageProps } from "./status/forbidden-page";
export { NotFoundPage } from "./status/not-found-page";
export type { NotFoundPageProps } from "./status/not-found-page";
export { StatusPage } from "./status/status-page";
export type {
  StatusPageAction,
  StatusPageLayout,
  StatusPageProps,
} from "./status/status-page";

export { Can } from "./permissions/can";
export type { CanProps } from "./permissions/can";
export {
  evaluatePermission,
  PermissionsProvider,
  useOptionalPermissions,
  usePermissions,
} from "./permissions/permissions-provider";
export type { PermissionsProviderProps } from "./permissions/permissions-provider";
export { RequirePermission } from "./permissions/require-permission";
export type { RequirePermissionProps } from "./permissions/require-permission";
export type {
  PermissionCheck,
  PermissionMode,
  PermissionRequirement,
  PermissionsContextValue,
} from "./permissions/types";

export { PreferencesPanel } from "./preferences/preferences-panel";
export type {
  PreferencesPanelProps,
  PreferencesPanelSections,
} from "./preferences/preferences-panel";
export type { DraftFormPreferenceItem } from "./preferences/draft-forms-preferences-modal";
export {
  applyIlumeaUserConfig,
  snapshotIlumeaUserConfig,
  subscribeIlumeaUserConfigChanges,
} from "./preferences/user-config-sync";
export type { IlumeaUserConfigSnapshot } from "./preferences/user-config-sync";
export { SystemHealthPanel } from "./health/system-health-panel";
export type {
  ApiHealthClient,
  HealthCheckResult,
  HealthStatus,
  SocketConnectionStatus,
  SocketHealthClient,
  SystemHealthPanelProps,
} from "./health/types";

export { SystemUpdatePanel } from "./system-update/system-update-panel";
export { openReleaseNoteModal } from "./system-update/release-note-modal";
export type { OpenReleaseNoteModalOptions } from "./system-update/release-note-modal";
export { openReleaseNoteFormModal } from "./system-update/release-note-form-modal";
export {
  APP_BOOTED_AT,
  SystemBroadcastController,
  markSystemForceReloadHandled,
} from "./system-update/system-broadcast-controller";
export type {
  SystemBroadcastControllerProps,
  SystemBroadcastModalItem,
} from "./system-update/system-broadcast-controller";
export type {
  CreateSystemReleaseNoteInput,
  SystemForceReloadAdapter,
  SystemForceReloadResult,
  SystemReleaseNoteItem,
  SystemReleaseNotesAdapter,
  SystemSessionsAdapter,
  SystemSessionsSummary,
  SystemUpdateAudience,
  SystemUpdatePanelProps,
} from "./system-update/types";

export { SystemAnnouncementsPanel } from "./system-announcements/system-announcements-panel";
export { openSystemAnnouncementModal } from "./system-announcements/announcement-modal";
export type { OpenSystemAnnouncementModalOptions } from "./system-announcements/announcement-modal";
export {
  ANNOUNCEMENT_FORM_MODAL_ID,
  SYSTEM_ANNOUNCEMENT_FORM_ID,
  SystemAnnouncementForm,
  openSystemAnnouncementFormModal,
} from "./system-announcements/announcement-form-modal";
export type { SystemAnnouncementFormProps } from "./system-announcements/announcement-form-modal";
export {
  isAnnouncementVigente,
  SYSTEM_ANNOUNCEMENT_MESSAGE_LIMIT,
  SYSTEM_ANNOUNCEMENT_TITLE_LIMIT,
} from "./system-announcements/types";
export {
  getNativeNotificationPermission,
  isNativeNotificationSupported,
  isPageOutOfFocus,
  notifyNative,
  requestNativeNotificationPermission,
} from "./system-notifications/native/native-notifications";
export type {
  NativeNotificationPermission,
  NotifyNativeOptions,
} from "./system-notifications/native/native-notifications";
export { useNativeNotifications } from "./system-notifications/native/use-native-notifications";
export type { UseNativeNotificationsResult } from "./system-notifications/native/use-native-notifications";
export { NativeNotificationsCard } from "./system-notifications/native/native-notifications-card";
export { SystemNotificationsPanel } from "./system-notifications/system-notifications-panel";
export {
  NOTIFICATION_FORM_MODAL_ID,
  SYSTEM_NOTIFICATION_FORM_ID,
  SystemNotificationForm,
  openSystemNotificationFormModal,
} from "./system-notifications/notification-form-modal";
export type { SystemNotificationFormProps } from "./system-notifications/notification-form-modal";
export {
  SYSTEM_NOTIFICATION_MESSAGE_LIMIT,
  SYSTEM_NOTIFICATION_TITLE_LIMIT,
} from "./system-notifications/types";
export type {
  CreateSystemNotificationInput,
  SystemNotificationItem,
  SystemNotificationsPanelProps,
  SystemNotificationsPermissions,
} from "./system-notifications/types";

export type {
  CreateSystemAnnouncementInput,
  SystemAnnouncementDeliveryMode,
  SystemAnnouncementItem,
  SystemAnnouncementSeverity,
  SystemAnnouncementTargetOption,
  SystemAnnouncementsPanelProps,
  SystemAnnouncementsPermissions,
} from "./system-announcements/types";

export { AppNavButton } from "./navigation/app-nav-button";
export type { AppNavButtonProps } from "./navigation/app-nav-button";
export {
  filterNavGroups,
  filterNavItems,
  orderMetricsNavItems,
  orderSystemNavItems,
  METRICS_NAV_TAIL,
  SYSTEM_NAV_TAIL,
} from "./navigation/filter-nav";
export { getPermissionForPath } from "./navigation/find-nav-permission";
export { flattenNavItems, filterNavByQuery } from "./navigation/flatten-nav";
export { createFavoritesStore } from "./navigation/favorites";
export {
  collectNavHrefs,
  isNavHrefActive,
  isPathActive,
  itemOrChildActive,
  normalizePath,
} from "./navigation/is-active";
export type {
  AppShellProps,
  LogoutPlacement,
  MobileNavConfig,
  MobileNavItem,
  NavGroup,
  NavIcon,
  NavItem,
  ShellBreadcrumb,
  ShellHeaderMenuItem,
  ShellInboxItem,
  ShellNotification,
  ShellTopbarList,
  ShellUserMenuItem,
} from "./navigation/types";

export { ShortcutsProvider } from "./shortcuts/shortcuts-provider";
export type { ShortcutsProviderProps } from "./shortcuts/shortcuts-provider";
export { useShortcutStore } from "./shortcuts/store";
export { useRegisterShortcuts } from "./shortcuts/use-register-shortcuts";
export { formatShortcutKeys } from "./shortcuts/parse-keys";
export type { Shortcut } from "./shortcuts/types";

export { GenerateSubRoutes } from "./routing/generate-sub-routes";
export { createResourcePaths } from "./routing/resource-paths";
export type {
  GenerateSubRoutesOptions,
  ResourcePaths,
  SubRouteConfig,
} from "./routing/types";

export { CopyBadge } from "./clipboard/copy-badge";
export type { CopyBadgeProps } from "./clipboard/copy-badge";
export { copyTextToClipboard } from "./lib/clipboard";

export { RecordInspector } from "./record-inspector/record-inspector";
export {
  classifyRecordInspectorEntry,
  countRecordInspectorRootFields,
  partitionRecordInspectorEntries,
  recordHasHeavyText,
  resolveRecordInspectorColumns,
  suggestRecordInspectorOverlaySize,
  suggestRecordInspectorOverlaySizeFromData,
} from "./record-inspector/layout";
export type {
  RecordInspectorColumns,
  RecordInspectorEntryWeight,
  RecordInspectorLayoutOptions,
  RecordInspectorLookup,
  RecordInspectorMapValue,
  RecordInspectorProps,
} from "./record-inspector/types";
export {
  defaultInspectKeyLabel,
  normalizeInspectKey,
} from "./record-inspector/format";
