// import React, { useEffect, useRef, useState } from 'react';
// import {
//   View,
//   Text,
//   StyleSheet,
//   Animated,
//   TouchableOpacity,
// } from 'react-native';
// import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
// import { theme } from '../../config/theme';

// export type ToastType = 'success' | 'error' | 'warning' | 'info';

// interface ToastProps {
//   message: string;
//   type?: ToastType;
//   duration?: number;
//   onClose?: () => void;
//   show?: boolean;
// }

// const Toast: React.FC<ToastProps> = ({
//   message,
//   type = 'info',
//   duration = 3000,
//   onClose,
//   show = true,
// }) => {
//   const [visible, setVisible] = useState(show);
//   const fadeAnim = useRef(new Animated.Value(0)).current;
//   const slideAnim = useRef(new Animated.Value(-100)).current;

//   useEffect(() => {
//     if (show) {
//       setVisible(true);
//       Animated.parallel([
//         Animated.timing(fadeAnim, {
//           toValue: 1,
//           duration: 300,
//           useNativeDriver: true,
//         }),
//         Animated.timing(slideAnim, {
//           toValue: 0,
//           duration: 300,
//           useNativeDriver: true,
//         }),
//       ]).start();

//       const timer = setTimeout(() => {
//         hideToast();
//       }, duration);

//       return () => clearTimeout(timer);
//     } else {
//       hideToast();
//     }
//   }, [show, duration]);

//   const hideToast = () => {
//     Animated.parallel([
//       Animated.timing(fadeAnim, {
//         toValue: 0,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//       Animated.timing(slideAnim, {
//         toValue: -100,
//         duration: 200,
//         useNativeDriver: true,
//       }),
//     ]).start(() => {
//       setVisible(false);
//       onClose?.();
//     });
//   };

//   const getBackgroundColor = () => {
//     switch (type) {
//       case 'success':
//         return '#4CAF50';
//       case 'error':
//         return '#F44336';
//       case 'warning':
//         return '#FF9800';
//       case 'info':
//       default:
//         return '#2196F3';
//     }
//   };

//   const getIcon = () => {
//     switch (type) {
//       case 'success':
//         return 'check-circle';
//       case 'error':
//         return 'alert-circle';
//       case 'warning':
//         return 'alert';
//       case 'info':
//       default:
//         return 'information';
//     }
//   };

//   if (!visible) return null;

//   return (
//     <Animated.View
//       style={[
//         styles.container,
//         {
//           opacity: fadeAnim,
//           transform: [{ translateY: slideAnim }],
//           backgroundColor: getBackgroundColor(),
//         },
//       ]}
//     >
//       <View style={styles.content}>
//         <Icon name={getIcon()} size={24} color="#FFFFFF" />
//         <Text style={styles.message}>{message}</Text>
//         <TouchableOpacity onPress={hideToast} style={styles.closeButton}>
//           <Icon name="close" size={20} color="#FFFFFF" />
//         </TouchableOpacity>
//       </View>
//     </Animated.View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     position: 'absolute',
//     top: 40,
//     left: 20,
//     right: 20,
//     borderRadius: 8,
//     zIndex: 9999,
//     ...theme.shadows.medium,
//   },
//   content: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 12,
//   },
//   message: {
//     flex: 1,
//     color: '#FFFFFF',
//     fontSize: 14,
//     marginLeft: 12,
//     marginRight: 8,
//   },
//   closeButton: {
//     padding: 4,
//   },
// });

// export default Toast;