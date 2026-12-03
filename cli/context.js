'use strict';
/**
 * Where things are. One function, read by every command and by the GUI, so nobody recomputes a path:
 *
 *   the package    the installed (or checked-out) @flipova/foundation: its registries and its toolchain
 *   the project    the app the command runs in (process.cwd())
 *   registries     <project>/design when the project adopted them, else the package's own
 *   outputs        where `gen` writes: the project when it adopted the registries, else the package
 *
 * FOUNDATION_DESIGN_DIR and FOUNDATION_PROJECT_ROOT override the last two (the GUI's working copy and the tests use them).
 */
const fs = require('node:fs');
const path = require('node:path');

const PACKAGE_ROOT = path.resolve(__dirname, '..');
const PACKAGE_DESIGN = path.join(PACKAGE_ROOT, 'design');

/** The package's version, or `unknown`. */
function packageVersion() {
  try {
    return JSON.parse(fs.readFileSync(path.join(PACKAGE_ROOT, 'package.json'), 'utf8')).version;
  } catch {
    return 'unknown';
  }
}

/** @returns {{packageRoot:string, packageDesign:string, projectRoot:string, projectDesign:string, adopted:boolean, designDir:string, outputRoot:string, manifest:string, schema:string, version:string}} */
function context() {
  const projectRoot = process.cwd();
  const projectDesign = path.join(projectRoot, 'design');
  const adopted = fs.existsSync(path.join(projectDesign, 'manifest.xml'));
  const designDir = process.env.FOUNDATION_DESIGN_DIR
    ? path.resolve(process.env.FOUNDATION_DESIGN_DIR)
    : adopted
      ? projectDesign
      : PACKAGE_DESIGN;
  const outputRoot = process.env.FOUNDATION_PROJECT_ROOT
    ? path.resolve(process.env.FOUNDATION_PROJECT_ROOT)
    : adopted
      ? projectRoot
      : PACKAGE_ROOT;
  return {
    packageRoot: PACKAGE_ROOT,
    packageDesign: PACKAGE_DESIGN,
    projectRoot,
    projectDesign,
    adopted,
    designDir,
    outputRoot,
    manifest: path.join(designDir, 'manifest.xml'),
    schema: path.join(designDir, 'schema.xsd'),
    version: packageVersion(),
  };
}

module.exports = { context, PACKAGE_ROOT, PACKAGE_DESIGN };
