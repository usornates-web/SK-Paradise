import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { USDZExporter } from 'three/addons/exporters/USDZExporter.js';

// Clone the live model for export: geometry only (no UI helpers, lights, or
// cameras), at the origin and unit scale, with moved furniture in place.
function prepareExportRoot(modelRoot) {
  const exportRoot = modelRoot.clone(true);
  exportRoot.name = 'SK_Paradise_Walkthrough';
  exportRoot.position.set(0, 0, 0);
  exportRoot.rotation.set(0, 0, 0);
  exportRoot.scale.set(1, 1, 1);
  exportRoot.updateMatrixWorld(true);
  const unsupported = [];
  exportRoot.traverse((object) => {
    if (object.isLight || object.isCamera) unsupported.push(object);
  });
  unsupported.forEach((object) => object.removeFromParent());
  return exportRoot;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function exportRestaurantGLB(modelRoot, download = true) {
  const exportRoot = prepareExportRoot(modelRoot);
  const exporter = new GLTFExporter();
  const result = await exporter.parseAsync(exportRoot, {
    binary: true,
    onlyVisible: true,
    trs: false,
    maxTextureSize: 2048,
  });
  if (!(result instanceof ArrayBuffer) || result.byteLength < 1000) throw new Error('The generated GLB was empty.');

  if (download) triggerDownload(new Blob([result], { type: 'model/gltf-binary' }), 'sk-paradise-walkthrough.glb');
  return result;
}

// USDZ is Apple's model format: open the downloaded file on iPad/iPhone to
// preview it with AR Quick Look, or import it into Reality Composer and
// other iOS 3D apps.
export async function exportRestaurantUSDZ(modelRoot, download = true) {
  const exportRoot = prepareExportRoot(modelRoot);
  const exporter = new USDZExporter();
  const result = await exporter.parseAsync(exportRoot, { maxTextureSize: 1024, quickLookCompatible: true });
  const byteLength = result?.byteLength ?? result?.size ?? 0;
  if (byteLength < 1000) throw new Error('The generated USDZ was empty.');
  const blob = result instanceof Blob ? result : new Blob([result], { type: 'model/vnd.usdz+zip' });

  if (download) triggerDownload(blob, 'sk-paradise-walkthrough.usdz');
  return blob;
}
