import { StyleSheet } from 'react-native';

export const dynamicRendererStyles = StyleSheet.create({
  wrapper: {},
  section: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 24,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1F1F1F',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 13,
    color: '#5B5B5B',
    lineHeight: 18,
  },
  componentContainer: {
    marginBottom: 20,
  },
});
