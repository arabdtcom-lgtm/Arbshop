
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

export interface Asset {
  id: string;
  type: 'logo' | 'product';
  name: string;
  data: string; // Base64
  mimeType: string;
}

export interface PlacedLayer {
  uid: string; // unique instance id
  assetId: string;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  scale: number; // 1 = 100%
  rotation: number;
}

export interface GeneratedMockup {
  id: string;
  imageUrl: string;
  prompt: string;
  createdAt: number;
  layers?: PlacedLayer[]; // Store layout used
  productId?: string;
  metadata?: WooProductData; // Added for review & refinement
}

export interface WooCommerceConfig {
  url: string;
  consumerKey: string;
  consumerSecret: string;
}

export interface WooAttribute {
  name: string;
  options: string[];
  variation: boolean;
  visible: boolean;
}

export interface WooProductData {
  name: string;
  description: string;
  short_description: string;
  regular_price: string;
  type: 'simple' | 'variable';
  categories: (string | { id?: number; name: string })[];
  attributes?: WooAttribute[];
}

export type AppView = 'dashboard' | 'assets' | 'studio' | 'gallery' | 'review' | 'settings';

export interface LoadingState {
  isGenerating: boolean;
  message: string;
}
