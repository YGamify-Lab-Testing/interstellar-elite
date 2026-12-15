// src/components/GameOver.js

import React, { useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated, ScrollView } from 'react-native';

const CAUSE_LABELS = {
  enemy_photon: 'Destroyed by enemy plasma volley',
  flagship_red_barrage: 'Destroyed by flagship red barrage',
  destroyer_missile: 'Destroyed by destroyer missile lock',
  elite_laser: 'Destroyed by elite beam laser',
  core_blast: 'Destroyed by flagship core detonation',
  unknown: 'Destroyed in close-quarters combat',
};

export function GameOver({ score, combo, gameTime, deathCause = 'unknown', onRestart, onMainMenu }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const titleAnim = useRef(new Animated.Value(-40)).current;

  const minutes = Math.floor(gameTime / 60);
  const seconds = Math.floor(gameTime % 60);

  useEffect(() => {
    const animation=Animated.sequence([
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
        Animated.spring(titleAnim, { toValue: 0, tension: 50, friction: 10, useNativeDriver: true }),
      ]),
    ]);
    animation.start();
    return ()=>animation.stop();
  }, []);

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeAnim }]}>
      <ScrollView style={{width:'100%',maxHeight:'100%'}} contentContainerStyle={styles.content}>
        <Animated.Text style={[styles.title, { transform: [{ translateY: titleAnim }] }]}>
          SYSTEM OFFLINE
        </Animated.Text>
        <Text style={styles.subtitle}>PILOT ELIMINATED</Text>

        <View style={styles.divider} />

        <View style={styles.statsBlock}>
          <StatRow label="FINAL SCORE" value={score.toLocaleString()} color="#00FFFF" large />
          <StatRow label="PEAK COMBO" value={`${combo}x`} color="#FFD700" />
          <StatRow label="SURVIVAL TIME" value={`${String(minutes).padStart(2,'0')}:${String(seconds).padStart(2,'0')}`} color="#00FF88" />
          <StatRow label="FINAL HIT" value={(CAUSE_LABELS[deathCause] || CAUSE_LABELS.unknown).toUpperCase()} color="#FF93A5" />
        </View>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.restartBtn} onPress={onRestart} activeOpacity={0.8}>
          <Text style={styles.restartText}>REBOOT SYSTEM</Text>
          <View style={styles.restartGlow} />
        </TouchableOpacity>

        {onMainMenu && <TouchableOpacity style={styles.restartBtn} onPress={onMainMenu}><Text style={styles.restartText}>MAIN MENU</Text></TouchableOpacity>}
        {/* Scan line effect */}
        <View style={styles.scanlines} pointerEvents="none" />
      </ScrollView>
    </Animated.View>
  );
}

function StatRow({ label, value, color, large }) {
  return (
    <View style={goStyles.row}>
      <Text style={goStyles.label}>{label}</Text>
      <Text style={[goStyles.value, { color, fontSize: large ? 22 : 16 }]}>{value}</Text>
    </View>
  );
}

const goStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  label: {
    color: 'rgba(170,192,220,0.7)',
    fontFamily: 'Courier New',
    fontSize: 10,
    letterSpacing: 2,
  },
  value: {
    fontFamily: 'Courier New',
    fontWeight: 'bold',
    flexShrink:1,
    textAlign:'right',
    marginLeft:10,
    letterSpacing: 1,
    textShadowRadius: 6,
    textShadowOffset: { width: 0, height: 0 },
  },
});

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(4,7,14,0.93)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 350,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf:'center',
    padding:12,
    alignItems: 'center',
  },
  title: {
    color: '#FF4F62',
    fontFamily: 'Courier New',
    fontSize: 26,
    fontWeight: 'bold',
    letterSpacing: 4,
    textShadowColor: '#FF4F62',
    textShadowRadius: 16,
    textShadowOffset: { width: 0, height: 0 },
    marginBottom: 6,
  },
  subtitle: {
    color: 'rgba(255,133,145,0.52)',
    fontFamily: 'Courier New',
    fontSize: 9,
    letterSpacing: 5,
    marginBottom: 6,
  },
  divider: {
    width: '100%',
    height: 1,
    backgroundColor: 'rgba(103,243,255,0.2)',
    marginVertical: 6,
  },
  statsBlock: {
    width: '100%',
  },
  restartBtn: {
    marginTop: 8,
    borderWidth: 1.5,
    borderColor: '#67F3FF',
    borderRadius: 4,
    paddingHorizontal: 40,
    paddingVertical: 14,
    backgroundColor: 'rgba(103,243,255,0.09)',
    position: 'relative',
    overflow: 'hidden',
  },
  restartText: {
    color: '#67F3FF',
    fontFamily: 'Courier New',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 4,
  },
  restartGlow: {
    position: 'absolute',
    top: 0, left: '25%', right: '25%', height: 1,
    backgroundColor: '#67F3FF',
    opacity: 0.6,
  },
  scanlines: {
    position: 'absolute',
    top: 0, left: 0, right: 0, bottom: 0,
    opacity: 0.02,
  },
});
