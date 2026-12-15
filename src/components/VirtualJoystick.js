// src/components/VirtualJoystick.js

import React, { useEffect, useRef, useState } from 'react';
import { View, StyleSheet, useWindowDimensions, Platform } from 'react-native';

const JOYSTICK_RADIUS = 56;
const KNOB_RADIUS = 24;

export function VirtualJoystick({ onMove, style }) {
  const { width, height } = useWindowDimensions();
  const radius = Math.max(38, Math.min(56, Math.round(Math.min(width,height) * 0.12)));
  const scale = radius / JOYSTICK_RADIUS;
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const baseRef = useRef(null);
  const activeTouchId = useRef(null);
  const nativeOrigin = useRef({x:0,y:0});
  const latest = useRef({radius,onMove,width,height});
  latest.current = {radius,onMove,width,height};

  const updateFromLocalPoint = (x,y) => {
    const {radius:r,onMove:move} = latest.current;
    const dx=x-r, dy=y-r;
    const len=Math.hypot(dx,dy);
    const factor=len>r?r/len:1;
    const px=dx*factor, py=dy*factor;
    setKnobPos({x:px,y:py});
    move({dx:px/r,dy:py/r});
  };
  const resetStick = () => {
    activeTouchId.current=null;
    setKnobPos({x:0,y:0});
    latest.current.onMove({dx:0,dy:0});
  };

  // On web, capture only the joystick's pointer, never the global RN responder.
  // Other fingers retain independent pointer events on the HUD.
  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const node=baseRef.current;
    if (!node?.addEventListener) return undefined;
    const previousTouchAction=node.style.touchAction;
    node.style.touchAction='none';
    const localPoint=e=>{
      const rect=node.getBoundingClientRect();
      const {radius:r,width:w,height:h}=latest.current;
      const rotated=h>w && w<=820;
      return rotated
        ? {x:(e.clientY-rect.top)*2*r/Math.max(1,rect.height),y:(rect.right-e.clientX)*2*r/Math.max(1,rect.width)}
        : {x:(e.clientX-rect.left)*2*r/Math.max(1,rect.width),y:(e.clientY-rect.top)*2*r/Math.max(1,rect.height)};
    };
    const down=e=>{
      if(activeTouchId.current!==null || (e.pointerType==='mouse'&&e.button!==0))return;
      e.preventDefault();
      activeTouchId.current=e.pointerId;
      try{node.setPointerCapture(e.pointerId);}catch(_){}
      const p=localPoint(e);updateFromLocalPoint(p.x,p.y);
    };
    const move=e=>{
      if(e.pointerId!==activeTouchId.current)return;
      e.preventDefault();
      const p=localPoint(e);updateFromLocalPoint(p.x,p.y);
    };
    const end=e=>{
      if(e.pointerId!==activeTouchId.current)return;
      resetStick();
      try{if(node.hasPointerCapture(e.pointerId))node.releasePointerCapture(e.pointerId);}catch(_){}
    };
    const blur=()=>{
      const id=activeTouchId.current;
      if(id===null)return;
      resetStick();
      try{if(node.hasPointerCapture(id))node.releasePointerCapture(id);}catch(_){}
    };
    node.addEventListener('pointerdown',down,{passive:false});
    window.addEventListener('pointermove',move,{passive:false});
    window.addEventListener('pointerup',end);
    window.addEventListener('pointercancel',end);
    node.addEventListener('lostpointercapture',end);
    window.addEventListener('blur',blur);
    return ()=>{
      node.removeEventListener('pointerdown',down);
      window.removeEventListener('pointermove',move);
      window.removeEventListener('pointerup',end);
      window.removeEventListener('pointercancel',end);
      node.removeEventListener('lostpointercapture',end);
      window.removeEventListener('blur',blur);
      node.style.touchAction=previousTouchAction;
      activeTouchId.current=null;
      latest.current.onMove({dx:0,dy:0});
    };
  },[]);
  useEffect(()=>()=>{if(Platform.OS!=='web')latest.current.onMove({dx:0,dy:0});},[]);

  const onNativeStart = e=>{
    if(activeTouchId.current!==null)return;
    const n=e.nativeEvent;
    const t=n.changedTouches?.[0]||n;
    if(t.identifier==null)return;
    activeTouchId.current=t.identifier;
    const x=t.locationX??n.locationX??radius,y=t.locationY??n.locationY??radius;
    nativeOrigin.current={x:(t.pageX??x)-x,y:(t.pageY??y)-y};
    updateFromLocalPoint(x,y);
  };
  const onNativeMove = e=>{
    const t=Array.from(e.nativeEvent.touches||[]).find(t=>t.identifier===activeTouchId.current);
    if(!t)return;
    updateFromLocalPoint(t.pageX-nativeOrigin.current.x,t.pageY-nativeOrigin.current.y);
  };
  const onNativeEnd = e=>{
    if(activeTouchId.current===null)return;
    const changed=Array.from(e.nativeEvent.changedTouches||[]);
    if(changed.some(t=>t.identifier===activeTouchId.current) ||
      !Array.from(e.nativeEvent.touches||[]).some(t=>t.identifier===activeTouchId.current))resetStick();
  };

  return (
    <View style={[styles.joystickArea, {width: radius*2+12,height: radius*2+12}, style]} pointerEvents="box-none">
      <View
        style={[styles.base,{width:radius*2,height:radius*2,borderRadius:radius}]}
        ref={baseRef}
        collapsable={false}
        {...(Platform.OS==='web'?{}:{
          onTouchStart:onNativeStart,
          onTouchMove:onNativeMove,
          onTouchEnd:onNativeEnd,
          onTouchCancel:onNativeEnd,
        })}
      >
        <View pointerEvents="none" style={[styles.baseRing,{width:radius*1.3,height:radius*1.3,borderRadius:radius*.65}]} />
        <View pointerEvents="none" style={[styles.crossH,{width:radius*1.6}]} />
        <View pointerEvents="none" style={[styles.crossV,{height:radius*1.6}]} />

        <View
          pointerEvents="none"
          style={[
            styles.baseDot,
            {width:KNOB_RADIUS*2*scale,height:KNOB_RADIUS*2*scale,borderRadius:KNOB_RADIUS*scale},
            {
              transform: [{ translateX: knobPos.x }, { translateY: knobPos.y }],
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  joystickArea: {
    width: 160,
    height: 160,
    justifyContent: 'center',
    alignItems: 'center',
  },
  base: {
    width: JOYSTICK_RADIUS * 2,
    height: JOYSTICK_RADIUS * 2,
    borderRadius: JOYSTICK_RADIUS,
    backgroundColor: 'rgba(103,243,255,0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(103,243,255,0.36)',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  baseRing: {
    position: 'absolute',
    width: JOYSTICK_RADIUS * 1.3,
    height: JOYSTICK_RADIUS * 1.3,
    borderRadius: JOYSTICK_RADIUS * 0.65,
    borderWidth: 0.5,
    borderColor: 'rgba(103,243,255,0.22)',
  },
  baseDot: {
    width: KNOB_RADIUS * 2,
    height: KNOB_RADIUS * 2,
    borderRadius: KNOB_RADIUS,
    backgroundColor: 'rgba(103,243,255,0.2)',
    borderWidth: 1,
    borderColor: 'rgba(103,243,255,0.58)',
  },
  crossH: {
    position: 'absolute',
    width: JOYSTICK_RADIUS * 1.6,
    height: 0.5,
    backgroundColor: 'rgba(103,243,255,0.16)',
  },
  crossV: {
    position: 'absolute',
    width: 0.5,
    height: JOYSTICK_RADIUS * 1.6,
    backgroundColor: 'rgba(103,243,255,0.16)',
  },
});
