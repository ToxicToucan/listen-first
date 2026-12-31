Pod::Spec.new do |s|
  s.name           = 'Phonon'
  s.version        = '1.0.0'
  s.summary        = 'Runs the Phonon voice on the iPhone itself'
  s.license        = 'PolyForm Strict 1.0.0'
  s.author         = 'Alter Vox'
  s.homepage       = 'https://github.com/ToxicToucan/listen-first'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'PhononCore'
  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
