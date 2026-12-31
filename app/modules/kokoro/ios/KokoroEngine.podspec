Pod::Spec.new do |s|
  s.name           = 'KokoroEngine'
  s.version        = '1.0.0'
  s.summary        = 'Runs the voice Kokoro on the iPhone itself'
  s.license        = 'Private'
  s.author         = 'Alter Vox'
  s.homepage       = 'https://github.com/ToxicToucan'
  s.platforms      = { :ios => '16.4' }
  s.swift_version  = '5.9'
  s.source         = { git: '' }
  s.static_framework = true
  s.dependency 'ExpoModulesCore'
  s.dependency 'KokoroVoice'
  s.source_files = '**/*.swift'
  s.pod_target_xcconfig = { 'DEFINES_MODULE' => 'YES' }
end
