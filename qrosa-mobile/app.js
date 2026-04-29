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
  Dimensions,
  StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { Ionicons, MaterialCommunityIcons, FontAwesome5 } from '@expo/vector-icons';
<Text style={{color: 'red', fontSize: 20}}>
  NEW UI VERSION
</Text>
const { width } = Dimensions.get('window');

export default function App() {
  const [image, setImage] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Animations
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const resultAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  useEffect(() => {
    if (loading) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [loading]);

  useEffect(() => {
    if (result) {
      Animated.spring(resultAnim, {
        toValue: 1,
        friction: 8,
        tension: 40,
        useNativeDriver: true,
      }).start();
    } else {
      resultAnim.setValue(0);
    }
  }, [result]);

  const pickImage = async () => {
    let res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
    });

    if (!res.canceled) {
      setImage(res.assets[0].uri);
      setResult(null);
    }
  };

  const takePhoto = async () => {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (permission.granted) {
      let res = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
      });

      if (!res.canceled) {
        setImage(res.assets[0].uri);
        setResult(null);
      }
    }
  };

  const uploadImage = async () => {
    setLoading(true);

    let formData = new FormData();
    formData.append('file', {
      uri: image,
      name: 'image.jpg',
      type: 'image/jpeg',
    });

    try {
      let response = await axios.post(
        '[your_ip](http://192.168.1.5:8000/predict/)',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
      );
      setResult(response.data);
    } catch (err) {
      console.log(err);
    }

    setLoading(false);
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 80) return ['#00b894', '#00cec9'];
    if (confidence >= 60) return ['#fdcb6e', '#f39c12'];
    return ['#e17055', '#d63031'];
  };

  return (
    <View style={styles.mainContainer}>
      <StatusBar barStyle="light-content" />
      
      {/* Background Gradient */}
      <LinearGradient
        colors={['#0f0c29', '#302b63', '#24243e']}
        style={styles.backgroundGradient}
      />

      {/* Animated Background Orbs */}
      <View style={styles.orbContainer}>
        <LinearGradient
          colors={['rgba(0, 206, 201, 0.3)', 'rgba(0, 184, 148, 0.1)']}
          style={[styles.orb, styles.orb1]}
        />
        <LinearGradient
          colors={['rgba(108, 92, 231, 0.3)', 'rgba(162, 155, 254, 0.1)']}
          style={[styles.orb, styles.orb2]}
        />
        <LinearGradient
          colors={['rgba(253, 121, 168, 0.2)', 'rgba(225, 112, 85, 0.1)']}
          style={[styles.orb, styles.orb3]}
        />
      </View>

      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <Animated.View 
          style={[
            styles.header,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={['#00cec9', '#00b894']}
              style={styles.logoGradient}
            >
              <MaterialCommunityIcons name="robot-industrial" size={32} color="#fff" />
            </LinearGradient>
          </View>
          
          <Text style={styles.title}>Q-ROSA</Text>
          <Text style={styles.subtitle}>Surgical AI Assistant</Text>
          
          <View style={styles.tagContainer}>
            <View style={styles.tag}>
              <View style={styles.tagDot} />
              <Text style={styles.tagText}>AI Powered</Text>
            </View>
            <View style={[styles.tag, styles.tagActive]}>
              <View style={[styles.tagDot, styles.tagDotActive]} />
              <Text style={styles.tagText}>Real-time Analysis</Text>
            </View>
          </View>
        </Animated.View>

        {/* Image Selection Buttons */}
        <Animated.View 
          style={[
            styles.buttonContainer,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          <TouchableOpacity 
            style={styles.selectButton} 
            onPress={pickImage}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#667eea', '#764ba2']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.buttonGradient}
            >
              <Ionicons name="images" size={24} color="#fff" />
              <Text style={styles.buttonText}>Gallery</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.selectButton} 
            onPress={takePhoto}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#f093fb', '#f5576c']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.buttonGradient}
            >
              <Ionicons name="camera" size={24} color="#fff" />
              <Text style={styles.buttonText}>Camera</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>

        {/* Image Preview */}
        {image && (
          <Animated.View 
            style={[
              styles.imageContainer,
              {
                opacity: fadeAnim,
              },
            ]}
          >
            <BlurView intensity={20} style={styles.imageBlur}>
              <Image source={{ uri: image }} style={styles.image} />
              <LinearGradient
                colors={['transparent', 'rgba(15, 12, 41, 0.8)']}
                style={styles.imageOverlay}
              />
              <View style={styles.imageLabel}>
                <Ionicons name="medical" size={16} color="#00cec9" />
                <Text style={styles.imageLabelText}>Medical Image Loaded</Text>
              </View>
            </BlurView>
          </Animated.View>
        )}

        {/* Analyze Button */}
        {image && !loading && (
          <TouchableOpacity 
            style={styles.analyzeButton} 
            onPress={uploadImage}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={['#00b894', '#00cec9']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.analyzeGradient}
            >
              <MaterialCommunityIcons name="brain" size={24} color="#fff" />
              <Text style={styles.analyzeText}>Analyze with AI</Text>
              <Ionicons name="arrow-forward" size={20} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        )}

        {/* Loading State */}
        {loading && (
          <Animated.View 
            style={[
              styles.loadingContainer,
              { transform: [{ scale: pulseAnim }] },
            ]}
          >
            <LinearGradient
              colors={['rgba(0, 184, 148, 0.1)', 'rgba(0, 206, 201, 0.05)']}
              style={styles.loadingGradient}
            >
              <View style={styles.loadingInner}>
                <ActivityIndicator size="large" color="#00cec9" />
                <Text style={styles.loadingText}>Analyzing Image...</Text>
                <Text style={styles.loadingSubtext}>AI is processing your medical image</Text>
              </View>
            </LinearGradient>
          </Animated.View>
        )}

        {/* Results */}
        {result && (
          <Animated.View 
            style={[
              styles.resultContainer,
              {
                opacity: resultAnim,
                transform: [
                  {
                    translateY: resultAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: [30, 0],
                    }),
                  },
                ],
              },
            ]}
          >
            <BlurView intensity={25} style={styles.resultBlur}>
              <LinearGradient
                colors={['rgba(30, 41, 59, 0.8)', 'rgba(15, 23, 42, 0.9)']}
                style={styles.resultGradient}
              >
                {/* Result Header */}
                <View style={styles.resultHeader}>
                  <View style={styles.resultIconContainer}>
                    <LinearGradient
                      colors={['#00cec9', '#00b894']}
                      style={styles.resultIcon}
                    >
                      <FontAwesome5 name="microscope" size={20} color="#fff" />
                    </LinearGradient>
                  </View>
                  <View>
                    <Text style={styles.resultTitle}>Analysis Complete</Text>
                    <Text style={styles.resultSubtitle}>AI Diagnostic Report</Text>
                  </View>
                </View>

                {/* Divider */}
                <LinearGradient
                  colors={['transparent', '#00cec9', 'transparent']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.divider}
                />

                {/* Condition Card */}
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="medical" size={18} color="#00cec9" />
                    <Text style={styles.cardLabel}>Detected Condition</Text>
                  </View>
                  <Text style={styles.conditionText}>{result.label}</Text>
                </View>

                {/* Confidence Meter */}
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="analytics" size={18} color="#00cec9" />
                    <Text style={styles.cardLabel}>Confidence Level</Text>
                  </View>
                  <View style={styles.confidenceContainer}>
                    <Text style={styles.confidenceValue}>
                      {result.confidence.toFixed(1)}%
                    </Text>
                    <View style={styles.confidenceBar}>
                      <LinearGradient
                        colors={getConfidenceColor(result.confidence)}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 0 }}
                        style={[
                          styles.confidenceFill,
                          { width: `${result.confidence}%` },
                        ]}
                      />
                    </View>
                  </View>
                </View>

                {/* Explanation Card */}
                <View style={styles.resultCard}>
                  <View style={styles.cardHeader}>
                    <Ionicons name="information-circle" size={18} color="#00cec9" />
                    <Text style={styles.cardLabel}>AI Explanation</Text>
                  </View>
                  <Text style={styles.explanationText}>{result.description}</Text>
                </View>

                {/* Robot Action Card */}
                <View style={[styles.resultCard, styles.actionCard]}>
                  <LinearGradient
                    colors={['rgba(0, 206, 201, 0.1)', 'rgba(0, 184, 148, 0.05)']}
                    style={styles.actionGradient}
                  >
                    <View style={styles.cardHeader}>
                      <MaterialCommunityIcons 
                        name="robot-industrial" 
                        size={18} 
                        color="#00cec9" 
                      />
                      <Text style={styles.cardLabel}>Recommended Robot Action</Text>
                    </View>
                    <Text style={styles.actionText}>{result.action}</Text>
                  </LinearGradient>
                </View>

                {/* Action Buttons */}
                <View style={styles.resultActions}>
                  <TouchableOpacity style={styles.resultActionBtn}>
                    <Ionicons name="share-outline" size={20} color="#00cec9" />
                    <Text style={styles.resultActionText}>Share</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.resultActionBtn}>
                    <Ionicons name="download-outline" size={20} color="#00cec9" />
                    <Text style={styles.resultActionText}>Export</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.resultActionBtn}>
                    <Ionicons name="refresh-outline" size={20} color="#00cec9" />
                    <Text style={styles.resultActionText}>Re-analyze</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
            </BlurView>
          </Animated.View>
        )}

        {/* Empty State */}
        {!image && (
          <View style={styles.emptyState}>
            <LinearGradient
              colors={['rgba(0, 206, 201, 0.1)', 'rgba(0, 184, 148, 0.05)']}
              style={styles.emptyStateGradient}
            >
              <MaterialCommunityIcons 
                name="image-filter-center-focus" 
                size={64} 
                color="#4a5568" 
              />
              <Text style={styles.emptyStateTitle}>No Image Selected</Text>
              <Text style={styles.emptyStateText}>
                Select an image from your gallery or take a photo to begin AI analysis
              </Text>
            </LinearGradient>
          </View>
        )}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Powered by Advanced Neural Networks
          </Text>
          <View style={styles.footerIcons}>
            <Ionicons name="shield-checkmark" size={14} color="#4a5568" />
            <Text style={styles.footerSecure}>HIPAA Compliant</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#0f0c29',
  },
  
  backgroundGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },

  orbContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },

  orb: {
    position: 'absolute',
    borderRadius: 999,
  },

  orb1: {
    width: 300,
    height: 300,
    top: -100,
    right: -100,
  },

  orb2: {
    width: 250,
    height: 250,
    bottom: 200,
    left: -80,
  },

  orb3: {
    width: 200,
    height: 200,
    bottom: -50,
    right: -50,
  },

  scrollView: {
    flex: 1,
  },

  scrollContent: {
    padding: 20,
    paddingTop: 60,
    paddingBottom: 40,
  },

  header: {
    alignItems: 'center',
    marginBottom: 30,
  },

  logoContainer: {
    marginBottom: 15,
  },

  logoGradient: {
    width: 70,
    height: 70,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#00cec9',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },

  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 3,
  },

  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 5,
    letterSpacing: 1,
  },

  tagContainer: {
    flexDirection: 'row',
    marginTop: 15,
    gap: 10,
  },

  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  tagActive: {
    borderColor: 'rgba(0, 206, 201, 0.3)',
    backgroundColor: 'rgba(0, 206, 201, 0.1)',
  },

  tagDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#64748b',
    marginRight: 6,
  },

  tagDotActive: {
    backgroundColor: '#00cec9',
  },

  tagText: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '500',
  },

  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },

  selectButton: {
    flex: 1,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },

  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  imageContainer: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  imageBlur: {
    borderRadius: 20,
    overflow: 'hidden',
  },

  image: {
    width: '100%',
    height: 280,
    borderRadius: 20,
  },

  imageOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
  },

  imageLabel: {
    position: 'absolute',
    bottom: 15,
    left: 15,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },

  imageLabelText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '500',
  },

  analyzeButton: {
    marginBottom: 20,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#00b894',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },

  analyzeGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 12,
  },

  analyzeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  loadingContainer: {
    marginBottom: 20,
    borderRadius: 20,
    overflow: 'hidden',
  },

  loadingGradient: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(0, 206, 201, 0.2)',
  },

  loadingInner: {
    alignItems: 'center',
    padding: 40,
  },

  loadingText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 15,
  },

  loadingSubtext: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 5,
  },

  resultContainer: {
    marginBottom: 20,
    borderRadius: 24,
    overflow: 'hidden',
  },

  resultBlur: {
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },

  resultGradient: {
    padding: 20,
    borderRadius: 24,
  },

  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  resultIconContainer: {
    marginRight: 15,
  },

  resultIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },

  resultTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
  },

  resultSubtitle: {
    color: '#64748b',
    fontSize: 14,
    marginTop: 2,
  },

  divider: {
    height: 1,
    marginBottom: 20,
  },

  resultCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 8,
  },

  cardLabel: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  conditionText: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
  },

  confidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },

  confidenceValue: {
    color: '#00cec9',
    fontSize: 28,
    fontWeight: '800',
    minWidth: 80,
  },

  confidenceBar: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 5,
    overflow: 'hidden',
  },

  confidenceFill: {
    height: '100%',
    borderRadius: 5,
  },

  explanationText: {
    color: '#e2e8f0',
    fontSize: 15,
    lineHeight: 24,
  },

  actionCard: {
    padding: 0,
    backgroundColor: 'transparent',
    borderColor: 'rgba(0, 206, 201, 0.2)',
  },

  actionGradient: {
    padding: 16,
    borderRadius: 16,
  },

  actionText: {
    color: '#00cec9',
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 24,
  },

  resultActions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },

  resultActionBtn: {
    alignItems: 'center',
    padding: 10,
  },

  resultActionText: {
    color: '#64748b',
    fontSize: 12,
    marginTop: 4,
  },

  emptyState: {
    marginTop: 40,
    borderRadius: 24,
    overflow: 'hidden',
  },

  emptyStateGradient: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    borderStyle: 'dashed',
  },

  emptyStateTitle: {
    color: '#64748b',
    fontSize: 18,
    fontWeight: '600',
    marginTop: 20,
  },

  emptyStateText: {
    color: '#4a5568',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    paddingHorizontal: 20,
  },

  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },

  footerText: {
    color: '#4a5568',
    fontSize: 12,
  },

  footerIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    gap: 6,
  },

  footerSecure: {
    color: '#4a5568',
    fontSize: 11,
  },
});
