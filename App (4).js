import { SafeAreaView, StatusBar } from 'react-native';
import { WebView } from 'react-native-webview';

// Remplacez par l'adresse complète de votre site
const ADRESSE = 'https://METTEZ-VOTRE-ADRESSE.trouve-ici.com';

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1, paddingTop: StatusBar.currentHeight }}>
      <WebView source={{ uri: ADRESSE }} />
    </SafeAreaView>
  );
}
