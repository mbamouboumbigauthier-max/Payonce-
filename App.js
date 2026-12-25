import { useEffect, useState } from 'react';
import { BackHandler, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { WebView } from 'react-native-webview';

const ADRESSE = 'https://payonce.trouve-ici.com';

// Modifiez vos textes ici
const TEXTES = {
  accueil: 'PayOnce vous aide à gérer votre entreprise : comptabilité, stocks et bulletins de salaire.\n\nPériode d’essai : 3 jours.',
  avant: 'PayOnce réunit la comptabilité, la gestion des stocks et la création des bulletins de salaire. Essayez la plateforme pendant 3 jours.',
  tarifs: 'Période d’essai : 3 jours.\n\nNos abonnements :\n\n• 20 000 FCFA : 1 à 5 bulletins\n• 35 000 FCFA : 6 à 15 bulletins\n• 60 000 FCFA : bulletins illimités',
};

const MENU = [
  ['accueil', 'Accueil'],
  ['avant', 'Avant-propos'],
  ['tarifs', 'Tarifs'],
  ['essai', 'Essai'],
  ['inscrire', "S'inscrire"],
  ['connexion', 'Se connecter'],
];

const VERS_ESSAI = `
  Array.from(document.querySelectorAll('h1,h2,h3'))
    .find(function (t) { return t.textContent.indexOf('Essayer') >= 0; })
    ?.scrollIntoView();
  true;
`;

export default function App() {
  const [page, setPage] = useState('accueil');

  useEffect(() => {
    const retour = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'accueil') return false;
      setPage('accueil');
      return true;
    });
    return () => retour.remove();
  }, [page]);

  const surLeSite = ['essai', 'inscrire', 'connexion'].includes(page);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#fff', paddingTop: StatusBar.currentHeight }}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <Text style={{ fontSize: 28, fontWeight: 'bold', color: '#13322b', padding: 16 }}>
        Pay<Text style={{ color: '#0f6b50' }}>Once</Text>
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', backgroundColor: '#13322b', padding: 4 }}>
        {MENU.map(([cle, nom]) => (
          <TouchableOpacity key={cle} onPress={() => setPage(cle)}
            style={{ width: '33.33%', paddingVertical: 12, alignItems: 'center',
                     borderRadius: 6, backgroundColor: page === cle ? '#0f6b50' : 'transparent' }}>
            <Text style={{ color: '#fff' }}>{nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {surLeSite ? (
        <WebView key={page} source={{ uri: ADRESSE }}
          injectedJavaScript={page === 'connexion' ? 'true;' : VERS_ESSAI} />
      ) : (
        <ScrollView contentContainerStyle={{ padding: 20 }}>
          <Text style={{ fontSize: 18, lineHeight: 28, color: '#13322b' }}>{TEXTES[page]}</Text>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
