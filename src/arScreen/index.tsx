// import { View, StyleSheet, Text } from 'react-native';
// import React, { useEffect, useState } from 'react';
// import RNFS from 'react-native-fs';
// import { ArViewerView } from 'react-native-ar-viewer';

// const ArScreen = () => {
//   const [localModelPath, setLocalModelPath] = useState<any[]>([]);

//   const modelLinks = [
//     ' https://raw.githubusercontent.com/google/model-viewer/master/shared-assets/models/Astronaut.glb'
//   ];

//   const getFileName = (url: string): string => {
//     const arr = url.split('/');
//     const fileName = arr[arr.length - 1];
//     return fileName;
//   };

//   const checkModelExisted = (url: string) => {
//     const fileName = getFileName(url);
//     const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;
//     RNFS.exists(localPath).then(res => {
//       if (!res) {
//         downloadModels(url, localPath);
//       } else {
//         const arr = [...localModelPath, localPath];
//         const uniqueArray = [...new Set(arr)];
//         setLocalModelPath([...uniqueArray]);
//       }
//     });
//   };

//   console.log(localModelPath.length);

//   const downloadModels = async (url: string, localPath: string) => {
//     await RNFS.downloadFile({
//       fromUrl: url,
//       toFile: localPath,
//     }).promise;
//     const arr = [...localModelPath, localPath];
//     const uniqueArray = [...new Set(arr)];
//     setLocalModelPath([...uniqueArray]);
//   };

//   useEffect(() => {
//     modelLinks.forEach(link => {
//       checkModelExisted(link);
//     });
//   }, [modelLinks.length]);
// console.log(localModelPath[0],'localModelPath[0]');

//   return (
//     <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
//       {/* <ArViewerView
//         style={{ flex: 1 }}
//         model={localModelPath[0]}
//         lightEstimation
//         manageDepth
//         allowRotate
//         allowScale
//         allowTranslate
//         disableInstantPlacement
//         onStarted={() => console.log('started')}
//         onEnded={() => console.log('ended')}
//         onModelPlaced={() => console.log('model displayed')}
//         onModelRemoved={() => console.log('model not visible anymore')}
//         planeOrientation={'horizontal'}
//       /> */}
//     </View >
//   );
// };

// export default ArScreen;

import React, { useEffect, useState } from "react";
import { View, Text, Platform, PermissionsAndroid, StyleSheet } from "react-native";
import RNFS from "react-native-fs";
import { ArViewerView } from "react-native-ar-viewer";

const ArScreen = () => {
  const [modelPath, setModelPath] = useState<string | null>(null);

  // Android uses .glb, iOS uses .usdz
  const MODEL_URL = Platform.select({
    ios: "https://raw.githubusercontent.com/google/model-viewer/master/shared-assets/models/Astronaut.usdz",
    android: "https://raw.githubusercontent.com/google/model-viewer/master/shared-assets/models/Astronaut.glb",
  });

  // Request storage permissions for Android
  const requestPermissions = async () => {
    if (Platform.OS === "android") {
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE);
      await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE);
    }
  };

  // Download model if not exists
  const loadModel = async () => {
    if (!MODEL_URL) return;

    const fileName = MODEL_URL.split("/").pop() || (Platform.OS === "ios" ? "model.usdz" : "model.glb");
    const localPath = `${RNFS.DocumentDirectoryPath}/${fileName}`;

    const exists = await RNFS.exists(localPath);
    if (!exists) {
      console.log("Downloading model...");
      await RNFS.downloadFile({ fromUrl: MODEL_URL, toFile: localPath }).promise;
      console.log("Download complete:", localPath);
    } else {
      console.log("Model already exists:", localPath);
    }

    // Strip file:// for Android, leave as-is for iOS
    const cleanedPath = Platform.OS === "android" ? localPath.replace("file://", "") : localPath;
    setModelPath(cleanedPath);
    console.log("Final model path:", cleanedPath);
  };

  useEffect(() => {
    requestPermissions().then(loadModel);
  }, []);

  // Optional: show loading or unsupported message
  const renderFallback = () => (
    <Text style={styles.loadingText}>
      {Platform.OS === "android"
        ? "Loading AR model... Ensure device supports ARCore"
        : "Loading AR model... Ensure device supports ARKit"}
    </Text>
  );

  return (
    <View style={styles.container}>
      {modelPath ? (
        <ArViewerView
          style={{ flex: 1 }}
          model={modelPath}
          allowRotate
          allowScale
          allowTranslate
          planeOrientation={'both'}
          disableInstantPlacement={false}
          lightEstimation
          manageDepth
          onStarted={() => console.log("AR Started")}
          onModelPlaced={() => console.log("Model Placed")}
          onModelRemoved={() => console.log("Model Removed")}
          onEnded={() => console.log("AR Ended")}
        />
      ) : (
        renderFallback()
      )}
    </View>
  );
};

export default ArScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  loadingText: { color: "#fff", marginTop: 50, textAlign: "center" },
});
