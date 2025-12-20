// import React, { useEffect } from 'react';
// import {
//   Modal as RNModal,
//   View,
//   StyleSheet,
//   TouchableWithoutFeedback,
//   Animated,
//   Dimensions,
//   Platform,
// } from 'react-native';
// import { theme } from '../../config/theme';

// const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// interface ModalProps {
//   visible: boolean;
//   onDismiss: () => void;
//   children: React.ReactNode;
//   animationType?: 'fade' | 'slide' | 'none';
//   position?: 'center' | 'bottom';
//   overlayOpacity?: number;
//   dismissOnOverlayPress?: boolean;
// }

// const Modal: React.FC<ModalProps> = ({
//   visible,
//   onDismiss,
//   children,
//   animationType = 'fade',
//   position = 'center',
//   overlayOpacity = 0.5,
//   dismissOnOverlayPress = true,
// }) => {
//   const fadeAnim = React.useRef(new Animated.Value(0)).current;
//   const slideAnim = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

//   useEffect(() => {
//     if (visible) {
//       if (animationType === 'fade') {
//         Animated.timing(fadeAnim, {
//           toValue: 1,
//           duration: 200,
//           useNativeDriver: true,
//         }).start();
//       } else if (animationType === 'slide') {
//         Animated.timing(slideAnim, {
//           toValue: 0,
//           duration: 300,
//           useNativeDriver: true,
//         }).start();
//       }
//     } else {
//       if (animationType === 'fade') {
//         Animated.timing(fadeAnim, {
//           toValue: 0,
//           duration: 200,
//           useNativeDriver: true,
//         }).start();
//       } else if (animationType === 'slide') {
//         Animated.timing(slideAnim, {
//           toValue: SCREEN_HEIGHT,
//           duration: 300,
//           useNativeDriver: true,
//         }).start();
//       }
//     }
//   }, [visible, animationType]);

//   const getPositionStyle = () => {
//     switch (position) {
//       case 'bottom':
//         return {
//           position: 'absolute',
//           bottom: 0,
//           left: 0,
//           right: 0,
//         };
//       case 'center':
//       default:
//         return {
//           position: 'absolute',
//           top: '20%',
//           left: 20,
//           right: 20,
//           maxHeight: '60%',
//         };
//     }
//   };

//   const renderContent = () => {
//     if (animationType === 'slide' && position === 'bottom') {
//       return (
//         <Animated.View
//           style={[
//             styles.content,
//             styles.bottomSheet,
//             {
//               transform: [{ translateY: slideAnim }],
//             },
//           ]}
//         >
//           {children}
//         </Animated.View>
//       );
//     }

//     if (animationType === 'fade') {
//       return (
//         <Animated.View
//           style={[
//             styles.content,
//             getPositionStyle(),
//             {
//               opacity: fadeAnim,
//               transform: [
//                 {
//                   scale: fadeAnim.interpolate({
//                     inputRange: [0, 1],
//                     outputRange: [0.9, 1],
//                   }),
//                 },
//               ],
//             },
//           ]}
//         >
//           {children}
//         </Animated.View>
//       );
//     }

//     return (
//       <View style={[styles.content, getPositionStyle()]}>
//         {children}
//       </View>
//     );
//   };

//   return (
//     <RNModal
//       visible={visible}
//       transparent
//       animationType="none"
//       onRequestClose={onDismiss}
//       statusBarTranslucent
//     >
//       <TouchableWithoutFeedback onPress={dismissOnOverlayPress ? onDismiss : undefined}>
//         <View style={styles.overlay}>
//           <TouchableWithoutFeedback>
//             {renderContent()}
//           </TouchableWithoutFeedback>
//         </View>
//       </TouchableWithoutFeedback>
//     </RNModal>
//   );
// };

// const styles = StyleSheet.create({
//   overlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0, 0, 0, 0.5)',
//     justifyContent: 'flex-end',
//   },
//   content: {
//     backgroundColor: theme.colors.surface,
//     borderRadius: 16,
//     padding: 20,
//     marginHorizontal: 20,
//     maxHeight: '80%',
//     ...Platform.select({
//       ios: {
//         shadowColor: '#000',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.25,
//         shadowRadius: 3.84,
//       },
//       android: {
//         elevation: 5,
//       },
//     }),
//   },
//   bottomSheet: {
//     borderBottomLeftRadius: 0,
//     borderBottomRightRadius: 0,
//     paddingBottom: Platform.OS === 'ios' ? 34 : 20, // Account for home indicator
//   },
// });

// export default Modal;