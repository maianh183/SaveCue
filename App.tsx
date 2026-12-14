import { StatusBar } from 'expo-status-bar';
import {
  SafeAreaProvider,
  SafeAreaView,
} from 'react-native-safe-area-context';

import ComponentShowcase from './src/screens/ComponentShowcase';
import { colors } from './src/theme';

export default function App() {
  return (
    <SafeAreaProvider>
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colors.background,
        }}
      >
        <StatusBar style="dark" />
        <ComponentShowcase />
      </SafeAreaView>
    </SafeAreaProvider>
  );
}