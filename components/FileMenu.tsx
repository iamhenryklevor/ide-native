import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface FileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  onNew: () => void;
  onOpen: () => void;
  onSave: () => void;
}

export default function FileMenu({
  isOpen,
  onClose,
  onNew,
  onOpen,
  onSave,
}: FileMenuProps) {
  // In React Native, we use Modal for dropdowns since absolute positioning
  // can be tricky across different screen sizes
  // The parent component should position this appropriately

  if (!isOpen) return null;

  return (
    <View style={styles.menuContainer}>
      <View style={styles.menu}>
        <TouchableOpacity
          style={styles.menuItem}
          onPress={onNew}
          activeOpacity={0.7}
        >
          <Ionicons name="add" size={16} color="#6b7280" style={styles.icon} />
          <Text style={styles.menuItemText}>New</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={onOpen}
          activeOpacity={0.7}
        >
          <Ionicons
            name="folder-open"
            size={16}
            color="#6b7280"
            style={styles.icon}
          />
          <Text style={styles.menuItemText}>Open Project</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.menuItem}
          onPress={onSave}
          activeOpacity={0.7}
        >
          <Ionicons name="save" size={16} color="#6b7280" style={styles.icon} />
          <Text style={styles.menuItemText}>Save Project</Text>
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={[styles.menuItem, styles.menuItemDisabled]}
          disabled
          activeOpacity={1}
        >
          <Ionicons
            name="cloud-upload"
            size={16}
            color="#d1d5db"
            style={styles.icon}
          />
          <Text style={styles.menuItemTextDisabled}>
            Upload Python File to Board
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  menuContainer: {
    position: 'absolute',
    top: '100%',
    left: 0,
    zIndex: 100,
    marginTop: 4,
  },
  menu: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 6,
    minWidth: 200,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'transparent',
  },
  menuItemDisabled: {
    opacity: 0.5,
  },
  icon: {
    width: 16,
  },
  menuItemText: {
    flex: 1,
    fontSize: 14,
    color: '#374151',
  },
  menuItemTextDisabled: {
    color: '#9ca3af',
  },
  divider: {
    height: 1,
    backgroundColor: '#e5e7eb',
    marginVertical: 4,
  },
});

