import { useState, useEffect, useRef } from 'react';
import type React from 'react';

import type { AppNotification } from '../types/notification';
import { createPersonalNotification } from '../types/notification';

import {
    View,
    Text,
    ScrollView,
    Keyboard,
    Pressable,
    StyleSheet,
    BackHandler,
    type GestureResponderEvent,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

import IconButton from '../components/common/IconButton';
import SearchBar from '../components/common/SearchBar';
import FilterChip from '../components/common/FilterChip';
import ConfirmDialog from '../components/common/ConfirmDialog';
import EmptyState from '../components/states/EmptyState';
import type { AddBookmarkInitialData, BookmarkContentType } from '../types/bookmark';
import { getNewTagError } from '../utils/tags';
import AddBookmarkScreen, {
    type NewBookmarkData,
} from './AddBookmarkScreen';

import BookmarkCard, {
    type BookmarkCardData,
} from '../components/bookmark/BookmarkCard';

import NotificationScreen from './NotificationScreen';
import SettingsScreen from './SettingsScreen';
import BookmarkDetailScreen from './BookmarkDetailScreen';
import EditBookmarkScreen from './EditBookmarkScreen';

import {
    colors,
    spacing,
    radius,
    typography,
} from '../theme';

type BookmarkStat = {
    count: number;
    label: string;
    color: string;
};

type HomeBookmark = BookmarkCardData & {
    contentType: BookmarkContentType;
};

type FilterType = 'SOURCE' | 'STATUS' | 'TAG';

type TabType = 'HOME' | 'NOTIFICATIONS' | 'SETTINGS';

type TouchPosition = {
    x: number;
    y: number;
};

const MOCK_BOOKMARKS: HomeBookmark[] = [
    {
        id: '1',
        url: 'https://example.com/react-hooks',
        title: 'React Hooks: useState và useEffect',
        alias: 'React Hooks cơ bản',
        thumbnailUrl: null,
        source: 'web',
        status: 'UNREAD',
        remindAt: Date.now() + 3600000,
        tags: ['Lập trình', 'React'],
        createdAt: Date.now() - 86400000,
        contentType: 'ARTICLE',
    },
    {
        id: '2',
        url: 'https://youtube.com/example1',
        title: 'Mẹo học N4 hiệu quả',
        alias: null,
        thumbnailUrl: null,
        source: 'youtube',
        status: 'UNREAD',
        remindAt: null,
        tags: ['Tiếng Nhật', 'Học tập'],
        createdAt: Date.now() - 172800000,
        contentType: 'VIDEO',
    },
    {
        id: '3',
        url: 'https://example.com/javascript',
        title: 'JavaScript cơ bản',
        alias: 'Ôn tập JavaScript',
        thumbnailUrl: null,
        source: 'web',
        status: 'IN_PROGRESS',
        remindAt: null,
        tags: ['Lập trình'],
        createdAt: Date.now() - 259200000,
        contentType: 'ARTICLE',
    },
    {
        id: '4',
        url: 'https://tiktok.com/example',
        title: 'Học từ vựng tiếng Nhật',
        alias: null,
        thumbnailUrl: null,
        source: 'tiktok',
        status: 'UNREAD',
        remindAt: null,
        tags: ['Tiếng Nhật'],
        createdAt: Date.now() - 345600000,
        contentType: 'VIDEO',
    },
    {
        id: '5',
        url: 'https://facebook.com/example',
        title: 'Tổng hợp kiến thức React',
        alias: null,
        thumbnailUrl: null,
        source: 'facebook',
        status: 'DONE',
        remindAt: Date.now() + 10000,
        tags: ['React', 'Lập trình'],
        createdAt: Date.now() - 432000000,
        contentType: 'ARTICLE',
    },
    {
        id: '6',
        url: 'https://youtube.com/example2',
        title: 'Giới thiệu công nghệ mới',
        alias: null,
        thumbnailUrl: null,
        source: 'youtube',
        status: 'DONE',
        remindAt: null,
        tags: ['Công nghệ'],
        createdAt: Date.now() - 518400000,
        contentType: 'VIDEO',
    },
];

const MOCK_NOTIFICATIONS: AppNotification[] = [
    {
        id: 'mock-personal-1',
        type: 'PERSONAL_REMINDER',
        bookmarkId: '1',
        title: 'React Hooks cơ bản',
        message: 'Đã đến thời gian nhắc xem lại nội dung bạn đã lưu.',
        createdAt: Date.now() - 30 * 60 * 1000,
        isRead: false,
    },
    {
        id: 'mock-personal-2',
        type: 'PERSONAL_REMINDER',
        bookmarkId: '5',
        title: 'Tổng hợp kiến thức React',
        message: 'Đã đến thời gian nhắc xem lại nội dung bạn đã lưu.',
        createdAt: Date.now() - 2 * 60 * 60 * 1000,
        isRead: true,
    },
    {
        id: 'mock-unread-count-1',
        type: 'UNREAD_COUNT',
        bookmarkId: null,
        title: 'Bạn có 3 Bookmark chưa xem',
        message: 'Có những nội dung thú vị đang chờ bạn. Hãy dành thời gian khám phá nhé!',
        createdAt: Date.now() - 3 * 60 * 60 * 1000,
        isRead: false,
    },
    {
        id: 'mock-recommendation-1',
        type: 'BOOKMARK_RECOMMENDATION',
        bookmarkId: '2',
        title: 'Mẹo học N4 hiệu quả',
        message: 'Bạn đã lưu nội dung này hơn 7 ngày trước. Hãy xem lại nhé!',
        createdAt: Date.now() - 5 * 60 * 60 * 1000,
        isRead: false,
    },
    {
        id: 'mock-unread-count-2',
        type: 'UNREAD_COUNT',
        bookmarkId: null,
        title: 'Bạn có 4 Bookmark chưa xem',
        message: 'Số lượng nội dung chưa xem của bạn đã thay đổi.',
        createdAt: Date.now() - 24 * 60 * 60 * 1000,
        isRead: true,
    },
];

const CONTENT_TYPES = [
    { label: 'Tất cả', value: 'ALL' },
    { label: 'Video', value: 'VIDEO' },
    { label: 'Bài viết', value: 'ARTICLE' },
    { label: 'Ảnh', value: 'IMAGE' },
    { label: 'Tệp / PDF', value: 'DOCUMENT' },
] as const;

const ADVANCED_FILTERS = [
    { label: 'Source', value: 'SOURCE' },
    { label: 'Status', value: 'STATUS' },
    { label: 'Tag', value: 'TAG' },
] as const;

const FILTER_OPTIONS_BASE = {
    SOURCE: [
        'YouTube',
        'TikTok',
        'Facebook',
        'Web',
        'Thiết bị',
    ],
    STATUS: [
        'Chưa xem',
        'Đang xem',
        'Đã xem',
    ],
};

const SOURCE_LABELS = {
    youtube: 'YouTube',
    tiktok: 'TikTok',
    facebook: 'Facebook',
    web: 'Web',
    device: 'Thiết bị',
} as const;

const STATUS_VALUES: Record<
    string,
    BookmarkCardData['status']
> = {
    'Chưa xem': 'UNREAD',
    'Đang xem': 'IN_PROGRESS',
    'Đã xem': 'DONE',
};

const NAVIGATION_TABS = [
    {
        label: 'Trang chủ',
        value: 'HOME',
        icon: 'home',
    },
    {
        label: 'Thông báo',
        value: 'NOTIFICATIONS',
        icon: 'bell',
    },
    {
        label: 'Cài đặt',
        value: 'SETTINGS',
        icon: 'settings',
    },
] as const;

const TAP_THRESHOLD = 10;
const MAX_DROPDOWN_HEIGHT = 200;

export default function HomeScreen({ initialData = null }: { initialData?: AddBookmarkInitialData | null } = {}) {
    const [addBookmarkInitialData, setAddBookmarkInitialData] = useState(initialData);
    const [searchQuery, setSearchQuery] = useState('');

    const [bookmarks, setBookmarks] =
        useState<HomeBookmark[]>(MOCK_BOOKMARKS);

    const [notifications, setNotifications] =
        useState<AppNotification[]>(MOCK_NOTIFICATIONS);

    const [selectedBookmarkId, setSelectedBookmarkId] =
        useState<string | null>(null);

    const [isEditingBookmark, setIsEditingBookmark] =
        useState(false);

    const [pendingStatusBookmarkId, setPendingStatusBookmarkId] =
        useState<string | null>(null);

    const [tags, setTags] = useState<string[]>([
        'Tiếng Nhật',
        'Học tập',
        'Lập trình',
        'React',
        'Công nghệ',
        'Thiết kế UI',
    ]);

    const [sortNewest, setSortNewest] = useState(true);

    const [selectedType, setSelectedType] = useState<
        'ALL' | BookmarkContentType
    >('ALL');

    const [activeDropdown, setActiveDropdown] =
        useState<FilterType | null>(null);

    const [isDropdownTouching, setIsDropdownTouching] =
        useState(false);

    const isDropdownTouchingRef = useRef(false);

    const [selectedSource, setSelectedSource] =
        useState<string[]>([]);

    const [selectedStatus, setSelectedStatus] =
        useState<string[]>([]);

    const [selectedTags, setSelectedTags] =
        useState<string[]>([]);

    const [activeTab, setActiveTab] =
        useState<TabType>('HOME');

    const [isAddBookmarkVisible, setIsAddBookmarkVisible] =
        useState(initialData !== null);

    const touchStartRef =
        useRef<TouchPosition | null>(null);

    const hasDraggedRef = useRef(false);

    const touchedFilterRowRef = useRef(false);

    const touchedDropdownRef = useRef(false);

    const activeDropdownRef =
        useRef<FilterType | null>(null);

    const homeScrollRef =
        useRef<React.ComponentRef<typeof ScrollView>>(null);

    const selectedBookmark = bookmarks.find(
        (bookmark) => bookmark.id === selectedBookmarkId
    );

    const stats: BookmarkStat[] = [
        {
            count: bookmarks.filter(
                (bookmark) => bookmark.status === 'UNREAD'
            ).length,
            label: 'Chưa xem',
            color: '#B45309',
        },
        {
            count: bookmarks.filter(
                (bookmark) => bookmark.status === 'IN_PROGRESS'
            ).length,
            label: 'Đang xem',
            color: colors.primary,
        },
        {
            count: bookmarks.filter(
                (bookmark) => bookmark.status === 'DONE'
            ).length,
            label: 'Đã xem',
            color: '#15803D',
        },
    ];

    const filterOptions = {
        ...FILTER_OPTIONS_BASE,
        TAG: tags,
    };

    const unreadNotificationCount = notifications.filter(
        (notification) => !notification.isRead
    ).length;

    const filteredBookmarks = bookmarks
        .filter((bookmark) => {
            const query = searchQuery.trim().toLowerCase();

            const matchesSearch = [
                bookmark.title,
                bookmark.alias,
                bookmark.url,
                SOURCE_LABELS[bookmark.source],
                ...bookmark.tags,
            ]
                .filter(Boolean)
                .some((value) =>
                    value!.toLowerCase().includes(query)
                );

            const matchesType =
                selectedType === 'ALL' ||
                bookmark.contentType === selectedType;

            const matchesSource =
                selectedSource.length === 0 ||
                selectedSource.includes(
                    SOURCE_LABELS[bookmark.source]
                );

            const matchesStatus =
                selectedStatus.length === 0 ||
                selectedStatus.some(
                    (status) =>
                        bookmark.status === STATUS_VALUES[status]
                );

            const matchesTag =
                selectedTags.length === 0 ||
                bookmark.tags.some((tag) =>
                    selectedTags.includes(tag)
                );

            return (
                matchesSearch &&
                matchesType &&
                matchesSource &&
                matchesStatus &&
                matchesTag
            );
        })
        .sort((a, b) =>
            sortNewest
                ? b.createdAt - a.createdAt
                : a.createdAt - b.createdAt
        );

    const currentDropdownOptions = activeDropdown
        ? filterOptions[activeDropdown]
        : [];

    const dropdownHeight = Math.min(
        Math.max(
            currentDropdownOptions.length * 44 + spacing.md,
            56
        ),
        MAX_DROPDOWN_HEIGHT
    );

    const lockHomeScroll = () => {
        isDropdownTouchingRef.current = true;

        homeScrollRef.current?.setNativeProps({
            scrollEnabled: false,
        });

        setIsDropdownTouching(true);
    };

    const unlockHomeScroll = () => {
        isDropdownTouchingRef.current = false;

        homeScrollRef.current?.setNativeProps({
            scrollEnabled: true,
        });

        setIsDropdownTouching(false);
    };

    const closeDropdown = () => {
        activeDropdownRef.current = null;
        setActiveDropdown(null);
        unlockHomeScroll();
    };

    const handleToggleDropdown = (filter: FilterType) => {
        Keyboard.dismiss();

        if (activeDropdownRef.current === filter) {
            closeDropdown();
            return;
        }

        activeDropdownRef.current = filter;
        setActiveDropdown(filter);
    };

    const handleSelectFilterOption = (
        filter: FilterType,
        option: string
    ) => {
        if (filter === 'SOURCE') {
            setSelectedSource((current) =>
                current.includes(option)
                    ? current.filter((item) => item !== option)
                    : [...current, option]
            );
        } else if (filter === 'STATUS') {
            setSelectedStatus((current) =>
                current.includes(option)
                    ? current.filter((item) => item !== option)
                    : [...current, option]
            );
        } else {
            setSelectedTags((current) =>
                current.includes(option)
                    ? current.filter((item) => item !== option)
                    : [...current, option]
            );
        }

        Keyboard.dismiss();
    };

    const isFilterOptionSelected = (
        filter: FilterType,
        option: string
    ) => {
        if (filter === 'SOURCE') {
            return selectedSource.includes(option);
        }

        if (filter === 'STATUS') {
            return selectedStatus.includes(option);
        }

        return selectedTags.includes(option);
    };

    const getFilterLabel = (
        filter: FilterType,
        defaultLabel: string
    ) => {
        if (filter === 'SOURCE') {
            return selectedSource.length > 0
                ? `Source (${selectedSource.length})`
                : defaultLabel;
        }

        if (filter === 'STATUS') {
            return selectedStatus.length > 0
                ? `Status (${selectedStatus.length})`
                : defaultLabel;
        }

        return selectedTags.length > 0
            ? `Tag (${selectedTags.length})`
            : defaultLabel;
    };

    const isFilterHighlighted = (filter: FilterType) => {
        if (activeDropdown === filter) {
            return true;
        }

        if (filter === 'SOURCE') {
            return selectedSource.length > 0;
        }

        if (filter === 'STATUS') {
            return selectedStatus.length > 0;
        }

        return selectedTags.length > 0;
    };

    const handleHomeTouchStart = (
        event: GestureResponderEvent
    ) => {
        touchStartRef.current = {
            x: event.nativeEvent.pageX,
            y: event.nativeEvent.pageY,
        };

        hasDraggedRef.current = false;
        touchedFilterRowRef.current = false;
        touchedDropdownRef.current = false;
    };

    const handleFilterRowTouchStart = () => {
        touchedFilterRowRef.current = true;
    };

    const handleHomeTouchMove = (
        event: GestureResponderEvent
    ) => {
        const start = touchStartRef.current;

        if (!start) {
            return;
        }

        const distance = Math.hypot(
            event.nativeEvent.pageX - start.x,
            event.nativeEvent.pageY - start.y
        );

        if (distance > TAP_THRESHOLD) {
            hasDraggedRef.current = true;
        }
    };

    const handleHomeScrollBeginDrag = () => {
        hasDraggedRef.current = true;
    };

    const resetHomeTouch = () => {
        touchStartRef.current = null;
        hasDraggedRef.current = false;
        touchedFilterRowRef.current = false;
        touchedDropdownRef.current = false;
    };

    const handleHomeTouchEnd = (
        event: GestureResponderEvent
    ) => {
        const start = touchStartRef.current;

        if (!start) {
            return;
        }

        const distance = Math.hypot(
            event.nativeEvent.pageX - start.x,
            event.nativeEvent.pageY - start.y
        );

        const isTap =
            !hasDraggedRef.current &&
            distance <= TAP_THRESHOLD;

        const touchedFilterRow =
            touchedFilterRowRef.current;

        const touchedDropdown =
            touchedDropdownRef.current;

        resetHomeTouch();

        if (
            activeDropdownRef.current !== null &&
            isTap &&
            !touchedFilterRow &&
            !touchedDropdown
        ) {
            closeDropdown();
        }
    };

    const handleDropdownTouchStart = () => {
        touchedDropdownRef.current = true;
        lockHomeScroll();
    };

    const handleDropdownTouchEnd = () => {
        unlockHomeScroll();
    };

    const handleAddTag = (name: string) => {
        setTags((current) => getNewTagError(name, current) ? current : [...current, name.trim()]);
    };

    const handleRenameTag = (
        oldName: string,
        newName: string
    ) => {
        setTags((current) =>
            current.map((tag) =>
                tag === oldName ? newName : tag
            )
        );

        setBookmarks((current) =>
            current.map((bookmark) => ({
                ...bookmark,
                tags: bookmark.tags.map((tag) =>
                    tag === oldName ? newName : tag
                ),
            }))
        );

        setSelectedTags((current) =>
            current.map((tag) =>
                tag === oldName ? newName : tag
            )
        );
    };

    const handleRemoveTag = (name: string) => {
        setTags((current) =>
            current.filter((tag) => tag !== name)
        );

        setBookmarks((current) =>
            current.map((bookmark) => ({
                ...bookmark,
                tags: bookmark.tags.filter(
                    (tag) => tag !== name
                ),
            }))
        );

        setSelectedTags((current) =>
            current.filter((tag) => tag !== name)
        );
    };

    const handlePressNotification = (
        notification: AppNotification
    ) => {
        setNotifications((current) =>
            current.map((item) =>
                item.id === notification.id
                    ? { ...item, isRead: true }
                    : item
            )
        );

        closeDropdown();

        if (notification.type === 'UNREAD_COUNT') {
            setSelectedBookmarkId(null);
            setIsEditingBookmark(false);

            setActiveTab('HOME');
            setSearchQuery('');
            setSelectedType('ALL');
            setSelectedSource([]);
            setSelectedTags([]);

            setSelectedStatus([
                'Chưa xem',
                'Đang xem',
            ]);

            Keyboard.dismiss();
            return;
        }

        if (notification.bookmarkId !== null) {
            const bookmarkExists = bookmarks.some(
                (bookmark) =>
                    bookmark.id === notification.bookmarkId
            );

            if (bookmarkExists) {
                setSelectedBookmarkId(
                    notification.bookmarkId
                );
            }
        }
    };

    const handleMarkAllAsRead = () => {
        setNotifications((current) =>
            current.map((notification) => ({
                ...notification,
                isRead: true,
            }))
        );
    };

    const handlePressDetails = (id: string) => {
        closeDropdown();
        Keyboard.dismiss();

        setSelectedBookmarkId(id);
    };

    const handleStatusChange = (
        id: string,
        status: BookmarkCardData['status']
    ) => {
        setBookmarks((current) =>
            current.map((bookmark) =>
                bookmark.id === id
                    ? { ...bookmark, status }
                    : bookmark
            )
        );
    };

    const handleOpenBookmarkSource = (id: string) => {
        setBookmarks((current) =>
            current.map((bookmark) =>
                bookmark.id === id && bookmark.status === 'UNREAD'
                    ? {
                        ...bookmark,
                        status: 'IN_PROGRESS',
                    }
                    : bookmark
            )
        );
    };

    const handleDeleteBookmark = (id: string) => {
        setBookmarks((current) =>
            current.filter(
                (bookmark) => bookmark.id !== id
            )
        );

        setSelectedBookmarkId(null);
    };

    const handleEditBookmark = (_id: string) => {
        setIsEditingBookmark(true);
    };

    const handleSaveBookmark = (
        id: string,
        changes: {
            alias: string | null;
            tags: string[];
            status: BookmarkCardData['status'];
            remindAt: number | null;
        }
    ) => {
        setBookmarks((current) =>
            current.map((bookmark) =>
                bookmark.id === id
                    ? {
                        ...bookmark,
                        ...changes,
                    }
                    : bookmark
            )
        );

        setIsEditingBookmark(false);
    };

    const handleAddBookmark = (bookmark: NewBookmarkData) => {
        setSortNewest(true);
        setBookmarks(current => [
            bookmark,
            ...current,
        ]);

        setActiveTab('HOME');
        setSelectedBookmarkId(null);
        setIsEditingBookmark(false);

        setSearchQuery('');
        setSelectedType('ALL');
        setSelectedSource([]);
        setSelectedStatus([]);
        setSelectedTags([]);

        closeDropdown();
    };

    const getNextStatus = (
        status: BookmarkCardData['status']
    ): BookmarkCardData['status'] | null => {
        switch (status) {
            case 'UNREAD':
                return 'IN_PROGRESS';

            case 'IN_PROGRESS':
                return 'DONE';

            case 'DONE':
                return null;

            default:
                return null;
        }
    };

    const getStatusLabel = (
        status: BookmarkCardData['status']
    ) => {
        switch (status) {
            case 'UNREAD':
                return 'Chưa xem';

            case 'IN_PROGRESS':
                return 'Đang xem';

            case 'DONE':
                return 'Đã xem';
        }
    };

    const pendingStatusBookmark = bookmarks.find(
        (bookmark) => bookmark.id === pendingStatusBookmarkId
    );

    const nextStatus = pendingStatusBookmark
        ? getNextStatus(pendingStatusBookmark.status)
        : null;

    const handlePressStatus = (id: string) => {
        const bookmark = bookmarks.find(
            (item) => item.id === id
        );

        if (!bookmark || bookmark.status === 'DONE') {
            return;
        }

        setPendingStatusBookmarkId(id);
    };

    const handleConfirmStatusChange = () => {
        if (!pendingStatusBookmark || !nextStatus) {
            setPendingStatusBookmarkId(null);
            return;
        }

        const id = pendingStatusBookmark.id;

        setBookmarks((current) =>
            current.map((bookmark) =>
                bookmark.id === id
                    ? {
                        ...bookmark,
                        status: nextStatus,
                    }
                    : bookmark
            )
        );

        setPendingStatusBookmarkId(null);
    };

    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                if (activeDropdownRef.current !== null) {
                    closeDropdown();
                    return true;
                }

                if (isEditingBookmark) {
                    setIsEditingBookmark(false);
                    return true;
                }

                if (selectedBookmarkId !== null) {
                    setSelectedBookmarkId(null);
                    return true;
                }

                return false;
            }
        );

        return () => backHandler.remove();
    }, [isEditingBookmark, selectedBookmarkId]);

    useEffect(() => {
        const activePersonalNotifications = bookmarks
            .filter((bookmark) => bookmark.remindAt !== null)
            .map(createPersonalNotification);

        setNotifications((current) => {
            const existingById = new Map(
                current.map((notification) => [
                    notification.id,
                    notification,
                ])
            );

            const updatedPersonalNotifications =
                activePersonalNotifications.map(
                    (notification) => {
                        const existing = existingById.get(
                            notification.id
                        );

                        return existing
                            ? {
                                ...notification,
                                isRead: existing.isRead,
                            }
                            : notification;
                    }
                );

            const generalNotifications = current.filter(
                (notification) =>
                    notification.type !== 'PERSONAL_REMINDER'
            );

            return [
                ...generalNotifications,
                ...updatedPersonalNotifications,
            ].sort(
                (a, b) => b.createdAt - a.createdAt
            );
        });
    }, [bookmarks]);

    return (
        <View style={styles.screen}>
            {/* Main Content */}
            {selectedBookmark ? (
                isEditingBookmark ? (
                    <EditBookmarkScreen
                        bookmark={selectedBookmark}
                        availableTags={tags}
                        onBack={() =>
                            setIsEditingBookmark(false)
                        }
                        onSave={handleSaveBookmark}
                    />
                ) : (
                    <BookmarkDetailScreen
                        bookmark={selectedBookmark}
                        onBack={() =>
                            setSelectedBookmarkId(null)
                        }
                        onEdit={handleEditBookmark}
                        onDelete={handleDeleteBookmark}
                        onOpenSource={handleOpenBookmarkSource}
                    />
                )
            ) : activeTab === 'HOME' ? (
                <View style={styles.homeContainer}>
                    {/* Home ScrollView */}
                    <ScrollView
                        ref={homeScrollRef}
                        style={styles.container}
                        contentContainerStyle={styles.content}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        keyboardDismissMode="none"
                        nestedScrollEnabled={false}
                        scrollEnabled={!isDropdownTouching}
                        onTouchStartCapture={handleHomeTouchStart}
                        onTouchMoveCapture={handleHomeTouchMove}
                        onTouchEndCapture={handleHomeTouchEnd}
                        onTouchCancelCapture={resetHomeTouch}
                        onScrollBeginDrag={handleHomeScrollBeginDrag}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <View style={styles.headerText}>
                                <Text style={styles.title}>
                                    Đã lưu
                                </Text>

                                <Text style={styles.subtitle}>
                                    Giữ lại hay, xem lại sau.
                                </Text>
                            </View>

                            <IconButton
                                name="bookmark"
                                accessibilityLabel="Bookmarks"
                                onPress={() => {}}
                            />
                        </View>

                        {/* Bookmark Statistics */}
                        <View style={styles.statsContainer}>
                            {stats.map((stat) => (
                                <View
                                    key={stat.label}
                                    style={styles.statCard}
                                >
                                    <Text style={styles.statCount}>
                                        {stat.count}
                                    </Text>

                                    <Text
                                        style={[
                                            styles.statLabel,
                                            { color: stat.color },
                                        ]}
                                    >
                                        {stat.label}
                                    </Text>
                                </View>
                            ))}
                        </View>

                        {/* Search */}
                        <SearchBar
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholder="Tìm tiêu đề, thẻ hoặc nguồn"
                        />

                        {/* Content Type Filter */}
                        <View style={styles.filterContainer}>
                            {CONTENT_TYPES.map((type) => (
                                <FilterChip
                                    key={type.value}
                                    label={
                                        type.value === 'ALL'
                                            ? `Tất cả · ${bookmarks.length}`
                                            : type.label
                                    }
                                    selected={
                                        selectedType === type.value
                                    }
                                    onPress={() => {
                                        closeDropdown();
                                        setSelectedType(type.value);
                                        Keyboard.dismiss();
                                    }}
                                />
                            ))}
                        </View>

                        {/* Advanced Filters */}
                        <View
                            style={styles.filterContainer}
                            onTouchStartCapture={handleFilterRowTouchStart}
                        >
                            {ADVANCED_FILTERS.map((filter) => (
                                <FilterChip
                                    key={filter.value}
                                    label={getFilterLabel(
                                        filter.value,
                                        filter.label
                                    )}
                                    selected={isFilterHighlighted(
                                        filter.value
                                    )}
                                    dropdown
                                    onPress={() =>
                                        handleToggleDropdown(
                                            filter.value
                                        )
                                    }
                                />
                            ))}
                        </View>

                        {/* Dropdown Slot */}
                        <View
                            style={[
                                styles.dropdownSlot,
                                {
                                    height:
                                        activeDropdown !== null
                                            ? dropdownHeight
                                            : 0,
                                },
                            ]}
                            pointerEvents={
                                activeDropdown !== null ? 'auto' : 'none'
                            }
                        >
                            {activeDropdown !== null && (
                                <View
                                    style={styles.dropdownPanel}
                                    onTouchStartCapture={handleDropdownTouchStart}
                                    onTouchEnd={handleDropdownTouchEnd}
                                    onTouchCancel={handleDropdownTouchEnd}
                                >
                                    <ScrollView
                                        key={activeDropdown}
                                        style={styles.dropdownScrollView}
                                        contentContainerStyle={styles.dropdownContent}
                                        nestedScrollEnabled={false}
                                        showsVerticalScrollIndicator
                                        keyboardShouldPersistTaps="always"
                                        keyboardDismissMode="none"
                                        overScrollMode="never"
                                        bounces={false}
                                    >
                                        {currentDropdownOptions.length > 0 ? (
                                            currentDropdownOptions.map((option) => {
                                                const selected =
                                                    isFilterOptionSelected(
                                                        activeDropdown,
                                                        option
                                                    );

                                                return (
                                                    <Pressable
                                                        key={option}
                                                        accessibilityRole="button"
                                                        accessibilityState={{ selected }}
                                                        onPress={() =>
                                                            handleSelectFilterOption(
                                                                activeDropdown,
                                                                option
                                                            )
                                                        }
                                                        style={({ pressed }) => [
                                                            styles.dropdownOption,
                                                            selected &&
                                                                styles.dropdownOptionSelected,
                                                            pressed &&
                                                                styles.dropdownOptionPressed,
                                                        ]}
                                                    >
                                                        <Text
                                                            style={[
                                                                styles.dropdownOptionText,
                                                                selected &&
                                                                    styles.dropdownOptionSelectedText,
                                                            ]}
                                                        >
                                                            {option}
                                                        </Text>

                                                        {selected && (
                                                            <Feather
                                                                name="check"
                                                                size={16}
                                                                color={colors.primary}
                                                            />
                                                        )}
                                                    </Pressable>
                                                );
                                            })
                                        ) : (
                                            <Text style={styles.dropdownEmptyText}>
                                                Chưa có thẻ.
                                            </Text>
                                        )}
                                    </ScrollView>
                                </View>
                            )}
                        </View>

                        {/* Library Header */}
                        <View style={styles.libraryHeader}>
                            <Text style={styles.libraryTitle}>
                                Thư viện của bạn
                            </Text>

                            <Pressable
                                style={styles.sortButton}
                                onPress={() =>
                                    setSortNewest(
                                        (current) => !current
                                    )
                                }
                            >
                                <Text style={styles.sortText}>
                                    {sortNewest
                                        ? 'Mới cập nhật'
                                        : 'Cũ nhất'}
                                </Text>

                                <Feather
                                    name="sliders"
                                    size={16}
                                    color={colors.textSecondary}
                                />
                            </Pressable>
                        </View>

                        {/* Bookmark List */}
                        <View style={styles.bookmarkList}>
                            {filteredBookmarks.length > 0 ? (
                                filteredBookmarks.map(
                                    (bookmark) => (
                                        <BookmarkCard
                                            key={bookmark.id}
                                            bookmark={bookmark}
                                            onPressDetails={
                                                handlePressDetails
                                            }
                                            onPressStatus={
                                                handlePressStatus
                                            }
                                        />
                                    )
                                )
                            ) : (
                                <EmptyState variant={bookmarks.length === 0 ? 'library' : 'results'} />
                            )}
                        </View>

                        {/* Library Footer */}
                        <Text style={styles.libraryFooter}>
                            {filteredBookmarks.length} bookmark
                            {' · '}
                            {
                                filteredBookmarks.filter(
                                    (item) => item.status !== 'DONE'
                                ).length
                            } chưa xem xong
                        </Text>
                    </ScrollView>

                    {/* Floating Action Button */}
                    <Pressable
                        style={styles.addFab}
                        onPress={() => {
                            closeDropdown();
                            Keyboard.dismiss();
                            setAddBookmarkInitialData(null);
                            setIsAddBookmarkVisible(true);
                        }}
                        accessibilityRole="button"
                        accessibilityLabel="Add Bookmark"
                    >
                        <Feather
                            name="plus"
                            size={28}
                            color="#FFFFFF"
                        />
                    </Pressable>
                </View>
            ) : activeTab === 'NOTIFICATIONS' ? (
                <NotificationScreen
                    notifications={notifications}
                    onPressNotification={handlePressNotification}
                    onMarkAllAsRead={handleMarkAllAsRead}
                />
            ) : (
                <SettingsScreen
                    tags={tags}
                    bookmarks={bookmarks}
                    onAddTag={handleAddTag}
                    onRenameTag={handleRenameTag}
                    onRemoveTag={handleRemoveTag}
                />
            )}

            {/* Bottom Navigation */}
            {!selectedBookmark && (
                <View style={styles.bottomNavigation}>
                    {NAVIGATION_TABS.map((tab) => {
                        const focused =
                            activeTab === tab.value;

                        return (
                            <Pressable
                                key={tab.value}
                                onPress={() => {
                                    Keyboard.dismiss();
                                    closeDropdown();
                                    setActiveTab(tab.value);
                                }}
                                style={styles.navItem}
                                accessibilityRole="button"
                                accessibilityState={{
                                    selected: focused,
                                }}
                                accessibilityLabel={tab.label}
                            >
                                <View
                                    style={styles.navIconContainer}
                                >
                                    <Feather
                                        name={tab.icon}
                                        size={22}
                                        color={
                                            focused
                                                ? colors.primary
                                                : colors.textSecondary
                                        }
                                    />

                                    {tab.value === 'NOTIFICATIONS' &&
                                        unreadNotificationCount > 0 && (
                                            <View
                                                style={
                                                    styles.notificationBadge
                                                }
                                            >
                                                <Text
                                                    style={
                                                        styles.notificationBadgeText
                                                    }
                                                >
                                                    {unreadNotificationCount > 99
                                                        ? '99+'
                                                        : unreadNotificationCount}
                                                </Text>
                                            </View>
                                        )}
                                </View>

                                <Text
                                    style={[
                                        styles.navLabel,
                                        focused &&
                                            styles.navLabelActive,
                                    ]}
                                >
                                    {tab.label}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}

            <ConfirmDialog
                visible={
                    pendingStatusBookmarkId !== null &&
                    pendingStatusBookmark !== undefined &&
                    nextStatus !== null
                }
                title="Thay đổi trạng thái"
                message={
                    pendingStatusBookmark && nextStatus
                        ? `Bạn có chắc chắn muốn chuyển trạng thái từ "${getStatusLabel(
                            pendingStatusBookmark.status
                        )}" sang "${getStatusLabel(nextStatus)}"?`
                        : ''
                }
                confirmText="Xác nhận"
                cancelText="Hủy"
                onConfirm={handleConfirmStatusChange}
                onCancel={() => setPendingStatusBookmarkId(null)}
            />

            {/* Add Bookmark */}
            <AddBookmarkScreen
                visible={isAddBookmarkVisible}
                initialData={addBookmarkInitialData}
                availableTags={tags}
                onAddTag={handleAddTag}
                onClose={() =>
                    setIsAddBookmarkVisible(false)
                }
                onSave={handleAddBookmark}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },

    homeContainer: {
        flex: 1,
        backgroundColor: colors.background,
    },

    container: {
        flex: 1,
        backgroundColor: colors.background,
    },

    content: {
        flexGrow: 1,
        padding: spacing.lg,
        gap: spacing.md,
    },

    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    headerText: {
        flex: 1,
        gap: spacing.xs,
    },

    title: {
        ...typography.screenTitle,
        color: colors.textPrimary,
    },

    subtitle: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    statsContainer: {
        flexDirection: 'row',
        gap: spacing.sm,
    },

    statCard: {
        flex: 1,
        minWidth: 0,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        padding: spacing.sm,
        gap: spacing.xs,
    },

    statCount: {
        fontSize: 20,
        fontWeight: '600',
        color: colors.textPrimary,
    },

    statLabel: {
        ...typography.caption,
        fontWeight: '600',
    },

    filterContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: spacing.sm,
    },

    dropdownSlot: {
        width: '100%',
        overflow: 'hidden',
    },

    dropdownPanel: {
        flex: 1,
        width: '100%',
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.primary,
        borderRadius: radius.lg,
        overflow: 'hidden',
    },

    dropdownScrollView: {
        flex: 1,
    },

    dropdownContent: {
        padding: spacing.sm,
        gap: spacing.xs,
    },

    dropdownOption: {
        minHeight: 40,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        gap: spacing.sm,
        borderRadius: radius.sm,
    },

    dropdownOptionSelected: {
        backgroundColor: colors.primarySelected,
    },

    dropdownOptionPressed: {
        opacity: 0.7,
    },

    dropdownOptionText: {
        ...typography.body,
        color: colors.textPrimary,
        flexShrink: 1,
    },

    dropdownOptionSelectedText: {
        color: colors.primary,
        fontWeight: '600',
    },

    dropdownEmptyText: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        paddingVertical: spacing.sm,
    },

    libraryHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },

    libraryTitle: {
        ...typography.body,
        fontWeight: '700',
        color: colors.textPrimary,
    },

    sortButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },

    sortText: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    bookmarkList: {
        gap: spacing.md,
    },

    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 24,
        gap: spacing.sm,
    },

    emptyText: {
        ...typography.body,
        color: colors.textSecondary,
    },

    libraryFooter: {
        ...typography.caption,
        color: colors.textSecondary,
        textAlign: 'center',
    },

    bottomNavigation: {
        height: 64,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-around',
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    navItem: {
        flex: 1,
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 4,
    },

    navLabel: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    navLabelActive: {
        color: colors.primary,
        fontWeight: '600',
    },

    navIconContainer: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
    },

    notificationBadge: {
        position: 'absolute',
        top: -7,
        right: -12,
        minWidth: 17,
        height: 17,
        borderRadius: 9,
        backgroundColor: colors.error,
        borderWidth: 1,
        borderColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 3,
    },

    notificationBadgeText: {
        color: '#FFFFFF',
        fontSize: 9,
        fontWeight: '700',
    },

    addFab: {
        position: 'absolute',
        right: spacing.lg,
        bottom: spacing.lg,
        width: 58,
        height: 58,
        borderRadius: 29,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        shadowColor: '#000000',
        shadowOffset: {
            width: 0,
            height: 3,
        },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
});
