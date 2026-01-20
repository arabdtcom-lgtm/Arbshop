
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { WooCommerceConfig, WooProductData } from '../types';

export const exportToWooCommerce = async (
  config: WooCommerceConfig,
  productData: WooProductData,
  imageBase64: string
): Promise<any> => {
  const { url, consumerKey, consumerSecret } = config;
  
  const baseUrl = url.replace(/\/$/, '');
  const apiUrl = `${baseUrl}/wp-json/wc/v3/products`;
  const auth = btoa(`${consumerKey}:${consumerSecret}`);

  const body = {
    ...productData,
    status: 'draft',
    images: [
      {
        src: imageBase64,
        name: productData.name,
        alt: productData.name
      }
    ]
  };

  // Create the main product
  const response = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Basic ${auth}`
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.message || 'Failed to export to WooCommerce');
  }

  const createdProduct = await response.json();

  // If it's a variable product, we need to create variations
  // For simplicity in this demo, we create a few default variations if requested
  if (productData.type === 'variable' && productData.attributes) {
    const variationUrl = `${apiUrl}/${createdProduct.id}/variations/batch`;
    
    // Simple logic: create one variation for each option of the first attribute
    const firstAttr = productData.attributes.find(a => a.variation);
    if (firstAttr) {
      const variations = firstAttr.options.map(opt => ({
        regular_price: productData.regular_price,
        attributes: [
          {
            name: firstAttr.name,
            option: opt
          }
        ]
      }));

      await fetch(variationUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Basic ${auth}`
        },
        body: JSON.stringify({ create: variations })
      });
    }
  }

  return createdProduct;
};
