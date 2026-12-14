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

    return (
        <KeyboardAwareScreen
            contentContainerStyle={styles.container}
        >
            <Text style={styles.title}>Component Showcase</Text>

            {/* Interaction result */}
            <View style={styles.result}>
                <Text style={styles.body}>{message}</Text>
            </View>

            {/* Button */}
            <Text style={styles.sectionTitle}>1. Button</Text>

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
            <Text style={styles.sectionTitle}>2. IconButton</Text>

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
            <Text style={styles.sectionTitle}>3. TextInput</Text>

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
            <Text style={styles.sectionTitle}>4. SearchBar</Text>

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