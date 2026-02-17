// IMPORTANT: gesture handler must be imported first
import 'react-native-gesture-handler';

// Enable screens now that versions are corrected
import { enableScreens } from 'react-native-screens';
enableScreens(true);

import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <AppNavigator />
    </SafeAreaProvider>
  );
}
