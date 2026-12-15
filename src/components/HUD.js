// src/components/HUD.js

import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, useWindowDimensions } from 'react-native';
import { COLORS } from '../utils/constants';
import { AbilityButton } from './AbilityButton';

export function HUD({
  playerHp,
  playerMaxHp,
  playerShield = 0,
  playerMaxShield = 50,
  playerOvershield = 0,
  playerMaxOvershield = 50,
  score,
  totalDamage,
  combo,
  abilities,
  onDash,
  onBooster,
  onPulse,
  onDrone,
  onQuantum,
  onPhase,
  giganautUltimateMode = false,
  showBooster = false,
  boosterActive = false,
  boosterCooldownPct = 1,
  gameTime,
  currentWave,
  maxWaves,
  waveRemaining,
  onPause,
}) {
  const { width, height } = useWindowDimensions();
  const shortSide = Math.min(width, height);
  const buttonSize = Math.max(44, Math.min(64, Math.round(shortSide * 0.14)));
  const hpPct = playerMaxHp > 0 ? Math.max(0, Math.min(1, playerHp / playerMaxHp)) : 0;
  const hpColor   = hpPct > 0.5 ? COLORS.healthBar : hpPct > 0.25 ? '#FFB02E' : COLORS.healthLow;
  const shieldPct = playerMaxShield > 0 ? Math.max(0, Math.min(1, playerShield / playerMaxShield)) : 0;
  const overshieldPct = playerMaxOvershield > 0 ? Math.max(0, Math.min(1, playerOvershield / playerMaxOvershield)) : 0;

  const dashCdPct = abilities.dash.cooldownRemaining / abilities.dash.maxCooldown;
  const pulseCdPct = abilities.pulse.cooldownRemaining / abilities.pulse.maxCooldown;
  const overshieldMode = giganautUltimateMode;
  const pulseIcon = overshieldMode ? 'O' : 'P';
  const pulseLabel = overshieldMode ? 'OVERSHLD' : 'PULSE';
  const pulseCooldownPct = overshieldMode ? 0 : pulseCdPct;
  const pulseActive = overshieldMode ? !!abilities.pulse.overshieldActive : abilities.pulse.active;
  const pulseColor = overshieldMode ? '#8BDFFF' : '#FF7A2E';
  const droneCdPct = abilities.drone.cooldownRemaining / abilities.drone.maxCooldown;
  const quantumCdPct = abilities.quantum
    ? abilities.quantum.cooldownRemaining / abilities.quantum.maxCooldown
    : 1;
  const phaseCdPct = abilities.phase
    ? abilities.phase.cooldownRemaining / abilities.phase.maxCooldown
    : 1;
  const ultimateCdPct = abilities.ultimate
    ? abilities.ultimate.cooldownRemaining / abilities.ultimate.maxCooldown
    : 1;
  const leapMode = !!abilities?.dash?.timeLeapUnlocked && !showBooster && !giganautUltimateMode;
  const dashIcon = showBooster ? 'B' : (giganautUltimateMode ? 'U' : (leapMode ? 'T' : 'D'));
  const dashLabel = showBooster ? 'BOOST' : (giganautUltimateMode ? 'ULT' : (leapMode ? `LEAP ${abilities?.dash?.timeLeapJumpsLeft || 0}` : 'DASH'));
  const dashCooldownPct = showBooster ? boosterCooldownPct : (giganautUltimateMode ? ultimateCdPct : dashCdPct);
  const dashActiveState = showBooster ? boosterActive : (giganautUltimateMode ? !!abilities.ultimate?.active : abilities.dash.active);
  const dashColor = showBooster ? '#7FD9FF' : (giganautUltimateMode ? '#8BDFFF' : '#30FFB5');

  const minutes = Math.floor(gameTime / 60);
  const seconds = Math.floor(gameTime % 60);
  const mult = 1 + Math.floor(combo / 5);

  return (
    <>
      <View style={styles.topBar} pointerEvents="box-none">
        <View style={styles.hpSection} pointerEvents="none">
          {/* Hull HP row */}
          <View style={styles.barRow}>
            <Text style={styles.hpLabel}>HULL</Text>
            <View style={styles.hpTrack}>
              <View style={[styles.hpFill, { width: `${hpPct * 100}%`, backgroundColor: hpColor }]} />
              {[25, 50, 75].map((pct) => (
                <View key={pct} style={[styles.hpSeg, { left: `${pct}%` }]} />
              ))}
            </View>
            <Text style={[styles.hpNum, { color: hpColor }]}>{Math.ceil(playerHp)}</Text>
          </View>
          {/* Shield row */}
          <View style={styles.barRow}>
            <Text style={styles.shieldLabel}>SHLD</Text>
            <View style={styles.shieldTrack}>
              <View style={[styles.shieldFill, { width: `${shieldPct * 100}%` }]} />
            </View>
            <Text style={styles.shieldNum}>{Math.ceil(playerShield)}</Text>
          </View>
          {playerOvershield > 0 && <View style={styles.barRow}>
            <Text style={[styles.shieldLabel, {color:'#FFA66E'}]}>OVER</Text>
            <View style={styles.shieldTrack}><View style={[styles.overshieldFill, {width: `${overshieldPct * 100}%`}]} /></View>
            <Text style={[styles.shieldNum, {color:'#FFA66E'}]}>{Math.ceil(playerOvershield)}</Text>
          </View>}
        </View>
        <View style={styles.waveStrip} pointerEvents="none">
          <Text style={styles.waveText}>WAVE {currentWave}/{maxWaves}</Text>
          <Text style={styles.waveRemainingText}>{waveRemaining} LEFT</Text>
        </View>
        <View style={styles.scoreSection} pointerEvents="none">
          <Text style={styles.scoreNum}>{score.toLocaleString()}</Text>
          <Text style={styles.scoreLabel}>SCORE</Text>
          <Text style={styles.damageLabel}>DMG {Math.round(totalDamage || 0).toLocaleString()}</Text>
        </View>

        <View style={styles.timerSection} pointerEvents="none">
          <Text style={styles.timerText}>
            {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
          </Text>
          <Text style={styles.timerLabel}>TIME</Text>
        </View>
        {onPause && <TouchableOpacity onPress={onPause} accessibilityLabel="Pause mission" style={styles.pauseBtn}><Text style={styles.pauseText}>Ⅱ</Text></TouchableOpacity>}
      </View>

      {combo >= 2 && (
        <View style={styles.comboContainer} pointerEvents="none">
          <Text style={[styles.comboNum, { fontSize: Math.min(23, 15 + combo * 0.3) }]}>{combo}x</Text>
          <Text style={styles.comboLabel}>COMBO</Text>
          {mult > 1 && <Text style={styles.multLabel}>x{mult} SCORE</Text>}
        </View>
      )}

      <View style={[styles.abilityRow, {width: buttonSize * 3 + 24}]} pointerEvents="box-none">
        <View style={styles.abilityItem}>
          <AbilityButton
            icon={dashIcon}
            label={dashLabel}
            cooldownPct={dashCooldownPct}
            active={dashActiveState}
            onPress={showBooster ? onBooster : onDash}
            color={dashColor}
            size={buttonSize}
          />
        </View>

        <View style={styles.abilityItem}>
          <AbilityButton
            icon={pulseIcon}
            label={pulseLabel}
            cooldownPct={pulseCooldownPct}
            active={pulseActive}
            onPress={onPulse}
            color={pulseColor}
            size={buttonSize}
          />
        </View>

        <View style={styles.abilityItem}>
          <AbilityButton
            icon="O"
            label="ORBIT"
            cooldownPct={droneCdPct}
            active={abilities.drone.active}
            onPress={onDrone}
            color="#B46CFF"
            size={buttonSize}
          />
        </View>

        {abilities.quantum?.unlocked && (
          <View style={styles.abilityItem}>
            <AbilityButton
              icon="Q"
              label="Q-SLASH"
              cooldownPct={quantumCdPct}
              active={abilities.quantum.active}
              onPress={onQuantum}
              color="#4AA8FF"
              size={buttonSize}
            />
          </View>
        )}

        <View style={styles.abilityItem}>
          <AbilityButton
            icon="F"
            label="PHASE"
            cooldownPct={phaseCdPct}
            active={abilities.phase?.active}
            onPress={onPhase}
            color="#7FD9FF"
            size={buttonSize}
          />
        </View>
      </View>

      {hpPct < 0.25 && <View style={styles.dangerBorder} pointerEvents="none" />}
    </>
  );
}

const styles = StyleSheet.create({
  topBar: {
    position: 'absolute',
    top: 8,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    zIndex: 240,
  },

  hpSection: {
    flex: 1,
    flexDirection: 'column',
    gap: 3,
  },
  barRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  hpLabel: {
    color: 'rgba(120,246,190,0.82)',
    fontSize: 10,
    fontFamily: 'Courier New',
    letterSpacing: 1,
    width: 34,
  },
  shieldLabel: {
    color: 'rgba(82,216,255,0.82)',
    fontSize: 10,
    fontFamily: 'Courier New',
    letterSpacing: 1,
    width: 28,
  },
  shieldTrack: {
    flex: 1,
    height: 7,
    backgroundColor: 'rgba(8,24,36,0.78)',
    borderRadius: 4,
    borderWidth: 0.5,
    borderColor: 'rgba(82,216,255,0.35)',
    overflow: 'hidden',
  },
  shieldFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#52D8FF',
    shadowColor: '#52D8FF',
    shadowRadius: 4,
    shadowOpacity: 0.8,
  },
  overshieldFill: {
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    borderRadius: 4,
    backgroundColor: 'rgba(255,126,84,0.78)',
    shadowColor: '#FF8E62',
    shadowRadius: 5,
    shadowOpacity: 0.85,
  },
  shieldNum: {
    fontFamily: 'Courier New',
    fontSize: 10,
    fontWeight: 'bold',
    color: '#52D8FF',
    width: 34,
    textAlign: 'right',
  },
  hpTrack: {
    flex: 1,
    height: 10,
    backgroundColor: 'rgba(8,20,18,0.78)',
    borderRadius: 5,
    borderWidth: 0.5,
    borderColor: 'rgba(120,246,190,0.35)',
    overflow: 'hidden',
    position: 'relative',
  },
  hpFill: {
    height: '100%',
    borderRadius: 5,
    shadowColor: COLORS.healthBar,
    shadowRadius: 4,
    shadowOpacity: 0.8,
  },
  hpSeg: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  hpNum: {
    fontFamily: 'Courier New',
    fontSize: 10,
    fontWeight: 'bold',
    width: 28,
    textAlign: 'right',
  },

  scoreSection: {
    alignItems: 'center',
    minWidth: 70,
    maxWidth: 120,
  },
  scoreNum: {
    color: COLORS.scoreColor,
    fontFamily: 'Courier New',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
    textShadowColor: COLORS.scoreColor,
    textShadowRadius: 8,
    textShadowOffset: { width: 0, height: 0 },
  },
  scoreLabel: {
    color: 'rgba(127,242,255,0.6)',
    fontFamily: 'Courier New',
    fontSize: 10,
    letterSpacing: 2,
  },
  damageLabel: {
    marginTop: 2,
    color: 'rgba(255,190,136,0.78)',
    fontFamily: 'Courier New',
    fontSize: 10,
    letterSpacing: 1,
  },

  timerSection: {
    alignItems: 'flex-end',
    width: 48,
  },
  timerText: {
    color: 'rgba(186,201,228,0.88)',
    fontFamily: 'Courier New',
    fontSize: 12,
    fontWeight: 'bold',
  },
  timerLabel: {
    color: 'rgba(186,201,228,0.45)',
    fontFamily: 'Courier New',
    fontSize: 7,
    letterSpacing: 1,
  },

  waveStrip: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  waveText: {
    color: '#67F3FF',
    fontFamily: 'Courier New',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 1.8,
  },
  waveRemainingText: {
    marginTop: 2,
    color: 'rgba(190,211,236,0.72)',
    fontFamily: 'Courier New',
    fontSize: 10,
    letterSpacing: 1.2,
  },

  comboContainer: { position: 'absolute', top: 104, left: 0, right: 0, alignItems: 'center' },
  comboNum: {
    color: COLORS.comboColor,
    fontFamily: 'Courier New',
    fontWeight: 'bold',
    textShadowColor: COLORS.comboColor,
    textShadowRadius: 12,
    textShadowOffset: { width: 0, height: 0 },
  },
  comboLabel: {
    color: 'rgba(255,193,58,0.72)',
    fontFamily: 'Courier New',
    fontSize: 9,
    letterSpacing: 3,
  },
  multLabel: {
    color: '#FF6A7A',
    fontFamily: 'Courier New',
    fontSize: 11,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginTop: 2,
  },

  abilityRow: { position: 'absolute', bottom: 10, right: 12, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 8, alignItems: 'center', zIndex: 245 },
  pauseBtn: {width:44,height:44,borderWidth:1,borderColor:'#67F3FF',borderRadius:6,alignItems:'center',justifyContent:'center',backgroundColor:'#102438'},
  pauseText: {color:'#C8F6FF',fontSize:20,fontWeight:'bold'},
  abilityItem: {
    alignItems: 'center',
  },

  dangerBorder: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderWidth: 3,
    borderColor: 'rgba(255,79,98,0.42)',
    pointerEvents: 'none',
  },
});
