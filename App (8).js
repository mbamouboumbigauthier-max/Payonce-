import { useEffect, useState } from 'react';
import { BackHandler, SafeAreaView, ScrollView, StatusBar, Text, TouchableOpacity, View, StyleSheet, TextInput, Alert, Linking } from 'react-native';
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
  ['inscrire', "S'inscrire"],
];

const FONCTIONS = [
  ['📊', 'Comptabilité', 'Suivez votre argent'],
  ['📦', 'Stocks', 'Sachez ce qui vous reste'],
  ['🧾', 'Bulletins de salaire', 'Préparez la paie de vos employés'],
];

const OFFRES = [
  ['Essentiel', '20 000', '1 à 5 bulletins de salaire'],
  ['Croissance', '35 000', '6 à 15 bulletins de salaire'],
  ['Illimité', '60 000', 'Bulletins de salaire illimités'],
];

const TITRES = { avant: 'Avant-propos', tarifs: 'Tarifs' };

const VERS_ESSAI = `
  Array.from(document.querySelectorAll('h1,h2,h3'))
    .find(function (t) { return t.textContent.indexOf('Essayer') >= 0; })
    ?.scrollIntoView();
  true;
`;

// Votre numéro WhatsApp avec l'indicatif, chiffres seulement (ex. 241XXXXXXXX)
const WHATSAPP = '';

function motDePasseOublie() {
  if (!WHATSAPP) {
    Alert.alert('Mot de passe oublié', 'La réinitialisation n’est pas encore disponible.');
    return;
  }
  const message = 'Bonjour, j’ai oublié mon mot de passe PayOnce.';
  Linking.openURL('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(message));
}

const CHAMPS = [
  ['entreprise', 'Nom de l’entreprise', 'default'],
  ['email', 'Adresse e-mail', 'email-address'],
  ['quartier', 'Situation géographique (quartier)', 'default'],
  ['numero', 'Numéro de téléphone', 'phone-pad'],
];

function Formulaire({ offre }) {
  const [valeurs, setValeurs] = useState({});
  const [operateur, setOperateur] = useState('AIRTEL_MONEY');
  const [reference, setReference] = useState(null);
  const [envoi, setEnvoi] = useState(false);

  const demander = async (url, options) => {
    setEnvoi(true);
    try {
      const reponse = await fetch(ADRESSE + '/paiement/' + url, options);
      const data = await reponse.json();
      if (data.reference) setReference(data.reference);
      if (data.statut === 'FAILED') setReference(null);
      Alert.alert('Paiement (test)', data.message);
    } catch (e) {
      Alert.alert('Erreur', 'Réponse non reçue. Vérifiez votre téléphone avant de réessayer.');
    }
    setEnvoi(false);
  };

  const payer = () => {
    if (CHAMPS.some(([cle]) => !(valeurs[cle] || '').trim())) {
      Alert.alert('Formulaire incomplet', 'Veuillez remplir tous les champs.');
      return;
    }
    const corps = Object.entries({ ...valeurs, offre: offre[0], operateur })
      .map(([k, v]) => k + '=' + encodeURIComponent(v)).join('&');
    demander('payer.php', { method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: corps });
  };

  return (
    <ScrollView contentContainerStyle={{ padding: 20 }} keyboardShouldPersistTaps="handled">
      <Text style={s.titrePage}>Offre {offre[0]}</Text>
      <Text style={s.essai}>{offre[1]} FCFA : {offre[2]}</Text>
      {CHAMPS.map(([cle, nom, clavier]) => (
        <TextInput key={cle} style={s.champ} placeholder={nom} placeholderTextColor="#7a8f89"
          keyboardType={clavier} autoCapitalize={cle === 'email' ? 'none' : 'sentences'}
          value={valeurs[cle] || ''}
          onChangeText={(v) => setValeurs({ ...valeurs, [cle]: v })} />
      ))}
      <View style={{ flexDirection: 'row', marginBottom: 12 }}>
        {[['AIRTEL_MONEY', 'Airtel Money'], ['MOOV_MONEY', 'Moov Money']].map(([code, nom]) => (
          <TouchableOpacity key={code} onPress={() => setOperateur(code)}
            style={[s.champ, { flex: 1, marginHorizontal: 4, alignItems: 'center' },
                    operateur === code && { backgroundColor: '#dcefe8', borderColor: '#0f6b50' }]}>
            <Text style={{ color: '#13322b' }}>{nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity style={s.bouton} disabled={envoi}
        onPress={reference ? () => demander('statut.php?reference=' + reference) : payer}>
        <Text style={s.boutonTexte}>
          {envoi ? 'Patientez…' : reference ? 'Vérifier le paiement' : 'Payer'}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

export default function App() {
  const [page, setPage] = useState('accueil');
  const [offre, setOffre] = useState(OFFRES[0]);

  useEffect(() => {
    const retour = BackHandler.addEventListener('hardwareBackPress', () => {
      if (page === 'accueil') return false;
      setPage('accueil');
      return true;
    });
    return () => retour.remove();
  }, [page]);

  const surLeSite = ['inscrire', 'connexion'].includes(page);

  return (
    <SafeAreaView style={s.ecran}>
      <StatusBar barStyle="light-content" backgroundColor="#13322b" />
      <View style={s.haut}>
        <Text style={s.logo}>Pay<Text style={{ color: '#f5b82e' }}>Once</Text></Text>
        <TouchableOpacity style={s.connexion} onPress={() => setPage('connexion')}>
          <Text style={s.connexionTexte}>Se connecter</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        {surLeSite ? (
          <View style={{ flex: 1 }}>
          <WebView key={page} source={{ uri: ADRESSE }}
            setSupportMultipleWindows={false}
            onShouldStartLoadWithRequest={(req) => {
              // Les téléchargements sont confiés au navigateur du téléphone
              if (req.url.startsWith(ADRESSE + '/export.php')) { Linking.openURL(req.url); return false; }
              return true;
            }}
            injectedJavaScript={page === 'inscrire' ? VERS_ESSAI : 'true;'} />
          {page === 'connexion' && (
            <TouchableOpacity style={s.oublie} onPress={motDePasseOublie}>
              <Text style={s.oublieTexte}>Mot de passe oublié ?</Text>
            </TouchableOpacity>
          )}
          </View>
        ) : page === 'accueil' ? (
          <ScrollView>
            <View style={s.banniere}>
              <Text style={s.grandTitre}>Gérez votre entreprise depuis votre téléphone</Text>
              <Text style={s.sousTitre}>Simple, clair, au même endroit.</Text>
              <TouchableOpacity style={s.bouton} onPress={() => setPage('inscrire')}>
                <Text style={s.boutonTexte}>Essayer pendant 3 jours</Text>
              </TouchableOpacity>
            </View>
            <View style={{ padding: 16 }}>
              {FONCTIONS.map(([icone, titre, texte]) => (
                <View key={titre} style={s.carte}>
                  <Text style={s.icone}>{icone}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={s.carteTitre}>{titre}</Text>
                    <Text style={s.carteTexte}>{texte}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        ) : page === 'payer' ? (
          <Formulaire key={offre[0]} offre={offre} />
        ) : page === 'tarifs' ? (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={s.titrePage}>Nos tarifs</Text>
            <View style={[s.offre, { borderLeftColor: '#f5b82e' }]}>
              <View style={{ flex: 1 }}>
                <Text style={s.carteTitre}>Offre essai</Text>
                <Text style={s.prix}>3 jours</Text>
                <Text style={s.carteTexte}>Pour découvrir PayOnce avant de vous abonner</Text>
              </View>
              <TouchableOpacity style={s.petitBouton} onPress={() => setPage('inscrire')}>
                <Text style={s.petitBoutonTexte}>S'inscrire</Text>
              </TouchableOpacity>
            </View>
            {OFFRES.map(([nom, prix, detail]) => (
              <View key={nom} style={s.offre}>
                <View style={{ flex: 1 }}>
                  <Text style={s.carteTitre}>{nom}</Text>
                  <Text style={s.prix}>{prix} FCFA</Text>
                  <Text style={s.carteTexte}>{detail}</Text>
                </View>
                <TouchableOpacity style={s.petitBouton} onPress={() => { setOffre([nom, prix, detail]); setPage('payer'); }}>
                  <Text style={s.petitBoutonTexte}>S'inscrire</Text>
                </TouchableOpacity>
              </View>
            ))}
          </ScrollView>
        ) : (
          <ScrollView contentContainerStyle={{ padding: 20 }}>
            <Text style={s.titrePage}>{TITRES[page]}</Text>
            <View style={s.carte}>
              <Text style={s.paragraphe}>{TEXTES[page]}</Text>
            </View>
          </ScrollView>
        )}
      </View>

      <View style={s.menu}>
        {MENU.map(([cle, nom]) => (
          <TouchableOpacity key={cle} style={s.onglet} onPress={() => setPage(cle)}>
            <Text style={[s.ongletTexte, page === cle && s.ongletActif]}>{nom}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

// Toutes les tailles et couleurs sont ici
const s = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: '#f3f8f6', paddingTop: StatusBar.currentHeight },
  haut: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
          backgroundColor: '#13322b', paddingHorizontal: 20, paddingVertical: 14 },
  logo: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  connexion: { borderWidth: 1, borderColor: '#8fb3a8', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8 },
  connexionTexte: { fontSize: 14, color: '#fff' },
  banniere: { backgroundColor: '#13322b', padding: 20, paddingBottom: 28,
              borderBottomLeftRadius: 28, borderBottomRightRadius: 28 },
  grandTitre: { fontSize: 28, lineHeight: 36, fontWeight: 'bold', color: '#fff' },
  sousTitre: { fontSize: 16, color: '#cfe3dc', marginTop: 10, marginBottom: 22 },
  bouton: { backgroundColor: '#f5b82e', borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  boutonTexte: { fontSize: 17, fontWeight: 'bold', color: '#13322b' },
  carte: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
           borderRadius: 16, padding: 16, marginBottom: 12 },
  icone: { fontSize: 26, marginRight: 14 },
  carteTitre: { fontSize: 17, fontWeight: 'bold', color: '#13322b' },
  carteTexte: { fontSize: 14, color: '#55706a', marginTop: 2 },
  titrePage: { fontSize: 24, fontWeight: 'bold', color: '#13322b', marginBottom: 14 },
  paragraphe: { flex: 1, fontSize: 16, lineHeight: 26, color: '#13322b' },
  essai: { fontSize: 15, color: '#55706a', marginBottom: 16 },
  offre: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16,
           borderLeftWidth: 6, borderLeftColor: '#0f6b50', padding: 16, marginBottom: 14 },
  prix: { fontSize: 24, fontWeight: 'bold', color: '#0f6b50', marginVertical: 4 },
  petitBouton: { backgroundColor: '#f5b82e', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, marginLeft: 10 },
  petitBoutonTexte: { fontSize: 14, fontWeight: 'bold', color: '#13322b' },
  champ: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#b9d3ca', borderRadius: 12,
           paddingHorizontal: 14, paddingVertical: 12, fontSize: 16, color: '#13322b', marginBottom: 12 },
  oublie: { alignItems: 'center', paddingVertical: 14, backgroundColor: '#fff' },
  oublieTexte: { fontSize: 15, color: '#0f6b50', fontWeight: 'bold' },
  menu: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#dbe8e3' },
  onglet: { flex: 1, alignItems: 'center', paddingVertical: 16 },
  ongletTexte: { fontSize: 13, color: '#55706a' },
  ongletActif: { color: '#0f6b50', fontWeight: 'bold' },
});
