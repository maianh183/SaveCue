import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import Button from '../components/common/Button';
import IconButton from '../components/common/IconButton';
import TextInput from '../components/common/TextInput';
import TagChip from '../components/common/TagChip';
import { STATUS_CONFIG } from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import ReminderEditor from '../components/bookmark/ReminderEditor';
import LoadingState from '../components/states/LoadingState';
import ErrorState from '../components/states/ErrorState';
import { assertBookmarkFileAccessible, pickBookmarkFile } from '../services/bookmarkContent';
import { getMockBookmarkMetadata } from '../services/mockBookmarkMetadata';
import { buildBookmark, changeDraftFile, changeDraftUrl, createBookmarkDraft, isValidBookmarkUrl, type BookmarkDraft } from '../utils/bookmarkDraft';
import { formatDate, formatTime, parseReminder } from '../utils/reminder';
import { getNewTagError } from '../utils/tags';
import type { AddBookmarkInitialData, BookmarkFile, NewBookmarkData } from '../types/bookmark';
import { colors, radius, spacing, typography } from '../theme';

export type { AddBookmarkInitialData, NewBookmarkData } from '../types/bookmark';

type Props = {
    visible: boolean;
    initialData?: AddBookmarkInitialData | null;
    availableTags: string[];
    onAddTag: (name: string) => void;
    onClose: () => void;
    onSave: (bookmark: NewBookmarkData) => void;
};

const SOURCES = [
    { value: 'web', label: 'Web' },
    { value: 'youtube', label: 'YouTube' },
    { value: 'tiktok', label: 'TikTok' },
    { value: 'facebook', label: 'Facebook' },
] as const;
const STATUSES = ['UNREAD', 'IN_PROGRESS', 'DONE'] as const;

export default function AddBookmarkScreen(props: Props) {
    return props.visible ? <AddBookmarkForm {...props} /> : null;
}

function AddBookmarkForm({ initialData = null, availableTags, onAddTag, onClose, onSave }: Props) {
    const insets = useSafeAreaInsets();
    const [initialDraft] = useState(() => createBookmarkDraft(initialData));
    const [draft, setDraft] = useState(initialDraft);
    const [busy, setBusy] = useState<'metadata' | 'file' | null>(null);
    const [error, setError] = useState('');
    const [imageFailed, setImageFailed] = useState(false);
    const [metadataNote, setMetadataNote] = useState('');
    const [editingMetadata, setEditingMetadata] = useState(false);
    const [tagEditorVisible, setTagEditorVisible] = useState(false);
    const [newTagName, setNewTagName] = useState('');
    const [tagError, setTagError] = useState('');
    const [reminderVisible, setReminderVisible] = useState(false);
    const [confirmClose, setConfirmClose] = useState(false);
    const operation = useRef(0);
    const saving = useRef(false);
    const contentScroll = useRef<ComponentRef<typeof ScrollView>>(null);

    useEffect(() => () => { operation.current += 1; }, []);

    const update = (changes: Partial<BookmarkDraft>) => {
        setDraft(current => ({ ...current, ...changes }));
        setError('');
    };

    const close = () => {
        operation.current += 1;
        Keyboard.dismiss();
        onClose();
    };

    const requestClose = () => {
        Keyboard.dismiss();
        const changed = JSON.stringify(draft) !== JSON.stringify(initialDraft) || newTagName.trim().length > 0;
        if (changed) setConfirmClose(true);
        else close();
    };

    const showError = (message: string) => {
        setError(message);
        contentScroll.current?.scrollTo({ y: 0, animated: true });
    };

    const analyzeUrl = async () => {
        if (busy) return;
        Keyboard.dismiss();
        if (!isValidBookmarkUrl(draft.url)) {
            showError('Vui lòng nhập liên kết http/https hợp lệ.');
            return;
        }
        const request = ++operation.current;
        setBusy('metadata');
        setError('');
        try {
            const metadata = await getMockBookmarkMetadata(draft.url);
            if (request !== operation.current) return;
            setDraft(current => ({ ...current, url: current.url.trim(), title: current.title.trim() || metadata.title, source: metadata.source }));
            setMetadataNote('Xem trước mô phỏng từ URL; chưa lấy tiêu đề hoặc ảnh từ website. Bạn có thể sửa thông tin.');
        } catch (caught) {
            if (request === operation.current) showError(caught instanceof Error ? caught.message : 'Không thể kiểm tra liên kết.');
        } finally {
            if (request === operation.current) setBusy(null);
        }
    };

    const chooseFile = async (kind: BookmarkFile['kind']) => {
        if (busy) return;
        Keyboard.dismiss();
        const request = ++operation.current;
        setBusy('file');
        setError('');
        try {
            const file = await pickBookmarkFile(kind);
            if (!file || request !== operation.current) return;
            assertBookmarkFileAccessible(file);
            setDraft(current => changeDraftFile(current, file));
            setImageFailed(false);
            setEditingMetadata(false);
            setMetadataNote('');
        } catch (caught) {
            if (request === operation.current) showError(caught instanceof Error ? caught.message : 'Không thể chọn file. Vui lòng thử lại.');
        } finally {
            if (request === operation.current) setBusy(null);
        }
    };

    const toggleTag = (tag: string) => update({ tags: draft.tags.includes(tag) ? draft.tags.filter(item => item !== tag) : [...draft.tags, tag] });

    const createTag = () => {
        const validationError = getNewTagError(newTagName, availableTags);
        if (validationError) { setTagError(validationError); return; }
        const name = newTagName.trim();
        onAddTag(name);
        update({ tags: [...draft.tags, name] });
        setNewTagName('');
        setTagError('');
        setTagEditorVisible(false);
        Keyboard.dismiss();
    };

    const save = () => {
        if (saving.current || busy) return;
        try {
            if (draft.file) assertBookmarkFileAccessible(draft.file);
            const bookmark = buildBookmark(draft);
            saving.current = true;
            onSave(bookmark);
            close();
        } catch (caught) {
            saving.current = false;
            showError(caught instanceof Error ? caught.message : 'Không thể lưu bookmark.');
        }
    };

    const thumbnail = draft.file?.kind === 'IMAGE' ? draft.file.uri : draft.thumbnailUrl;
    const hasPreview = Boolean(draft.file || draft.title);

    return (
        <Modal visible animationType="slide" presentationStyle="fullScreen" statusBarTranslucent navigationBarTranslucent onRequestClose={requestClose}>
            <SafeAreaProvider>
                <SafeAreaView style={styles.screen}>
                    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={insets.top}>
                        <View style={styles.header}>
                            <IconButton name="arrow-left" accessibilityLabel="Quay lại" onPress={requestClose} />
                            <Text style={styles.headerTitle}>Thêm bookmark</Text>
                        </View>
                        <ScrollView ref={contentScroll} style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                            <View style={styles.section}>
                                <Text style={styles.label}>Dán liên kết</Text>
                                <View style={styles.urlRow}>
                                    <View style={styles.grow}>
                                        <TextInput accessibilityLabel="Dán liên kết" value={draft.url} editable={!busy} placeholder="https://example.com/..." keyboardType="url" autoCapitalize="none" autoCorrect={false} onSubmitEditing={() => void analyzeUrl()} onChangeText={value => {
                                            setDraft(current => changeDraftUrl(current, value));
                                            setImageFailed(false);
                                            setMetadataNote('');
                                            setError('');
                                        }} />
                                    </View>
                                    <IconButton name="search" accessibilityLabel="Kiểm tra liên kết (mô phỏng)" disabled={Boolean(busy) || !draft.url.trim()} onPress={() => void analyzeUrl()} />
                                </View>
                                <View style={styles.row}>
                                    <Button title="Chọn ảnh" variant="secondary" style={styles.grow} disabled={Boolean(busy)} onPress={() => void chooseFile('IMAGE')} />
                                    <Button title="Chọn tệp / PDF" variant="secondary" style={styles.grow} disabled={Boolean(busy)} onPress={() => void chooseFile('DOCUMENT')} />
                                </View>
                                {busy && <LoadingState message={busy === 'metadata' ? 'Đang kiểm tra liên kết (mô phỏng)…' : 'Đang chọn nội dung…'} />}
                                {error !== '' && <ErrorState message={error} />}
                                {hasPreview && (
                                    <View style={styles.preview}>
                                        {thumbnail && !imageFailed ? <Image source={{ uri: thumbnail }} style={styles.thumbnail} onError={() => setImageFailed(true)} /> : <View style={styles.thumbnail}><Feather name={draft.file ? (draft.file.kind === 'IMAGE' ? 'image' : 'file-text') : 'link'} size={26} color={colors.textSecondary} /></View>}
                                        <View style={styles.grow}>
                                            <Text style={styles.previewTitle} numberOfLines={2}>{draft.title}</Text>
                                            <Text style={styles.helper}>{draft.file ? `${draft.file.kind === 'IMAGE' ? 'Ảnh' : 'Tài liệu'} · Thiết bị` : SOURCES.find(source => source.value === draft.source)?.label}</Text>
                                            {draft.file ? <Pressable accessibilityRole="button" onPress={() => { update({ file: null, title: '' }); setImageFailed(false); }}><Text style={styles.actionText}>Bỏ chọn file</Text></Pressable> : <Pressable accessibilityRole="button" onPress={() => setEditingMetadata(current => !current)}><Text style={styles.actionText}>{editingMetadata ? 'Thu gọn' : 'Sửa thông tin'}</Text></Pressable>}
                                        </View>
                                    </View>
                                )}
                                {imageFailed && <ErrorState title="Không tải được ảnh" message={draft.file ? 'File ảnh không còn truy cập được hoặc định dạng không được hỗ trợ. Hãy chọn lại file.' : 'Ảnh xem trước không khả dụng. Bạn có thể đổi hoặc xóa liên kết ảnh.'} onRetry={() => setImageFailed(false)} />}
                                {metadataNote !== '' && <Text style={styles.helper}>{metadataNote}</Text>}
                                {!draft.file && (editingMetadata || (draft.url.length > 0 && !draft.title)) && (
                                    <View style={styles.section}>
                                        <TextInput label="Tiêu đề gốc" accessibilityLabel="Tiêu đề gốc" value={draft.title} editable={!busy} onFocus={() => setEditingMetadata(true)} onChangeText={title => update({ title })} placeholder="Nhập tiêu đề hoặc kiểm tra liên kết" />
                                        <Text style={styles.label}>Nguồn</Text>
                                        <View style={styles.chips}>
                                            {SOURCES.map(source => <TagChip key={source.value} label={source.label} selected={draft.source === source.value} disabled={Boolean(busy)} onPress={() => update({ source: source.value })} style={styles.chip} />)}
                                        </View>
                                        <TextInput label="Ảnh xem trước · Không bắt buộc" accessibilityLabel="Ảnh xem trước" value={draft.thumbnailUrl} editable={!busy} onChangeText={thumbnailUrl => { update({ thumbnailUrl }); setImageFailed(false); }} keyboardType="url" autoCapitalize="none" placeholder="https://..." />
                                    </View>
                                )}
                            </View>
                            <View style={styles.section}>
                                <View style={styles.row}><Text style={styles.label}>Tên riêng</Text><Text style={styles.helper}>Không bắt buộc</Text></View>
                                <TextInput accessibilityLabel="Tên riêng" value={draft.alias} onChangeText={alias => update({ alias })} maxLength={100} placeholder="Đặt tên gợi nhớ cho bookmark" />
                            </View>
                            <View style={styles.section}>
                                <Text style={styles.label}>Thẻ · Không bắt buộc</Text>
                                <View style={styles.chips}>
                                    {availableTags.map(tag => <TagChip key={tag} label={tag} selected={draft.tags.includes(tag)} onPress={() => toggleTag(tag)} style={styles.chip} />)}
                                    <Button title="+ Thêm thẻ" variant="secondary" onPress={() => setTagEditorVisible(current => !current)} />
                                </View>
                                {tagEditorVisible && <View style={styles.section}>
                                    <TextInput label="Tên thẻ mới" accessibilityLabel="Tên thẻ mới" value={newTagName} onChangeText={value => { setNewTagName(value); setTagError(''); }} maxLength={30} error={tagError || undefined} onSubmitEditing={createTag} />
                                    <Button title="Tạo thẻ" variant="secondary" onPress={createTag} />
                                </View>}
                            </View>
                            <View style={styles.section}>
                                <Text style={styles.label}>Trạng thái</Text>
                                <View style={styles.row}>
                                    {STATUSES.map(status => (
                                        <Pressable
                                            key={status}
                                            accessibilityRole="radio"
                                            accessibilityState={{ checked: draft.status === status }}
                                            onPress={() => update({ status })}
                                            style={[styles.status, draft.status === status && styles.selectedStatus]}
                                        >
                                            <Text style={[styles.statusText, { color: STATUS_CONFIG[status].textColor }]}>
                                                {STATUS_CONFIG[status].label}
                                            </Text>
                                        </Pressable>
                                    ))}
                                </View>
                            </View>
                            <View style={styles.reminder}>
                                <Pressable style={styles.row} accessibilityRole="button" accessibilityLabel="Tùy chọn nhắc riêng" onPress={() => { Keyboard.dismiss(); setReminderVisible(true); }}>
                                    <Feather name="bell" size={20} color={colors.textSecondary} />
                                    <View style={styles.grow}>
                                        <Text style={styles.label}>Nhắc riêng</Text>
                                        <Text style={styles.helper}>{draft.remindAt === null ? 'Chưa đặt lịch · Không tự tạo nhắc' : `${formatDate(draft.remindAt)} · ${formatTime(draft.remindAt)}`}</Text>
                                    </View>
                                    <Text style={styles.helper}>Tùy chọn</Text>
                                    <Feather name="chevron-right" size={18} color={colors.textSecondary} />
                                </Pressable>
                                <View style={styles.reminderHint}>
                                    <Text style={[styles.helper, styles.grow]}>Nhấn để đặt lịch nhắc riêng cho bookmark này.</Text>
                                    <Pressable accessibilityRole="button" onPress={() => { Keyboard.dismiss(); setReminderVisible(true); }} style={styles.scheduleButton}><Text style={styles.actionText}>Đặt lịch</Text></Pressable>
                                </View>
                            </View>
                            <Text style={styles.helper}>Tiêu đề gốc được giữ nguyên khi lưu.</Text>
                        </ScrollView>
                        <View style={styles.footer}><Button title="Lưu Bookmark" disabled={Boolean(busy) || (!draft.url.trim() && !draft.file)} onPress={save} /></View>
                    </KeyboardAvoidingView>
                    {reminderVisible && <ReminderEditor initialDate={draft.remindAt === null ? '' : formatDate(draft.remindAt)} initialTime={draft.remindAt === null ? '' : formatTime(draft.remindAt)} displayTitle={draft.alias.trim() || draft.title || 'Bookmark mới'} onSave={(date, time) => update({ remindAt: parseReminder(date, time) })} onRemove={() => update({ remindAt: null })} onClose={() => setReminderVisible(false)} />}
                    <ConfirmDialog visible={confirmClose} title="Hủy thêm bookmark?" message="Những thay đổi chưa lưu sẽ bị mất. Thẻ đã tạo vẫn được giữ trong thư viện." confirmText="Rời khỏi" cancelText="Tiếp tục chỉnh sửa" destructive onConfirm={close} onCancel={() => setConfirmClose(false)} />
                </SafeAreaView>
            </SafeAreaProvider>
        </Modal>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    header: { flexDirection: 'row', alignItems: 'center', minHeight: 56, paddingHorizontal: spacing.sm, gap: spacing.sm },
    headerTitle: { ...typography.body, fontSize: 18, fontWeight: '700', color: colors.textPrimary },
    scroll: { flex: 1 },
    content: { padding: spacing.lg, gap: spacing.lg },
    section: { gap: spacing.sm },
    row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    urlRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    grow: { flex: 1, minWidth: 0 },
    label: { ...typography.body, fontWeight: '600', color: colors.textPrimary },
    helper: { ...typography.caption, lineHeight: 18, color: colors.textSecondary },
    preview: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg },
    thumbnail: { width: 64, height: 64, borderRadius: radius.sm, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
    previewTitle: { ...typography.body, fontWeight: '600', color: colors.textPrimary },
    actionText: { ...typography.caption, color: colors.primary, paddingVertical: spacing.sm },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
    chip: { minHeight: 44, justifyContent: 'center' },
    status: { flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, backgroundColor: colors.surface },
    selectedStatus: { borderColor: colors.primary, backgroundColor: colors.primarySelected },
    statusText: { ...typography.caption, fontWeight: '600', textAlign: 'center' },
    reminder: { padding: spacing.md, gap: spacing.md, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, backgroundColor: colors.surface },
    reminderHint: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.sm, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm },
    scheduleButton: { minHeight: 44, justifyContent: 'center' },
    footer: { padding: spacing.lg, backgroundColor: colors.surface, borderTopWidth: 1, borderTopColor: colors.border },
});
