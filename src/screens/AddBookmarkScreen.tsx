import { useState } from 'react';

import {
    View,
    Text,
    TextInput,
    ScrollView,
    Pressable,
    Modal,
    Alert,
    Keyboard,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
} from 'react-native';

import { Feather } from '@expo/vector-icons';

import {
    colors,
    spacing,
    radius,
    typography,
} from '../theme';

import type { BookmarkCardData } from '../components/bookmark/BookmarkCard';

type ContentType = 'VIDEO' | 'ARTICLE';
type SaveMode = 'QUICK' | 'MANUAL';

type Attachment = {
    name: string;
    type: 'IMAGE' | 'PDF';
    uri: string;
};

export type NewBookmarkData = BookmarkCardData & {
    contentType: ContentType;
};

type Props = {
    visible: boolean;
    availableTags: string[];
    onClose: () => void;
    onSave: (bookmark: NewBookmarkData) => void;
};

const STATUS_OPTIONS = [
    { label: 'Chưa xem', value: 'UNREAD' },
    { label: 'Đang xem', value: 'IN_PROGRESS' },
    { label: 'Đã xem', value: 'DONE' },
] as const;

const REMINDER_OPTIONS = [
    { label: 'Không nhắc', value: 0 },
    { label: 'Sau 1 giờ', value: 60 * 60 * 1000 },
    { label: 'Ngày mai', value: 24 * 60 * 60 * 1000 },
] as const;

function detectSource(
    url: string
): BookmarkCardData['source'] {
    const value = url.toLowerCase();

    if (
        value.includes('youtube.com') ||
        value.includes('youtu.be')
    ) {
        return 'youtube';
    }

    if (value.includes('tiktok.com')) {
        return 'tiktok';
    }

    if (
        value.includes('facebook.com') ||
        value.includes('fb.watch')
    ) {
        return 'facebook';
    }

    return 'web';
}

function getContentType(
    source: BookmarkCardData['source']
): ContentType {
    return source === 'web' ? 'ARTICLE' : 'VIDEO';
}

function isValidUrl(value: string) {
    try {
        const parsed = new URL(value.trim());

        return (
            parsed.protocol === 'http:' ||
            parsed.protocol === 'https:'
        );
    } catch {
        return false;
    }
}

function getMockTitle(url: string) {
    try {
        const parsed = new URL(url);

        const host = parsed.hostname
            .replace(/^www\./, '')
            .split('.')[0];

        return `Nội dung từ ${host}`;
    } catch {
        return 'Nội dung mới';
    }
}

export default function AddBookmarkScreen({
    visible,
    availableTags,
    onClose,
    onSave,
}: Props) {
    const [mode, setMode] = useState<SaveMode>('QUICK');

    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [alias, setAlias] = useState('');

    const [selectedTags, setSelectedTags] =
        useState<string[]>([]);

    const [status, setStatus] =
        useState<BookmarkCardData['status']>('UNREAD');

    const [reminder, setReminder] = useState(0);

    const [attachment, setAttachment] =
        useState<Attachment | null>(null);

    const [isPreviewReady, setIsPreviewReady] =
        useState(false);

    const [error, setError] = useState('');

    const resetForm = () => {
        setMode('QUICK');
        setUrl('');
        setTitle('');
        setAlias('');
        setSelectedTags([]);
        setStatus('UNREAD');
        setReminder(0);
        setAttachment(null);
        setIsPreviewReady(false);
        setError('');
    };

    const handleClose = () => {
        Keyboard.dismiss();
        resetForm();
        onClose();
    };

    const handleChangeMode = (nextMode: SaveMode) => {
        setMode(nextMode);
        setError('');
        setIsPreviewReady(false);
    };

    const handleAnalyzeUrl = () => {
        Keyboard.dismiss();

        const normalizedUrl = url.trim();

        if (!isValidUrl(normalizedUrl)) {
            setError('Vui lòng nhập một URL hợp lệ.');
            setIsPreviewReady(false);
            return;
        }

        setUrl(normalizedUrl);
        setTitle(getMockTitle(normalizedUrl));
        setError('');
        setIsPreviewReady(true);
    };

    const handleSelectTag = (tag: string) => {
        setSelectedTags(current =>
            current.includes(tag)
                ? current.filter(item => item !== tag)
                : [...current, tag]
        );
    };

    const handleChooseAttachment = () => {
        Alert.alert(
            'Chọn loại tệp',
            'Chọn loại tệp muốn đính kèm.',
            [
                {
                    text: 'Hình ảnh',
                    onPress: () => {
                        setAttachment({
                            name: 'image-preview.jpg',
                            type: 'IMAGE',
                            uri: 'file://mock/image-preview.jpg',
                        });
                        setError('');
                    },
                },
                {
                    text: 'PDF',
                    onPress: () => {
                        setAttachment({
                            name: 'document-preview.pdf',
                            type: 'PDF',
                            uri: 'file://mock/document-preview.pdf',
                        });
                        setError('');
                    },
                },
                {
                    text: 'Hủy',
                    style: 'cancel',
                },
            ]
        );
    };

    const handleSave = () => {
        Keyboard.dismiss();

        const normalizedUrl = url.trim();

        if (mode === 'QUICK') {
            if (!isValidUrl(normalizedUrl)) {
                setError('Vui lòng nhập một URL hợp lệ.');
                return;
            }

            if (!isPreviewReady) {
                setError('Vui lòng phân tích URL trước khi lưu.');
                return;
            }
        }

        if (mode === 'MANUAL') {
            if (!normalizedUrl && !attachment) {
                setError('Vui lòng nhập URL hoặc chọn tệp.');
                return;
            }

            if (normalizedUrl && !isValidUrl(normalizedUrl)) {
                setError('URL không hợp lệ.');
                return;
            }

            if (!title.trim() && !attachment) {
                setError('Vui lòng nhập tiêu đề.');
                return;
            }
        }

        const sourceUrl = normalizedUrl ||
            attachment?.uri || '';

        const source = normalizedUrl
            ? detectSource(normalizedUrl)
            : 'web';

        const newBookmark: NewBookmarkData = {
            id: `local-${Date.now()}`,
            url: sourceUrl,
            title: title.trim() ||
                attachment?.name ||
                getMockTitle(sourceUrl),
            alias: alias.trim() || null,
            thumbnailUrl: null,
            source,
            status,
            remindAt: reminder > 0
                ? Date.now() + reminder
                : null,
            tags: selectedTags,
            createdAt: Date.now(),
            contentType: normalizedUrl
                ? getContentType(source)
                : 'ARTICLE',
        };

        onSave(newBookmark);

        resetForm();

        onClose();

        Alert.alert(
            'Lưu thành công',
            'Bookmark đã được thêm vào thư viện.'
        );
    };

    const showMetadataPreview =
        mode === 'QUICK' && isPreviewReady;

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="fullScreen"
            onRequestClose={handleClose}
        >
            <KeyboardAvoidingView
                style={styles.screen}
                behavior={
                    Platform.OS === 'ios'
                        ? 'padding'
                        : undefined
                }
            >
                {/* Header */}
                <View style={styles.header}>
                    <Pressable
                        onPress={handleClose}
                        style={styles.backButton}
                        accessibilityRole="button"
                    >
                        <Feather
                            name="arrow-left"
                            size={22}
                            color={colors.textPrimary}
                        />
                    </Pressable>

                    <Text style={styles.headerTitle}>
                        Thêm Bookmark
                    </Text>

                    <View style={styles.headerSpacer} />
                </View>

                {/* Save mode */}
                <View style={styles.modeContainer}>
                    <Pressable
                        onPress={() => handleChangeMode('QUICK')}
                        style={[
                            styles.modeButton,
                            mode === 'QUICK' &&
                                styles.modeButtonActive,
                        ]}
                    >
                        <Feather
                            name="zap"
                            size={17}
                            color={
                                mode === 'QUICK'
                                    ? colors.primary
                                    : colors.textSecondary
                            }
                        />

                        <Text
                            style={[
                                styles.modeText,
                                mode === 'QUICK' &&
                                    styles.modeTextActive,
                            ]}
                        >
                            Quick Save
                        </Text>
                    </Pressable>

                    <Pressable
                        onPress={() => handleChangeMode('MANUAL')}
                        style={[
                            styles.modeButton,
                            mode === 'MANUAL' &&
                                styles.modeButtonActive,
                        ]}
                    >
                        <Feather
                            name="edit-3"
                            size={17}
                            color={
                                mode === 'MANUAL'
                                    ? colors.primary
                                    : colors.textSecondary
                            }
                        />

                        <Text
                            style={[
                                styles.modeText,
                                mode === 'MANUAL' &&
                                    styles.modeTextActive,
                            ]}
                        >
                            Manual Save
                        </Text>
                    </Pressable>
                </View>

                <ScrollView
                    style={styles.scroll}
                    contentContainerStyle={styles.content}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* URL */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            {mode === 'QUICK'
                                ? 'Dán liên kết'
                                : 'Thông tin nội dung'}
                        </Text>

                        <TextInput
                            style={styles.input}
                            value={url}
                            onChangeText={value => {
                                setUrl(value);
                                setIsPreviewReady(false);
                                setError('');
                            }}
                            placeholder="https://example.com/..."
                            placeholderTextColor={colors.textSecondary}
                            autoCapitalize="none"
                            autoCorrect={false}
                            keyboardType="url"
                        />

                        {mode === 'QUICK' && (
                            <Pressable
                                style={styles.analyzeButton}
                                onPress={handleAnalyzeUrl}
                            >
                                <Feather
                                    name="search"
                                    size={17}
                                    color={colors.primary}
                                />

                                <Text style={styles.analyzeText}>
                                    Phân tích nội dung
                                </Text>
                            </Pressable>
                        )}
                    </View>

                    {/* Manual attachment */}
                    {mode === 'MANUAL' && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Tệp đính kèm
                            </Text>

                            <Pressable
                                style={styles.attachmentButton}
                                onPress={handleChooseAttachment}
                            >
                                <Feather
                                    name="paperclip"
                                    size={20}
                                    color={colors.primary}
                                />

                                <View style={styles.attachmentInfo}>
                                    <Text style={styles.attachmentTitle}>
                                        Chọn hình ảnh hoặc PDF
                                    </Text>

                                    <Text style={styles.helperText}>
                                        Đính kèm nội dung từ thiết bị
                                    </Text>
                                </View>

                                <Feather
                                    name="plus"
                                    size={20}
                                    color={colors.textSecondary}
                                />
                            </Pressable>

                            {attachment && (
                                <View style={styles.selectedAttachment}>
                                    <Feather
                                        name={
                                            attachment.type === 'PDF'
                                                ? 'file-text'
                                                : 'image'
                                        }
                                        size={20}
                                        color={colors.primary}
                                    />

                                    <Text style={styles.attachmentName}>
                                        {attachment.name}
                                    </Text>

                                    <Pressable
                                        onPress={() => setAttachment(null)}
                                    >
                                        <Feather
                                            name="x"
                                            size={18}
                                            color={colors.error}
                                        />
                                    </Pressable>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Metadata preview */}
                    {showMetadataPreview && (
                        <View style={styles.previewCard}>
                            <View style={styles.previewIcon}>
                                <Feather
                                    name="link"
                                    size={24}
                                    color={colors.primary}
                                />
                            </View>

                            <View style={styles.previewInfo}>
                                <Text style={styles.previewTitle}>
                                    {title}
                                </Text>

                                <Text
                                    style={styles.previewUrl}
                                    numberOfLines={1}
                                >
                                    {url}
                                </Text>

                                <Text style={styles.previewLabel}>
                                    Metadata xem trước (Mock)
                                </Text>
                            </View>
                        </View>
                    )}

                    {/* Manual title */}
                    {mode === 'MANUAL' && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Tiêu đề
                            </Text>

                            <TextInput
                                style={styles.input}
                                value={title}
                                onChangeText={setTitle}
                                placeholder="Nhập tiêu đề nội dung"
                                placeholderTextColor={colors.textSecondary}
                            />
                        </View>
                    )}

                    {/* Alias */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Alias
                        </Text>

                        <TextInput
                            style={styles.input}
                            value={alias}
                            onChangeText={setAlias}
                            placeholder="Tên gợi nhớ (không bắt buộc)"
                            placeholderTextColor={colors.textSecondary}
                        />

                        <Text style={styles.helperText}>
                            Alias giúp bạn dễ dàng nhận diện nội dung đã lưu.
                        </Text>
                    </View>

                    {/* Tags */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Tags
                        </Text>

                        <View style={styles.chipContainer}>
                            {availableTags.map(tag => {
                                const selected =
                                    selectedTags.includes(tag);

                                return (
                                    <Pressable
                                        key={tag}
                                        onPress={() => handleSelectTag(tag)}
                                        style={[
                                            styles.tagChip,
                                            selected &&
                                                styles.tagChipSelected,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.tagText,
                                                selected &&
                                                    styles.tagTextSelected,
                                            ]}
                                        >
                                            {tag}
                                        </Text>

                                        {selected && (
                                            <Feather
                                                name="check"
                                                size={13}
                                                color={colors.primary}
                                            />
                                        )}
                                    </Pressable>
                                );
                            })}
                        </View>

                        <Text style={styles.helperText}>
                            Có thể chọn nhiều thẻ.
                        </Text>
                    </View>

                    {/* Status */}
                    {mode === 'MANUAL' && (
                        <View style={styles.section}>
                            <Text style={styles.sectionTitle}>
                                Trạng thái ban đầu
                            </Text>

                            <View style={styles.optionContainer}>
                                {STATUS_OPTIONS.map(option => (
                                    <Pressable
                                        key={option.value}
                                        onPress={() =>
                                            setStatus(option.value)
                                        }
                                        style={[
                                            styles.optionButton,
                                            status === option.value &&
                                                styles.optionButtonActive,
                                        ]}
                                    >
                                        <Text
                                            style={[
                                                styles.optionText,
                                                status === option.value &&
                                                    styles.optionTextActive,
                                            ]}
                                        >
                                            {option.label}
                                        </Text>
                                    </Pressable>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Reminder */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Nhắc nhở
                        </Text>

                        <View style={styles.optionContainer}>
                            {REMINDER_OPTIONS.map(option => (
                                <Pressable
                                    key={option.value}
                                    onPress={() =>
                                        setReminder(option.value)
                                    }
                                    style={[
                                        styles.optionButton,
                                        reminder === option.value &&
                                            styles.optionButtonActive,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.optionText,
                                            reminder === option.value &&
                                                styles.optionTextActive,
                                        ]}
                                    >
                                        {option.label}
                                    </Text>
                                </Pressable>
                            ))}
                        </View>
                    </View>

                    {error.length > 0 && (
                        <View style={styles.errorContainer}>
                            <Feather
                                name="alert-circle"
                                size={17}
                                color={colors.error}
                            />

                            <Text style={styles.errorText}>
                                {error}
                            </Text>
                        </View>
                    )}
                </ScrollView>

                {/* Bottom action */}
                <View style={styles.footer}>
                    <Pressable
                        style={styles.cancelButton}
                        onPress={handleClose}
                    >
                        <Text style={styles.cancelText}>
                            Hủy
                        </Text>
                    </Pressable>

                    <Pressable
                        style={styles.saveButton}
                        onPress={handleSave}
                    >
                        <Feather
                            name="bookmark"
                            size={18}
                            color="#FFFFFF"
                        />

                        <Text style={styles.saveText}>
                            Lưu Bookmark
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: {
        flex: 1,
        backgroundColor: colors.background,
    },

    header: {
        minHeight: 58,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.md,
        backgroundColor: colors.surface,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },

    backButton: {
        width: 40,
        height: 40,
        alignItems: 'center',
        justifyContent: 'center',
    },

    headerTitle: {
        ...typography.body,
        fontWeight: '700',
        color: colors.textPrimary,
    },

    headerSpacer: {
        width: 40,
    },

    modeContainer: {
        flexDirection: 'row',
        padding: spacing.sm,
        gap: spacing.sm,
        backgroundColor: colors.surface,
    },

    modeButton: {
        flex: 1,
        minHeight: 44,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
        borderRadius: radius.lg,
        backgroundColor: colors.background,
        borderWidth: 1,
        borderColor: colors.border,
    },

    modeButtonActive: {
        backgroundColor: colors.primarySelected,
        borderColor: colors.primary,
    },

    modeText: {
        ...typography.caption,
        fontWeight: '600',
        color: colors.textSecondary,
    },

    modeTextActive: {
        color: colors.primary,
    },

    scroll: {
        flex: 1,
    },

    content: {
        padding: spacing.lg,
        paddingBottom: 32,
        gap: spacing.lg,
    },

    section: {
        gap: spacing.sm,
    },

    sectionTitle: {
        ...typography.body,
        fontWeight: '700',
        color: colors.textPrimary,
    },

    input: {
        minHeight: 48,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        color: colors.textPrimary,
        ...typography.body,
    },

    analyzeButton: {
        minHeight: 42,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.primarySelected,
    },

    analyzeText: {
        ...typography.body,
        fontWeight: '600',
        color: colors.primary,
    },

    helperText: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    attachmentButton: {
        minHeight: 70,
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderStyle: 'dashed',
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    attachmentInfo: {
        flex: 1,
        gap: 3,
    },

    attachmentTitle: {
        ...typography.body,
        fontWeight: '600',
        color: colors.textPrimary,
    },

    selectedAttachment: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.md,
        backgroundColor: colors.primarySelected,
        borderRadius: radius.lg,
    },

    attachmentName: {
        ...typography.caption,
        flex: 1,
        color: colors.textPrimary,
    },

    previewCard: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: spacing.md,
        gap: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    previewIcon: {
        width: 48,
        height: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: radius.lg,
        backgroundColor: colors.primarySelected,
    },

    previewInfo: {
        flex: 1,
        gap: 4,
    },

    previewTitle: {
        ...typography.body,
        fontWeight: '600',
        color: colors.textPrimary,
    },

    previewUrl: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    previewLabel: {
        ...typography.caption,
        color: colors.primary,
    },

    chipContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },

    tagChip: {
        minHeight: 34,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 5,
        paddingHorizontal: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    tagChipSelected: {
        borderColor: colors.primary,
        backgroundColor: colors.primarySelected,
    },

    tagText: {
        ...typography.caption,
        color: colors.textPrimary,
    },

    tagTextSelected: {
        color: colors.primary,
        fontWeight: '600',
    },

    optionContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },

    optionButton: {
        minHeight: 38,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    optionButtonActive: {
        borderColor: colors.primary,
        backgroundColor: colors.primarySelected,
    },

    optionText: {
        ...typography.caption,
        color: colors.textSecondary,
    },

    optionTextActive: {
        color: colors.primary,
        fontWeight: '600',
    },

    errorContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
    },

    errorText: {
        ...typography.caption,
        flex: 1,
        color: colors.error,
    },

    footer: {
        flexDirection: 'row',
        padding: spacing.md,
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },

    cancelButton: {
        flex: 1,
        minHeight: 48,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: radius.lg,
    },

    cancelText: {
        ...typography.body,
        fontWeight: '600',
        color: colors.textPrimary,
    },

    saveButton: {
        flex: 2,
        minHeight: 48,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        borderRadius: radius.lg,
        backgroundColor: colors.primary,
    },

    saveText: {
        ...typography.body,
        fontWeight: '700',
        color: '#FFFFFF',
    },
});
