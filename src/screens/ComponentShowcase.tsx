import { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
} from 'react-native';

import Button from '../components/common/Button';
import IconButton from '../components/common/IconButton';
import TextInput from '../components/common/TextInput';
import SearchBar from '../components/common/SearchBar';
import KeyboardAwareScreen from '../components/common/KeyboardAwareScreen';
import FilterChip from '../components/common/FilterChip';
import TagChip from '../components/common/TagChip';
import StatusBadge from '../components/common/StatusBadge';
import ConfirmDialog from '../components/common/ConfirmDialog';
import BookmarkCard, {
    type BookmarkCardData,
} from '../components/bookmark/BookmarkCard';

import {
    colors,
    spacing,
    radius,
    typography,
} from '../theme';

export default function ComponentShowcase() {
    const [message, setMessage] = useState('No action yet');
    const [inputValue, setInputValue] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedType, setSelectedType] = useState('All');
    const [sourceSelected, setSourceSelected] = useState(false);
    const [statusSelected, setStatusSelected] = useState(false);
    const [tagsSelected, setTagsSelected] = useState(false);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [removableTags, setRemovableTags] = useState(['Study', 'Work', 'Relax']);
    const [dialogVisible, setDialogVisible] = useState(false);
    const sampleBookmarks: BookmarkCardData[] = [
        {
            id: '1',
            url: 'https://example.com/article',
            title: 'Mẹo học tiếng Nhật N4',
            alias: null,
            thumbnailUrl: null,
            source: 'youtube',
            status: 'IN_PROGRESS',
            remindAt: Date.now() + 3600000,
            tags: ['Tiếng Nhật', 'Học tập'],
            createdAt: Date.now(),
        },
        {
            id: '2',
            url: 'https://example.com/react',
            title: 'Học React Hooks',
            alias: 'React Hooks cơ bản',
            thumbnailUrl: null,
            source: 'web',
            status: 'UNREAD',
            remindAt: new Date(2026, 11, 16, 8, 0).getTime(),
            tags: ['Lập trình', 'React'],
            createdAt: Date.now(),
        },
        {
            id: '3',
            url: 'https://example.com/pdf',
            title: 'Lộ trình N4',
            alias: null,
            thumbnailUrl: 'data:image/jpeg;base64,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',
            source: 'web',
            status: 'DONE',
            remindAt: new Date(2026, 11, 31, 8, 0).getTime(),
            tags: [],
            createdAt: Date.now(),
        },
    ];

    return (
        <KeyboardAwareScreen contentContainerStyle={styles.container}>
            <Text style={styles.title}>
                Component Showcase
            </Text>

            {/* Interaction result */}
            <View style={styles.result}>
                <Text style={styles.body}>
                    {message}
                </Text>
            </View>

            {/* Button */}
            <Text style={styles.sectionTitle}>
                1. Button
            </Text>

            <View style={styles.section}>
                <Button
                    title="Primary Button"
                    onPress={() => setMessage('Primary pressed')}
                />

                <Button
                    title="Secondary Button"
                    variant="secondary"
                    onPress={() => setMessage('Secondary pressed')}
                />

                <Button
                    title="Destructive Button"
                    variant="destructive"
                    onPress={() => setMessage('Destructive pressed')}
                />

                <Button
                    title="Disabled Button"
                    disabled
                    onPress={() => setMessage('Disabled pressed')}
                />
            </View>

            {/* IconButton */}
            <Text style={styles.sectionTitle}>
                2. IconButton
            </Text>

            <View style={styles.iconRow}>
                <IconButton
                    name="arrow-left"
                    accessibilityLabel="Back"
                    onPress={() => setMessage('Back pressed')}
                />

                <IconButton
                    name="search"
                    accessibilityLabel="Search"
                    onPress={() => setMessage('Search pressed')}
                />

                <IconButton
                    name="edit-2"
                    accessibilityLabel="Edit"
                    onPress={() => setMessage('Edit pressed')}
                />

                <IconButton
                    name="trash-2"
                    accessibilityLabel="Delete"
                    color={colors.error}
                    onPress={() => setMessage('Delete pressed')}
                />

                <IconButton
                    name="plus"
                    accessibilityLabel="Add"
                    onPress={() => setMessage('Add pressed')}
                />

                <IconButton
                    name="x"
                    accessibilityLabel="Close"
                    disabled
                    onPress={() => setMessage('Close pressed')}
                />
            </View>

            {/* TextInput */}
            <Text style={styles.sectionTitle}>
                3. TextInput
            </Text>

            <View style={styles.section}>
                <TextInput
                    label="Title"
                    placeholder="Enter bookmark title"
                    value={inputValue}
                    onChangeText={setInputValue}
                />

                <TextInput
                    label="URL"
                    placeholder="Enter URL"
                    keyboardType="url"
                    autoCapitalize="none"
                />

                <TextInput
                    label="Error state"
                    value="invalid-url"
                    error="Invalid URL"
                />

                <TextInput
                    label="Disabled state"
                    value="Cannot edit"
                    editable={false}
                />

                <Text style={styles.body}>
                    Current value: {inputValue}
                </Text>
            </View>

            {/* SearchBar */}
            <Text style={styles.sectionTitle}>
                4. SearchBar
            </Text>

            <View style={styles.section}>
                <SearchBar
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />

                <Text style={styles.body}>
                    Current query: {searchQuery}
                </Text>
            </View>

            {/* FilterChip */}
            <Text style={styles.sectionTitle}>
                5. FilterChip
            </Text>

            <View style={styles.section}>
                <Text style={styles.body}>
                    Content type
                </Text>

                <View style={styles.chipRow}>
                    {['All', 'Video', 'Article'].map((type) => (
                        <FilterChip
                            key={type}
                            label={type}
                            selected={selectedType === type}
                            onPress={() => setSelectedType(type)}
                        />
                    ))}
                </View>

                <Text style={styles.body}>
                    Dropdown
                </Text>

                <View style={styles.chipRow}>
                    <FilterChip
                        label="Source"
                        dropdown
                        selected={sourceSelected}
                        onPress={() =>
                            setSourceSelected(prev => !prev)
                        }
                    />

                    <FilterChip
                        label="Status"
                        dropdown
                        selected={statusSelected}
                        onPress={() =>
                            setStatusSelected(prev => !prev)
                        }
                    />

                    <FilterChip
                        label="Tag"
                        dropdown
                        selected={tagsSelected}
                        onPress={() =>
                            setTagsSelected(prev => !prev)
                        }
                    />
                </View>

                <Text style={styles.body}>
                    Disabled
                </Text>

                <View style={styles.chipRow}>
                    <FilterChip
                        label="Disabled"
                        disabled
                        onPress={() =>
                            setMessage("Disabled chip pressed")
                        }
                    />
                </View>

                <Text style={styles.body}>
                    Selected type: {selectedType}
                </Text>
            </View>

            {/* TagChip */}
            <Text style={styles.sectionTitle}>
                6. TagChip
            </Text>

            <View style={styles.section}>
                <Text style={styles.body}>
                    Default
                </Text>

                <View style={styles.chipRow}>
                    <TagChip label="Study" />
                    <TagChip label="Work" />
                    <TagChip label="Relax" />
                </View>

                <Text style={styles.body}>
                    Selectable
                </Text>

                <View style={styles.chipRow}>
                    {['Study', 'Work', 'Personal'].map(tag => (
                        <TagChip
                            key={tag}
                            label={tag}
                            selected={selectedTags.includes(tag)}
                            onPress={() =>
                                setSelectedTags(prev =>
                                    prev.includes(tag)
                                        ? prev.filter(t => t !== tag)
                                        : [...prev, tag]
                                )
                            }
                        />
                    ))}
                </View>

                <Text style={styles.body}>
                    Selected tags: {selectedTags.join(', ')}
                </Text>

                <Text style={styles.body}>
                    Removable
                </Text>

                <View style={styles.chipRow}>
                    {removableTags.map(tag => (
                        <TagChip
                            key={tag}
                            label={tag}
                            selected
                            onRemove={() =>
                                setRemovableTags(prev =>
                                    prev.filter(t => t !== tag)
                                )
                            }
                        />
                    ))}
                </View>

                <Button
                    title="Reset tags"
                    variant="secondary"
                    onPress={() => {
                        setSelectedTags([]);
                        setRemovableTags([
                            'Study',
                            'Work',
                            'Relax',
                        ]);
                    }}
                />

                <Text style={styles.body}>
                    Long label
                </Text>

                <View style={styles.chipRow}>
                    <TagChip
                        label="A very Loooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooong title for testing"
                        selected
                        onRemove={() =>
                            setMessage('Long tag remove pressed')
                        }
                    />
                </View>

                <Text style={styles.body}>
                    Disabled
                </Text>

                <View style={styles.chipRow}>
                    <TagChip
                        label="Disabled"
                        disabled
                        onPress={() =>
                            setMessage('Disabled tag pressed')
                        }
                        onRemove={() =>
                            setMessage('Disabled remove pressed')
                        }
                    />
                </View>
            </View>

            {/* StatusBadge */}
            <Text style={styles.sectionTitle}>
                7. StatusBadge
            </Text>

            <View style={styles.section}>
                <Text style={styles.body}>
                    Bookmark statuses
                </Text>

                <View style={styles.chipRow}>
                    <StatusBadge status="UNREAD" />
                    <StatusBadge status="IN_PROGRESS" />
                    <StatusBadge status="DONE" />
                </View>
            </View>

            {/* ConfirmDialog */}
            <Text style={styles.sectionTitle}>
                8. ConfirmDialog
            </Text>

            <View style={styles.section}>
                <Button
                    title="Test Confirm Dialog"
                    onPress={() => setDialogVisible(true)}
                />

                <ConfirmDialog
                    visible={dialogVisible}
                    title="Discard changes?"
                    message="You have unsaved changes. Are you sure you want to leave without saving?"
                    confirmText="Discard change"
                    cancelText="Keep editing"
                    destructive
                    onConfirm={() => {
                        setDialogVisible(false);
                        setMessage('Changes discarded');
                    }}
                    onCancel={() => {
                        setDialogVisible(false);
                        setMessage('Continue editing');
                    }}
                />
            </View>

            {/* BookmarkCard */}
            <Text style={styles.sectionTitle}>
                9. BookmarkCard
            </Text>

            <View style={styles.section}>
                {sampleBookmarks.map((bookmark) => (
                    <BookmarkCard
                        key={bookmark.id}
                        bookmark={bookmark}
                        onPressDetails={(id) =>
                            setMessage(`Open bookmark: ${id}`)
                        }
                    />
                ))}
            </View>

        </KeyboardAwareScreen>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: colors.background,
        padding: spacing.lg,
        gap: spacing.lg,
    },

    title: {
        ...typography.screenTitle,
        color: colors.textPrimary,
    },

    sectionTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: colors.textPrimary,
    },

    body: {
        ...typography.body,
        color: colors.textPrimary,
    },

    section: {
        gap: spacing.md,
    },

    result: {
        backgroundColor: colors.primarySelected,
        padding: spacing.md,
        borderRadius: radius.sm,
    },

    iconRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        backgroundColor: colors.surface,
        borderRadius: radius.lg,
        padding: spacing.sm,
    },

    chipRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
});
