import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  Image,
  Text,
  PanResponder,
  Animated,
  GestureResponderEvent,
} from 'react-native';
import {
  PreviewBackgroundSettings,
  PreviewLayer,
  PreviewPerformanceMode,
} from '../../types/preview';

interface PreviewCanvasProps {
  layers: PreviewLayer[];
  background: PreviewBackgroundSettings;
  selectedLayerId?: string;
  aspectRatio: number;
  performanceMode: PreviewPerformanceMode;
  onSelectLayer: (layerId: string) => void;
  onUpdateTransform: (
    layerId: string,
    transform: {
      x: number;
      y: number;
      scale: number;
    },
  ) => void;
  onRequestEditText: (layer: PreviewLayer & { type: 'text' }) => void;
}

interface LayerGestureRefs {
  baseX: number;
  baseY: number;
  baseScale: number;
  initialPinchDistance?: number;
  longPressTimer?: ReturnType<typeof setTimeout>;
  lastTapTimestamp?: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

const computeDistance = (event: GestureResponderEvent) => {
  const touches = event.nativeEvent.touches;
  if (!touches || touches.length < 2) {
    return undefined;
  }
  const [touchA, touchB] = touches;
  const dx = touchA.locationX - touchB.locationX;
  const dy = touchA.locationY - touchB.locationY;
  return Math.sqrt(dx * dx + dy * dy);
};

const CanvasLayer: React.FC<{
  layer: PreviewLayer;
  isSelected: boolean;
  performanceMode: PreviewPerformanceMode;
  onSelectLayer: (layerId: string) => void;
  onUpdateTransform: (layerId: string, transform: { x: number; y: number; scale: number }) => void;
  onRequestEditText: (layer: PreviewLayer & { type: 'text' }) => void;
}> = ({ layer, isSelected, performanceMode, onSelectLayer, onUpdateTransform, onRequestEditText }) => {
  const translateX = useRef(new Animated.Value(layer.transform.x)).current;
  const translateY = useRef(new Animated.Value(layer.transform.y)).current;
  const scale = useRef(new Animated.Value(layer.transform.scale)).current;
  const gestureRefs = useRef<LayerGestureRefs>({
    baseX: layer.transform.x,
    baseY: layer.transform.y,
    baseScale: layer.transform.scale,
  });

  useEffect(() => {
    translateX.setValue(layer.transform.x);
    translateY.setValue(layer.transform.y);
    scale.setValue(layer.transform.scale);
    gestureRefs.current.baseX = layer.transform.x;
    gestureRefs.current.baseY = layer.transform.y;
    gestureRefs.current.baseScale = layer.transform.scale;
  }, [layer.transform, scale, translateX, translateY]);

  const handleTap = useCallback(() => {
    const now = Date.now();
    const lastTap = gestureRefs.current.lastTapTimestamp ?? 0;
    gestureRefs.current.lastTapTimestamp = now;

    if (now - lastTap < 280 && layer.type === 'text') {
      onRequestEditText(layer);
    } else {
      onSelectLayer(layer.id);
    }
  }, [layer, onRequestEditText, onSelectLayer]);

  const commitTransform = useCallback(() => {
    onUpdateTransform(layer.id, {
      x: gestureRefs.current.baseX,
      y: gestureRefs.current.baseY,
      scale: gestureRefs.current.baseScale,
    });
  }, [layer.id, onUpdateTransform]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => !layer.locked,
        onPanResponderGrant: event => {
          gestureRefs.current.initialPinchDistance = computeDistance(event);
          gestureRefs.current.longPressTimer = setTimeout(() => {
            onSelectLayer(layer.id);
          }, 250);
        },
        onPanResponderMove: (event, gestureState) => {
          if (layer.locked) {
            return;
          }

          const touches = event.nativeEvent.touches;
          if (touches && touches.length >= 2) {
            const distance = computeDistance(event);
            if (!distance || !gestureRefs.current.initialPinchDistance) {
              return;
            }
            const scaleRatio = distance / gestureRefs.current.initialPinchDistance;
            const nextScale = clamp(
              gestureRefs.current.baseScale * scaleRatio,
              0.35,
              performanceMode === 'lite' ? 2 : 4,
            );
            scale.setValue(nextScale);
            gestureRefs.current.baseScale = nextScale;
            return;
          }

          translateX.setValue(gestureRefs.current.baseX + gestureState.dx);
          translateY.setValue(gestureRefs.current.baseY + gestureState.dy);
        },
        onPanResponderRelease: (_event, gestureState) => {
          if (gestureRefs.current.longPressTimer) {
            clearTimeout(gestureRefs.current.longPressTimer);
            gestureRefs.current.longPressTimer = undefined;
          }

          if (layer.locked) {
            handleTap();
            return;
          }

          gestureRefs.current.baseX += gestureState.dx;
          gestureRefs.current.baseY += gestureState.dy;

          const isTap =
            Math.abs(gestureState.dx) < 6 &&
            Math.abs(gestureState.dy) < 6 &&
            (gestureState.numberActiveTouches ?? 0) <= 1;

          if (isTap) {
            handleTap();
          } else {
            commitTransform();
          }
        },
        onPanResponderTerminationRequest: () => false,
        onPanResponderTerminate: (_event, gestureState) => {
          if (gestureRefs.current.longPressTimer) {
            clearTimeout(gestureRefs.current.longPressTimer);
            gestureRefs.current.longPressTimer = undefined;
          }
          if (layer.locked) {
            return;
          }
          gestureRefs.current.baseX += gestureState.dx;
          gestureRefs.current.baseY += gestureState.dy;
          commitTransform();
        },
      }),
    [commitTransform, handleTap, layer.id, layer.locked, onSelectLayer, scale, translateX, translateY, performanceMode],
  );

  if (layer.hidden) {
    return null;
  }

  const wrapperStyles = [
    styles.layerWrapper,
    isSelected ? styles.layerSelected : undefined,
    { zIndex: layer.zIndex },
  ];

  const baseWidth = layer.type === 'image' ? 160 : 200;
  const baseHeight = layer.type === 'image' ? 160 : 80;
  const transformStyles = {
    transform: [
      { translateX: -baseWidth / 2 },
      { translateY: -baseHeight / 2 },
      { translateX },
      { translateY },
      { scale },
    ],
  };

  return (
    <Animated.View
      {...panResponder.panHandlers}
      style={[wrapperStyles, transformStyles]}
    >
      {layer.type === 'image' ? (
        layer.uri ? (
          <Image source={{ uri: layer.uri }} style={styles.imageLayer} resizeMode="contain" />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.imagePlaceholderText}>{layer.name}</Text>
          </View>
        )
      ) : (
        <View style={styles.textLayerContainer}>
          <Text
            style={[
              styles.textLayer,
              {
                color: layer.style.color,
                fontSize: layer.style.fontSize,
                textAlign: layer.style.align,
                fontWeight: layer.style.fontWeight,
              },
            ]}
          >
            {layer.text || '双击编辑文本'}
          </Text>
        </View>
      )}
      {layer.locked ? <View style={styles.lockBadge}><Text style={styles.lockBadgeText}>锁定</Text></View> : null}
    </Animated.View>
  );
};

const PreviewCanvas: React.FC<PreviewCanvasProps> = ({
  layers,
  background,
  selectedLayerId,
  aspectRatio,
  performanceMode,
  onSelectLayer,
  onUpdateTransform,
  onRequestEditText,
}) => {
  const backgroundDynamicStyle = useMemo(
    () => ({
      backgroundColor:
        background.mode === 'solid' ? background.color : 'transparent',
    }),
    [background.color, background.mode],
  );

  return (
    <View style={styles.canvasWrapper}>
      <View style={[styles.canvasSurface, { aspectRatio }]}>
        <View
          style={[
            styles.canvasBackground,
            backgroundDynamicStyle,
          ]}
        >
          {background.mode === 'image' && background.imageUri ? (
            <Image
              source={{ uri: background.imageUri }}
              style={[
                styles.backgroundImage,
                {
                  opacity: background.opacity,
                },
              ]}
              resizeMode={background.fitMode === 'cover' ? 'cover' : 'contain'}
            />
          ) : null}
        </View>

        {layers.map(layer => (
          <CanvasLayer
            key={layer.id}
            layer={layer}
            isSelected={selectedLayerId === layer.id}
            performanceMode={performanceMode}
            onSelectLayer={onSelectLayer}
            onUpdateTransform={onUpdateTransform}
            onRequestEditText={onRequestEditText}
          />
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  canvasWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  canvasSurface: {
    width: '94%',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F4F4F8',
    position: 'relative',
  },
  canvasBackground: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  layerWrapper: {
    position: 'absolute',
    left: '50%',
    top: '50%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  layerSelected: {
    borderWidth: 1.5,
    borderColor: '#6552FF',
  },
  imageLayer: {
    width: 160,
    height: 160,
  },
  imagePlaceholder: {
    width: 160,
    height: 160,
    backgroundColor: '#E4E4ED',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  imagePlaceholderText: {
    fontSize: 12,
    color: '#6D6D7F',
    textAlign: 'center',
  },
  textLayerContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderRadius: 12,
    maxWidth: 240,
  },
  textLayer: {
    fontSize: 24,
    color: '#222',
  },
  lockBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  lockBadgeText: {
    color: '#fff',
    fontSize: 10,
  },
});

export default PreviewCanvas;
