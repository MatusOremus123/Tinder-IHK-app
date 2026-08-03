/**
 * Expo entry point. registerRootComponent calls AppRegistry.registerComponent
 * under the hood and works for both Expo Go and native builds.
 */

import {registerRootComponent} from 'expo';
import App from './src/App';

registerRootComponent(App);
