/** Adds the share sheet from modules/share-in, and says for what kinds of things it shows up. */
const withExtension = require('./extension-target');

const has = (type) => `ANY $attachment.registeredTypeIdentifiers UTI-CONFORMS-TO "${type}"`;
const kinds = [
  'public.plain-text',
  'public.url',
  'public.image',
  'public.html',
  'com.adobe.pdf',
  'org.openxmlformats.wordprocessingml.document',
  'org.idpf.epub-container',
  'public.audio',
  'public.movie',
];
const rule = `SUBQUERY(extensionItems, $item,
  $item.attachments.@count <= 10 AND
  SUBQUERY($item.attachments, $attachment, ${kinds.map(has).join(' OR ')}).@count >= 1
).@count >= 1`.replace(/\s+/g, ' ');

module.exports = (config) =>
  withExtension(config, {
    target: 'ShareSheet',
    id: 'share',
    code: [
      'modules/share-in/ios/SharedGroup.swift',
      'modules/share-in/ios/Parcel.swift',
      'modules/share-in/extension/ShareController.swift',
    ],
    resources: ['assets/fonts/DepartureMono-Regular.otf'],
    frameworks: ['UIKit.framework', 'UniformTypeIdentifiers.framework'],
    point: {
      NSExtensionPointIdentifier: 'com.apple.share-services',
      NSExtensionPrincipalClass: '$(PRODUCT_MODULE_NAME).ShareController',
      NSExtensionAttributes: { NSExtensionActivationRule: rule },
    },
    info: { ShareInScheme: config.scheme },
  });
