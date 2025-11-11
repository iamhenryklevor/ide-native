const { withAndroidManifest } = require('@expo/config-plugins');

/**
 * Expo config plugin for kotlin-usb module
 * Adds necessary USB permissions and features to AndroidManifest.xml
 */
const withKotlinUsb = (config) => {
  return withAndroidManifest(config, async (config) => {
    const androidManifest = config.modResults;
    
    // Ensure manifest element exists
    if (!androidManifest.manifest) {
      androidManifest.manifest = {};
    }
    
    // Add USB feature declaration (USB permissions are requested at runtime)
    if (!androidManifest.manifest['uses-feature']) {
      androidManifest.manifest['uses-feature'] = [];
    }
    
    const features = androidManifest.manifest['uses-feature'];
    const hasUsbFeature = features.some(
      (feat) => feat.$['android:name'] === 'android.hardware.usb.host'
    );
    
    if (!hasUsbFeature) {
      features.push({
        $: { 'android:name': 'android.hardware.usb.host', 'android:required': 'false' },
      });
    }
    
    return config;
  });
};

module.exports = withKotlinUsb;

