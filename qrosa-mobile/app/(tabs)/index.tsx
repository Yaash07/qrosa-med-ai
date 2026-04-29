import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Animated,
  StatusBar,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';

export default function HomeScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();
  }, []);

  // 📷 Pick Image
  const pickImage = async () => {
    let res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!res.canceled) {
      setImage(res.assets[0].uri);
      setResult(null);
    }
  };

  // 🚀 API Call
  const uploadImage = async () => {
    setLoading(true);

    let formData = new FormData();
    formData.append('file', {
      uri: image,
      name: 'image.jpg',
      type: 'image/jpeg',
    } as any);

    try {
      let response = await axios.post(
        'http://192.168.1.9:8000/predict/', // ✅ FIXED URL
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );

      setResult(response.data);
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Background */}
      <LinearGradient
        colors={['#0f0c29', '#302b63', '#24243e']}
        style={styles.bg}
      />

      <ScrollView contentContainerStyle={{ padding: 20 }}>
        {/* HEADER */}
        <Animated.View style={{ opacity: fadeAnim }}>
          <Text style={styles.title}>Q-ROSA</Text>
          <Text style={styles.subtitle}>Surgical AI Assistant</Text>
        </Animated.View>

        {/* BUTTON */}
        <TouchableOpacity style={styles.button} onPress={pickImage}>
          <Text style={styles.buttonText}>Pick Image</Text>
        </TouchableOpacity>

        {/* IMAGE */}
        {image && (
          <Image source={{ uri: image }} style={styles.image} />
        )}

        {/* ANALYZE */}
        {image && !loading && (
          <TouchableOpacity style={styles.analyzeBtn} onPress={uploadImage}>
            <Text style={styles.buttonText}>Analyze</Text>
          </TouchableOpacity>
        )}

        {/* LOADING */}
        {loading && (
          <ActivityIndicator size="large" color="#00cec9" />
        )}

        {/* RESULT */}
        {result && (
          <View style={styles.resultBox}>
            <Text style={styles.resultText}>Condition: {result.label}</Text>
            <Text style={styles.resultText}>
              Confidence: {result.confidence.toFixed(2)}%
            </Text>
            <Text style={styles.resultText}>
              Explanation: {result.description}
            </Text>
            <Text style={styles.resultText}>
              Robot Action: {result.action}
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1 },

  bg: {
    position: 'absolute',
    width: '100%',
    height: '100%',
  },

  title: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
  },

  subtitle: {
    color: '#aaa',
    marginBottom: 20,
  },

  button: {
    backgroundColor: '#6c5ce7',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  analyzeBtn: {
    backgroundColor: '#00b894',
    padding: 15,
    borderRadius: 10,
    marginVertical: 10,
  },

  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: 'bold',
  },

  image: {
    width: '100%',
    height: 250,
    marginVertical: 10,
    borderRadius: 10,
  },

  resultBox: {
    backgroundColor: '#1e293b',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
  },

  resultText: {
    color: '#fff',
    marginBottom: 5,
  },
});