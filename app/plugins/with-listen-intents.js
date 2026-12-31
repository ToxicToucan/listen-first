/** Puts the Swift for Shortcuts and the Action button in the app itself, the only place where Xcode finds it. */
const fs = require('fs');
const path = require('path');
const { IOSConfig, withDangerousMod, withXcodeProject } = require('expo/config-plugins');

const file = 'ListenIntents.swift';
const from = `modules/listen-controls/app/${file}`;

module.exports = (config) => {
  config = withDangerousMod(config, [
    'ios',
    (mod) => {
      const { projectRoot, platformProjectRoot, projectName } = mod.modRequest;
      fs.copyFileSync(path.join(projectRoot, from), path.join(platformProjectRoot, projectName, file));
      return mod;
    },
  ]);
  return withXcodeProject(config, (mod) => {
    const { projectName } = mod.modRequest;
    mod.modResults = IOSConfig.XcodeUtils.addBuildSourceFileToGroup({
      filepath: `${projectName}/${file}`,
      groupName: projectName,
      project: mod.modResults,
    });
    return mod;
  });
};
