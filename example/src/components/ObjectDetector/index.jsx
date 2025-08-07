


import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import {
  DetectedObject,
  detectObjects,
  FrameProcessorConfig,
} from 'vision-camera-realtime-object-detection';
import {
  Camera,
  CameraDevice,
  useFrameProcessor,
} from 'react-native-vision-camera';
import { runOnJS } from 'react-native-reanimated';


const ObjectDetector= ({ device }) => {
  const [objects, setObjects] = useState([]);
  const [omoCount, setOmoCount] = useState(0);
  const windowDimensions = useWindowDimensions();

  const frameProcessorConfig= {
    modelFile: 'train_model.tflite', // chạy npx react-native-asset , ròi check android/app/src/main/assets/ coi link model chưa
    scoreThreshold: 0.4,
    maxResults: 5,
    numThreads: 4,
  };

  const handleDetections = (detected) => {
    console.log('[ RAW  OBJECTS]', JSON.stringify(detected, null, 2));

    const mappedObjects = detected?.map((obj) => ({
      ...obj,
      top: obj.top * windowDimensions.height,
      left: obj.left * windowDimensions.width,
      width: obj.width * windowDimensions.width,
      height: obj.height * windowDimensions.height,
    }));

    setObjects(mappedObjects);
    const omoObjects = mappedObjects?.filter((o) =>
      o.labels?.some((l) => l.label?.toLowerCase().includes('omo'))
    ) || [];

   
    setOmoCount(omoObjects.length);
  };

  const frameProcessor = useFrameProcessor((frame) => {
    'worklet';
    const detectedObjects = detectObjects(frame, frameProcessorConfig);
    
    runOnJS(handleDetections)(detectedObjects);
  }, []);

  return (
    <View style={StyleSheet.absoluteFill}>
      <Camera
        frameProcessorFps={5}
        frameProcessor={frameProcessor}
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
      />

      {/* OMO Count hiển thị góc trên */}
      <Text style={styles.countLabel}>
         {omoCount} bịch OMO
      </Text>

      {/* Hiển thị khung cho từng object */}
      {objects?.map(({ top, left, width, height, labels }, index) => (
        <View
          key={`detected-${index}`}
          style={[styles.detectionFrame, { top, left, width, height }]}
        >
          <Text style={styles.detectionFrameLabel}>
            {labels
              ?.map((label) => `${label.label} (${(label.confidence * 100).toFixed(1)}%)`)
              .join(', ')}
          </Text>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  detectionFrame: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: '#00ff00',
    zIndex: 10,
  },
  detectionFrameLabel: {
    backgroundColor: 'rgba(0, 255, 0, 0.4)',
    padding: 2,
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000',
  },
  countLabel: {
    position: 'absolute',
    top: 40,
    left: 20,
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    borderRadius: 8,
    zIndex: 99,
  },
});

export default ObjectDetector;
