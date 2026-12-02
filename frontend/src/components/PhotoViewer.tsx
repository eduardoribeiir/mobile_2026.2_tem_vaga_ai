import React, { useRef, useState } from 'react';
import { Animated, Modal, PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';
import type { NativeTouchEvent } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { clampScale, constrainZoom, zoomAround } from '../utils/zoomGeometry';
import type { Point, Size, ZoomState } from '../utils/zoomGeometry';

type Snapshot = {
  count: number;
  start: ZoomState;
  point: Point;
  distance: number;
};

function point(touch: NativeTouchEvent): Point {
  return { x: touch.pageX, y: touch.pageY };
}

function midpoint(a: Point, b: Point): Point {
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
}

export default function PhotoViewer({ uri, onClose }: { uri: string; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const viewRef = useRef<View>(null);
  const viewport = useRef<Size>({ width: 0, height: 0 });
  const origin = useRef<Point>({ x: 0, y: 0 });
  const image = useRef<Size>({ width: 0, height: 0 });
  const current = useRef<ZoomState>({ scale: 1, x: 0, y: 0 });
  const gesture = useRef<Snapshot | null>(null);
  const scale = useRef(new Animated.Value(1)).current;
  const x = useRef(new Animated.Value(0)).current;
  const y = useRef(new Animated.Value(0)).current;
  const [imageError, setImageError] = useState(false);

  const update = (value: ZoomState) => {
    const adjusted = constrainZoom(value, viewport.current, image.current);
    current.current = adjusted;
    scale.setValue(adjusted.scale);
    x.setValue(adjusted.x);
    y.setValue(adjusted.y);
  };

  const centerPoint = (value: Point): Point => ({
    x: value.x - origin.current.x - viewport.current.width / 2,
    y: value.y - origin.current.y - viewport.current.height / 2,
  });

  const snapshot = (touches: NativeTouchEvent[]): Snapshot | null => {
    if (!touches.length) return null;
    const a = point(touches[0]);
    if (touches.length === 1) return { count: 1, start: { ...current.current }, point: a, distance: 0 };
    const b = point(touches[1]);
    return {
      count: 2,
      start: { ...current.current },
      point: centerPoint(midpoint(a, b)),
      distance: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)),
    };
  };

  const responder = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => { gesture.current = snapshot(event.nativeEvent.touches); },
    onPanResponderStart: (event) => { gesture.current = snapshot(event.nativeEvent.touches); },
    onPanResponderMove: (event) => {
      const touches = event.nativeEvent.touches;
      const count = Math.min(touches.length, 2);
      if (!count) return;
      const start = gesture.current;
      if (!start || start.count !== count) {
        gesture.current = snapshot(touches);
        return;
      }
      const a = point(touches[0]);
      if (count === 1) {
        update({ ...start.start, x: start.start.x + a.x - start.point.x, y: start.start.y + a.y - start.point.y });
      } else {
        const b = point(touches[1]);
        const nextScale = clampScale(start.start.scale * Math.hypot(a.x - b.x, a.y - b.y) / start.distance);
        update(zoomAround(start.start, nextScale, start.point, centerPoint(midpoint(a, b))));
      }
    },
    onPanResponderEnd: (event) => { gesture.current = snapshot(event.nativeEvent.touches); },
    onPanResponderTerminate: () => { gesture.current = null; },
    onPanResponderTerminationRequest: () => false,
  })).current;

  const changeScale = (factor: number) => {
    const nextScale = clampScale(current.current.scale * factor);
    update(zoomAround(current.current, nextScale, { x: 0, y: 0 }, { x: 0, y: 0 }));
  };

  return (
    <Modal visible animationType="fade" onRequestClose={onClose}>
      <View style={s.root}>
        <View
          ref={viewRef}
          style={s.imageArea}
          onLayout={(event) => {
            viewport.current = { width: event.nativeEvent.layout.width, height: event.nativeEvent.layout.height };
            viewRef.current?.measureInWindow((left, top) => { origin.current = { x: left, y: top }; });
            update(current.current);
          }}
          {...responder.panHandlers}
        >
          <Animated.Image
            source={{ uri }}
            resizeMode="contain"
            style={[s.image, { transform: [{ translateX: x }, { translateY: y }, { scale }] }]}
            onLoad={(event) => {
              image.current = { width: event.nativeEvent.source.width, height: event.nativeEvent.source.height };
              update(current.current);
            }}
            onError={() => setImageError(true)}
          />
          {imageError ? <Text style={s.error}>Não foi possível carregar esta foto.</Text> : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Fechar foto" onPress={onClose} style={[s.close, { top: insets.top + 10 }]}>
          <Ionicons name="close" size={28} color="#fff" />
        </Pressable>
        <View style={[s.controls, { bottom: insets.bottom + 16 }]}>
          <Pressable accessibilityRole="button" accessibilityLabel="Reduzir foto" onPress={() => changeScale(1 / 1.5)} style={s.control}>
            <Ionicons name="remove" size={24} color="#fff" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Ampliar foto" onPress={() => changeScale(1.5)} style={s.control}>
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  imageArea: { flex: 1, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  image: { width: '100%', height: '100%' },
  error: { position: 'absolute', color: '#fff', textAlign: 'center', padding: 20 },
  close: { position: 'absolute', right: 16, padding: 10, borderRadius: 28, backgroundColor: 'rgba(0,0,0,0.65)' },
  controls: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 16 },
  control: { padding: 12, borderRadius: 28, backgroundColor: 'rgba(80,80,80,0.85)' },
});
