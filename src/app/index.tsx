import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuthSession } from '@/services/auth-session';

export default function IndexScreen() {
  const authSession = useAuthSession();
  if (!authSession.ready) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator color="#54d2ff" />
      </View>
    );
  }
  return <Redirect href={authSession.authenticated ? '/inicio' : '/inicio-sesion'} />;
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#071628',
  },
});
