/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import { SafeAreaProvider } from 'react-native-safe-area-context';
import ArScreen from './src/arScreen';

function App() {
  return (
    <SafeAreaProvider>
      <ArScreen />
    </SafeAreaProvider>
  );
}

export default App;
