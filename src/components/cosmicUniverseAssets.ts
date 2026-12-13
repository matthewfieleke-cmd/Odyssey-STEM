/**
 * Client-only static Vite asset imports for Odyssey's 360-degree 3D Cosmic Universe
 * in Interdisciplinary Connections mode:
 *   • COSMOS_SKYBOX_IMAGE_URL: 360° equirectangular deep-space observatory nebula panorama
 *   • COSMOS_NURSERY_VEIL_URL: translucent gossamer star-nursery filament veil
 *
 * Kept separate from pure `src/engine/*` modules so Node `tsx --test` unit tests
 * never import `.jpg` binaries, while Vite's `base: './'` bundles relative asset URLs
 * cleanly for both AI Studio and GitHub Pages deployments.
 */
import cosmosDeepNebulaSkyboxImg from '../assets/images/cosmos_deep_nebula_skybox_1796939264490.jpg';
import cosmosGossamerNurseryVeilImg from '../assets/images/cosmos_gossamer_nursery_veil_1796939265319.jpg';

export const COSMOS_SKYBOX_IMAGE_URL: string = cosmosDeepNebulaSkyboxImg;
export const COSMOS_NURSERY_VEIL_URL: string = cosmosGossamerNurseryVeilImg;
